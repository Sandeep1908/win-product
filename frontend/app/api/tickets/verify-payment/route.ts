import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { Transaction } from "@/models/transaction"
import { Ticket } from "@/models/ticket"
import { User } from "@/models/user"
import { getSession } from "@/lib/auth"
import { verifyPaymentSignature, generateTicketNumber } from "@/lib/razorpay"
import { paymentRateLimit } from "@/lib/rate-limit"
import { checkAchievement } from "@/lib/gamification"
import { UserLevel } from "@/models/user-achievement"
// Email disabled

export async function POST(request: Request) {
  try {
    // Rate limiting
    const rateLimitResult = paymentRateLimit(request as any)
    if (!rateLimitResult.success) {
      return NextResponse.json({ 
        error: "Too many payment attempts. Please try again later." 
      }, { status: 429 })
    }

    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { orderId, paymentId, signature, transactionId } = await request.json()

    if (!orderId || !paymentId || !signature || !transactionId) {
      return NextResponse.json({ error: "Missing payment verification data" }, { status: 400 })
    }

    // Verify signature
    const isValid = verifyPaymentSignature(orderId, paymentId, signature)
    if (!isValid) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 })
    }

    await connectDB()

    // Get transaction
    const transaction = await Transaction.findById(transactionId)
    if (!transaction || transaction.userId.toString() !== session.id) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 })
    }

    if (transaction.status === "completed") {
      return NextResponse.json({ error: "Transaction already processed" }, { status: 400 })
    }

    // Update transaction
    transaction.status = "completed"
    transaction.razorpayPaymentId = paymentId
    transaction.razorpaySignature = signature
    await transaction.save()

    // Get raffle and create tickets
    const raffle = await Raffle.findById(transaction.raffleId)
    if (!raffle) {
      return NextResponse.json({ error: "Raffle not found" }, { status: 404 })
    }

    const ticketNumbers: string[] = []
    const tickets = []

    for (let i = 0; i < transaction.ticketCount; i++) {
      const ticketNumber = generateTicketNumber(raffle._id.toString(), raffle.soldTickets + i + 1)
      ticketNumbers.push(ticketNumber)
      tickets.push({
        userId: session.id,
        raffleId: raffle._id,
        ticketNumber,
        transactionId: transaction._id,
        purchasedAt: new Date(),
        status: "active",
        entryMethod: "alternative"
      })
    }

    // Insert tickets
    await Ticket.insertMany(tickets)

    // Update raffle sold count
    console.log(`Updating raffle ${raffle._id} soldTickets from ${raffle.soldTickets} to ${raffle.soldTickets + transaction.ticketCount}`)
    raffle.soldTickets += transaction.ticketCount
    await raffle.save()
    console.log(`Raffle updated successfully. New soldTickets: ${raffle.soldTickets}`)

    // Process referral commission
    try {
      const user = await User.findById(session.id)
      if (user && user.referredBy) {
        const { Affiliate } = await import('@/models/affiliate')
        const affiliate = await Affiliate.findOne({ userId: user.referredBy })
        
        if (affiliate && affiliate.isActive) {
          const commissionAmount = transaction.amount * affiliate.commissionRate
          
          affiliate.totalEarnings += commissionAmount
          affiliate.pendingEarnings += commissionAmount
          await affiliate.save()
          
          console.log(`Commission of ₹${commissionAmount} credited to affiliate ${user.referredBy}`)
        }
      }
    } catch (commissionError) {
      console.error('Failed to process referral commission:', commissionError)
    }

    // Send purchase confirmation email
    try {
      const user = await User.findById(session.id)
      if (user) {
        const { sendEmail, emailTemplates } = await import('@/lib/email')
        await sendEmail(
          user.email,
          'Ticket Purchase Confirmation',
          emailTemplates.ticketPurchase(user.name, raffle.title, ticketNumbers)
        )
      }
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError)
    }
    
    console.log(`Tickets created for user ${session.id}:`, ticketNumbers)

    // Update gamification stats
    try {
      let userLevel = await UserLevel.findOne({ userId: session.id })
      if (!userLevel) {
        userLevel = await UserLevel.create({ userId: session.id })
      }
      
      const isFirstTicket = userLevel.totalTicketsPurchased === 0
      userLevel.totalTicketsPurchased += transaction.ticketCount
      await userLevel.save()
      
      if (isFirstTicket) {
        await checkAchievement(session.id, 'FIRST_TICKET')
      }
      if (userLevel.totalTicketsPurchased >= 50) {
        await checkAchievement(session.id, 'BIG_SPENDER')
      }
    } catch (gamificationError) {
      console.error('Failed to update gamification:', gamificationError)
    }

    return NextResponse.json({
      message: "Payment verified and tickets created",
      tickets: ticketNumbers,
    })
  } catch (error) {
    console.error("Payment verification error:", error)
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 })
  }
}
