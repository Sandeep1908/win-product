import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import Subscriber from "@/models/subscriber"
import { verifyAdminToken } from "@/lib/admin-auth"
import { cookies } from "next/headers"

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("admin-token")?.value

    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()
    const subscribers = await Subscriber.find().sort({ createdAt: -1 })
    return NextResponse.json({ subscribers })
  } catch (error) {
    console.error("Get subscribers error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
