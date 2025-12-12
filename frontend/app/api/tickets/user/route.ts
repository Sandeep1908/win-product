import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Ticket } from "@/models/ticket"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    const tickets = await Ticket.find({ userId: session.id })
      .populate("raffleId", "title prize prizeImage drawDate status")
      .sort({ createdAt: -1 })

    return NextResponse.json({ tickets })
  } catch (error) {
    console.error("Tickets fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch tickets" }, { status: 500 })
  }
}
