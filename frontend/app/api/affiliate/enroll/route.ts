import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/db"
import { Affiliate } from "@/models/affiliate"
import { User } from "@/models/user"
import { verifyToken } from "@/lib/auth"
import crypto from "crypto"

export async function POST(request: Request) {
  try {
    const user = await verifyToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const existingAffiliate = await Affiliate.findOne({ userId: user.userId })
    if (existingAffiliate) {
      return NextResponse.json({ error: "Already enrolled in affiliate program" }, { status: 400 })
    }

    const referralCode = crypto.randomBytes(4).toString("hex").toUpperCase()

    const affiliate = await Affiliate.create({
      userId: user.userId,
      referralCode,
      commissionRate: 10,
    })

    await User.findByIdAndUpdate(user.userId, {
      referralCode,
    })

    return NextResponse.json(affiliate, { status: 201 })
  } catch (error) {
    console.error("[v0] Affiliate enrollment error:", error)
    return NextResponse.json({ error: "Failed to enroll in affiliate program" }, { status: 500 })
  }
}
