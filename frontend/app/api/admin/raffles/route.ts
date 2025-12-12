import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import Raffle from "@/models/raffle"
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
    const raffles = await Raffle.find().sort({ createdAt: -1 })
    return NextResponse.json({ raffles })
  } catch (error) {
    console.error("Get raffles error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("admin-token")?.value

    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()
    const body = await request.json()

    const raffle = await Raffle.create({
      ...body,
      soldTickets: 0,
      status: "upcoming",
    })

    return NextResponse.json({ raffle }, { status: 201 })
  } catch (error) {
    console.error("Create raffle error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
