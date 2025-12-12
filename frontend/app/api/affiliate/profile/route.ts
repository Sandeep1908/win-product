import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/db"
import { Affiliate } from "@/models/affiliate"
import { verifyToken } from "@/lib/auth"

export async function GET(request: Request) {
  try {
    const user = await verifyToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()
    const affiliate = await Affiliate.findOne({ userId: user.userId })

    if (!affiliate) {
      return NextResponse.json(null)
    }

    return NextResponse.json(affiliate)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch affiliate data" }, { status: 500 })
  }
}
