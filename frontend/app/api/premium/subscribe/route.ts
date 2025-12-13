import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import Razorpay from "razorpay"

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { planId, amount } = await req.json()

    if (!planId || !amount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `premium_${planId}_${Date.now()}`,
      notes: {
        userId: session.id,
        planId,
        type: "premium_membership"
      }
    })

    return NextResponse.json({ orderId: order.id })
  } catch (error) {
    console.error("Premium subscription error:", error)
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 })
  }
}
