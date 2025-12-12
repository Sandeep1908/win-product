import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { Transaction } from "@/models/transaction"
import { getSession } from "@/lib/auth"
import { razorpay } from "@/lib/razorpay"

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { raffleId, quantity } = await request.json()

    if (!raffleId || !quantity || quantity < 1 || quantity > 10) {
      return NextResponse.json({ error: "Invalid request. Quantity must be between 1 and 10." }, { status: 400 })
    }

    await connectDB()

    const raffle = await Raffle.findById(raffleId)
    if (!raffle) {
      return NextResponse.json({ error: "Raffle not found" }, { status: 404 })
    }

    if (raffle.status !== "active") {
      return NextResponse.json({ error: "Raffle is not active" }, { status: 400 })
    }

    if (new Date(raffle.drawDate) < new Date()) {
      return NextResponse.json({ error: "Raffle has ended" }, { status: 400 })
    }

    const availableTickets = raffle.totalTickets - raffle.soldTickets
    if (quantity > availableTickets) {
      return NextResponse.json({ error: `Only ${availableTickets} tickets available` }, { status: 400 })
    }

    const amount = raffle.ticketPrice * quantity * 100 // Convert to paise

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: {
        raffleId: raffleId,
        userId: session.id,
        quantity: quantity.toString(),
      },
    })

    // Create pending transaction
    const transaction = await Transaction.create({
      userId: session.id,
      raffleId,
      amount: amount / 100,
      ticketCount: quantity,
      status: "pending",
      razorpayOrderId: order.id,
    })

    return NextResponse.json({
      orderId: order.id,
      amount,
      currency: "INR",
      transactionId: transaction._id,
    })
  } catch (error) {
    console.error("Purchase error:", error)
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }
}
