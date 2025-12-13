import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { Transaction } from "@/models/transaction"
import { KYC } from "@/models/kyc"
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

    // Check KYC status
    const kyc = await KYC.findOne({ userId: session.id })
    if (!kyc || kyc.status !== 'verified') {
      return NextResponse.json({ 
        error: "KYC verification required",
        message: "Please complete your KYC verification to participate in raffles"
      }, { status: 403 })
    }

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

    // Calculate GST (18% on ticket price)
    const baseAmount = raffle.ticketPrice * quantity
    const gstAmount = Math.round(baseAmount * 0.18 * 100) / 100 // 18% GST
    const totalAmount = baseAmount + gstAmount
    const amountInPaise = Math.round(totalAmount * 100) // Convert to paise

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: {
        raffleId: raffleId,
        userId: session.id,
        quantity: quantity.toString(),
        baseAmount: baseAmount.toString(),
        gstAmount: gstAmount.toString(),
      },
    })

    // Create pending transaction
    const transaction = await Transaction.create({
      userId: session.id,
      raffleId,
      amount: totalAmount,
      gstAmount: gstAmount,
      ticketCount: quantity,
      status: "pending",
      razorpayOrderId: order.id,
    })

    return NextResponse.json({
      orderId: order.id,
      amount: amountInPaise,
      baseAmount,
      gstAmount,
      totalAmount,
      currency: "INR",
      transactionId: transaction._id,
    })
  } catch (error) {
    console.error("Purchase error:", error)
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }
}
