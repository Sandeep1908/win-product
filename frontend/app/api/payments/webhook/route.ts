import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Transaction } from "@/models/transaction"
import { Raffle } from "@/models/raffle"
import { Ticket } from "@/models/ticket"
import { User } from "@/models/user"
import { Affiliate } from "@/models/affiliate"
import { generateTicketNumber } from "@/lib/razorpay"
import crypto from "crypto"

export async function POST(request: Request) {
  try {
    const body = await request.text()
    const signature = request.headers.get("x-razorpay-signature")

    if (!signature) {
      return NextResponse.json({ error: "No signature" }, { status: 400 })
    }

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest("hex")

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const event = JSON.parse(body)

    // Handle payment.captured event
    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity
      const orderId = payment.order_id
      const paymentId = payment.id

      await connectDB()

      // Find transaction by order ID
      const transaction = await Transaction.findOne({ razorpayOrderId: orderId })

      if (!transaction) {
        console.log("Transaction not found for order:", orderId)
        return NextResponse.json({ status: "ok" })
      }

      if (transaction.status === "completed") {
        console.log("Transaction already processed:", orderId)
        return NextResponse.json({ status: "ok" })
      }

      // Update transaction
      transaction.status = "completed"
      transaction.razorpayPaymentId = paymentId
      await transaction.save()

      // Get raffle
      const raffle = await Raffle.findById(transaction.raffleId)
      if (!raffle) {
        return NextResponse.json({ status: "ok" })
      }

      // Generate tickets
      const ticketNumbers: string[] = []
      const tickets = []

      for (let i = 0; i < transaction.ticketCount; i++) {
        const ticketNumber = generateTicketNumber(raffle._id.toString(), raffle.soldTickets + i + 1)
        ticketNumbers.push(ticketNumber)
        tickets.push({
          userId: transaction.userId,
          raffleId: raffle._id,
          ticketNumber,
          transactionId: transaction._id,
          purchasedAt: new Date(),
          status: "active",
          entryMethod: "alternative"
        })
      }

      await Ticket.insertMany(tickets)

      // Update raffle
      raffle.soldTickets += transaction.ticketCount
      await raffle.save()

      // Process referral commission
      const user = await User.findById(transaction.userId)
      if (user && user.referredBy) {
        const affiliate = await Affiliate.findOne({ userId: user.referredBy })
        
        if (affiliate && affiliate.isActive) {
          const commissionAmount = transaction.amount * affiliate.commissionRate
          
          affiliate.totalEarnings += commissionAmount
          affiliate.pendingEarnings += commissionAmount
          await affiliate.save()

          // Send commission email to referrer
          try {
            const referrer = await User.findById(user.referredBy)
            if (referrer) {
              const { sendEmail, emailTemplates } = await import('@/lib/email')
              await sendEmail(
                referrer.email,
                'Referral Commission Earned!',
                emailTemplates.referralEarning(referrer.name, commissionAmount, user.name)
              )
            }
          } catch (emailError) {
            console.error('Failed to send referral email:', emailError)
          }
        }
      }

      // Send email
      try {
        if (user) {
          const { sendEmail, emailTemplates } = await import('@/lib/email')
          await sendEmail(
            user.email,
            'Ticket Purchase Confirmation',
            emailTemplates.ticketPurchase(user.name, raffle.title, ticketNumbers)
          )
        }
      } catch (emailError) {
        console.error('Failed to send email:', emailError)
      }

      console.log(`✅ Webhook processed: ${ticketNumbers.length} tickets created`)
    }

    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 })
  }
}
