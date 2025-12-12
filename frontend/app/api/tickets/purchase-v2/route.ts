import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { Transaction } from "@/models/transaction"
import { requireAuth, rateLimit } from "@/lib/middleware"
import { purchaseTicketSchema } from "@/lib/validators"
import { razorpay } from "@/lib/razorpay"
import { Logger } from "@/lib/logger"
import { calculateGST } from "@/lib/indian-utils"

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitError = await rateLimit(request, 5, 60000)
    if (rateLimitError) return rateLimitError

    // Authentication
    const session = await requireAuth(request)
    if (session instanceof NextResponse) return session

    // Parse and validate input
    const body = await request.json()
    const validation = purchaseTicketSchema.safeParse(body)
    
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid input", details: validation.error.errors },
        { status: 400 }
      )
    }

    const { raffleId, quantity } = validation.data

    await connectDB()

    // Fetch raffle
    const raffle = await Raffle.findById(raffleId)
    if (!raffle) {
      Logger.warn("Raffle not found", { raffleId, userId: session.id })
      return NextResponse.json({ error: "Raffle not found" }, { status: 404 })
    }

    // Validate raffle status
    if (raffle.status !== "active") {
      return NextResponse.json({ error: "Raffle is not active" }, { status: 400 })
    }

    if (new Date(raffle.drawDate) < new Date()) {
      return NextResponse.json({ error: "Raffle has ended" }, { status: 400 })
    }

    // Check ticket availability
    const availableTickets = raffle.totalTickets - raffle.soldTickets
    if (quantity > availableTickets) {
      return NextResponse.json(
        { error: `Only ${availableTickets} tickets available` },
        { status: 400 }
      )
    }

    // Calculate amount with GST
    const baseAmount = raffle.ticketPrice * quantity
    const { gst, total } = calculateGST(baseAmount)
    const amountInPaise = Math.round(total * 100)

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `rcpt_${Date.now()}_${session.id}`,
      notes: {
        raffleId,
        userId: session.id,
        quantity: quantity.toString(),
        gst: gst.toFixed(2),
      },
    })

    // Create transaction record
    const transaction = await Transaction.create({
      userId: session.id,
      raffleId,
      amount: total,
      ticketCount: quantity,
      status: "pending",
      razorpayOrderId: order.id,
      gstAmount: gst,
    })

    Logger.info("Order created", {
      userId: session.id,
      raffleId,
      orderId: order.id,
      amount: total,
    })

    return NextResponse.json({
      orderId: order.id,
      amount: amountInPaise,
      currency: "INR",
      transactionId: transaction._id,
      gst,
      total,
    })
  } catch (error) {
    Logger.error("Purchase error", error)
    return NextResponse.json(
      { error: "Failed to create order. Please try again." },
      { status: 500 }
    )
  }
}
