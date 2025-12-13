import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Affiliate } from "@/models/affiliate"
import { Payout } from "@/models/payout"
import { getSession } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { amount } = await request.json()

    await connectDB()

    const affiliate = await Affiliate.findOne({ userId: session.id })
    if (!affiliate) {
      return NextResponse.json({ error: "Affiliate account not found" }, { status: 404 })
    }

    if (amount > affiliate.pendingEarnings) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 })
    }

    if (amount < 100) {
      return NextResponse.json({ error: "Minimum payout amount is ₹100" }, { status: 400 })
    }

    const payout = await Payout.create({
      userId: session.id,
      amount,
      status: 'pending'
    })

    return NextResponse.json({
      message: "Payout request submitted successfully",
      amount,
      payoutId: payout._id,
      remainingBalance: affiliate.pendingEarnings
    })
  } catch (error) {
    console.error("Payout request error:", error)
    return NextResponse.json({ error: "Failed to process payout request" }, { status: 500 })
  }
}
