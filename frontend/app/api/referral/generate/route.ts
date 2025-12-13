import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { User } from "@/models/user"
import { getSession } from "@/lib/auth"

export async function POST() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    
    // Generate unique referral code
    const referralCode = `WIN${session.id.slice(-6).toUpperCase()}`
    
    await User.findByIdAndUpdate(session.id, { referralCode })
    
    return NextResponse.json({ referralCode })
  } catch (error) {
    console.error("Failed to generate referral code:", error)
    return NextResponse.json({ error: "Failed to generate referral code" }, { status: 500 })
  }
}