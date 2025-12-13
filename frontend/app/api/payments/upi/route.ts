import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Transaction } from "@/models/transaction"
import { verifyToken } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { amount, raffleId, upiId } = await request.json()

    if (!amount || !raffleId || !upiId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    await connectDB()

    const upiLink = `upi://pay?pa=${process.env.UPI_MERCHANT_ID}&pn=WinSphere&am=${amount}&cu=INR&tn=Raffle-${raffleId}`

    const transaction = await Transaction.create({
      userId: decoded.userId,
      raffleId,
      amount,
      status: "pending",
      paymentMethod: "upi",
      upiId
    })

    return NextResponse.json({
      upiLink,
      transactionId: transaction._id,
      qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create UPI payment" }, { status: 500 })
  }
}