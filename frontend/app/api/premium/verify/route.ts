import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import crypto from "crypto"
import { connectDB } from "@/lib/db"
import { User } from "@/models/user"
import { Transaction } from "@/models/transaction"

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { orderId, paymentId, signature, planId } = await req.json()

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${orderId}|${paymentId}`)
      .digest("hex")

    if (generatedSignature !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    await connectDB()

    const planDurations = {
      basic: 30,
      pro: 30,
      elite: 30
    }

    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + planDurations[planId as keyof typeof planDurations])

    await User.findByIdAndUpdate(session.id, {
      isPremium: true,
      premiumTier: planId,
      premiumExpiresAt: expiresAt
    })

    const planPrices = { basic: 299, pro: 799, elite: 1999 }

    await Transaction.create({
      userId: session.id,
      type: "premium_membership",
      amount: planPrices[planId as keyof typeof planPrices],
      membershipTier: planId,
      membershipDuration: 30,
      status: "completed",
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Premium verification error:", error)
    return NextResponse.json({ error: "Verification failed" }, { status: 500 })
  }
}
