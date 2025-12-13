import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { getSession } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { raffleId, quantity } = await request.json()

    if (!raffleId || !quantity || quantity < 1 || quantity > 10) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    }

    await connectDB()

    // Get user for premium discount
    const { User } = await import("@/models/user")
    const user = await User.findById(session.id)
    
    const raffle = await Raffle.findById(raffleId)
    if (!raffle) {
      return NextResponse.json({ error: "Raffle not found" }, { status: 404 })
    }

    // Apply premium discount
    let discountPercent = 0
    if (user?.isPremium && user.premiumExpiresAt && new Date(user.premiumExpiresAt) > new Date()) {
      const discounts = { basic: 10, pro: 20, elite: 30 }
      discountPercent = discounts[user.premiumTier as keyof typeof discounts] || 0
    }

    // Calculate amounts with discount
    const originalAmount = raffle.ticketPrice * quantity
    const discountAmount = Math.round(originalAmount * (discountPercent / 100) * 100) / 100
    const baseAmount = originalAmount - discountAmount
    const gstAmount = Math.round(baseAmount * 0.18 * 100) / 100 // 18% GST
    const totalAmount = baseAmount + gstAmount

    return NextResponse.json({
      baseAmount,
      gstAmount,
      totalAmount,
      discount: discountPercent > 0 ? {
        percent: discountPercent,
        amount: discountAmount,
        originalAmount
      } : null
    })
  } catch (error) {
    console.error("Price info error:", error)
    return NextResponse.json({ error: "Failed to get price info" }, { status: 500 })
  }
}