import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { User } from "@/models/user"
import { Affiliate } from "@/models/affiliate"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    
    const user = await User.findById(session.id)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get or create affiliate record
    let affiliate = await Affiliate.findOne({ userId: session.id })
    if (!affiliate) {
      affiliate = await Affiliate.create({
        userId: session.id,
        totalReferrals: 0,
        totalEarnings: 0,
        pendingEarnings: 0,
        paidEarnings: 0,
        commissionRate: 0.1
      })
    }

    // Count actual referrals
    const referralCount = await User.countDocuments({ referredBy: session.id })

    return NextResponse.json({
      totalReferrals: referralCount,
      totalEarnings: affiliate.totalEarnings,
      pendingEarnings: affiliate.pendingEarnings
    })
  } catch (error) {
    console.error("Failed to fetch referral stats:", error)
    return NextResponse.json({ error: "Failed to fetch referral stats" }, { status: 500 })
  }
}