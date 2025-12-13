import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Ticket } from "@/models/ticket"

export async function GET() {
  try {
    await connectDB()

    const recentWinner = await Ticket.findOne({ status: "won" })
      .sort({ updatedAt: -1 })
      .populate("userId", "name")
      .populate("raffleId", "title prize")
      .limit(1)

    if (!recentWinner) {
      return NextResponse.json({ winner: null })
    }

    return NextResponse.json({
      winner: {
        name: recentWinner.userId.name,
        prize: recentWinner.raffleId.prize,
        raffleName: recentWinner.raffleId.title,
        wonAt: recentWinner.updatedAt
      }
    })
  } catch (error) {
    console.error("Failed to fetch recent winner:", error)
    return NextResponse.json({ winner: null })
  }
}
