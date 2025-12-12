import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/db"
import { User } from "@/models/user"
import { Affiliate } from "@/models/affiliate"
import { Transaction } from "@/models/transaction"
import { verifyToken } from "@/lib/auth"
import { verifyRazorpaySignature } from "@/lib/razorpay"

export async function POST(request: Request) {
  try {
    const user = await verifyToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { orderId, paymentId, signature, tier } = await request.json()

    const isValid = verifyRazorpaySignature(orderId, paymentId, signature)
    if (!isValid) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 })
    }

    await dbConnect()

    // Calculate membership duration (30 days)
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 30)

    const currentUser = await User.findById(user.userId)

    // Update user to premium
    await User.findByIdAndUpdate(user.userId, {
      isPremium: true,
      premiumExpiresAt: expiresAt,
      premiumTier: tier,
    })

    // Create transaction record
    const tierPrices: Record<string, number> = { basic: 99, pro: 249, elite: 499 }
    await Transaction.create({
      userId: user.userId,
      amount: tierPrices[tier] * 1.18,
      type: "premium_membership",
      membershipTier: tier,
      membershipDuration: 30,
      status: "completed",
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
    })

    if (currentUser?.referredBy) {
      const commission = Math.round(tierPrices[tier] * 0.1) // 10% commission
      await Affiliate.findOneAndUpdate(
        { userId: currentUser.referredBy },
        {
          $inc: {
            totalEarnings: commission,
            pendingEarnings: commission,
          },
        },
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Premium payment verification error:", error)
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 })
  }
}
