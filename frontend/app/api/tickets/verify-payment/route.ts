import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { Transaction } from "@/models/transaction"
import { Ticket } from "@/models/ticket"
import { User } from "@/models/user"
import { getSession } from "@/lib/auth"
import { verifyPaymentSignature, generateTicketNumber } from "@/lib/razorpay"
import { sendTicketPurchaseEmail } from "@/lib/email"

export async function POST(request: Request) {
  try {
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
      })
    }

    // Insert tickets
    await Ticket.insertMany(tickets)

    // Update raffle sold count
    raffle.soldTickets += transaction.ticketCount
    await raffle.save()

    // Send confirmation email
    try {
      const user = await User.findById(session.id)
      if (user) {
        await sendTicketPurchaseEmail(user.email, user.name, raffle.title, ticketNumbers, transaction.amount)
      }
    } catch (emailError) {
      console.error("Failed to send purchase email:", emailError)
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
