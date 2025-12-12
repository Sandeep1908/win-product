import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { Ticket } from "@/models/ticket"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    await connectDB()

    const completedRaffles = await Raffle.find({
      status: "completed",
      winnerId: { $exists: true },
    })
      .populate("winnerId", "name")
      .sort({ updatedAt: -1 })
      .limit(limit)

    const winners = await Promise.all(
      completedRaffles.map(async (raffle) => {
        const winningTicket = await Ticket.findOne({
          raffleId: raffle._id,
          isWinner: true,
        })

        return {
          _id: raffle._id,
          raffleName: raffle.title,
          prize: raffle.prize,
          prizeImage: raffle.prizeImage,
          winnerName: raffle.winnerId ? (raffle.winnerId as { name: string }).name : "Unknown",
          ticketNumber: raffle.winningTicketNumber || winningTicket?.ticketNumber,
          wonAt: raffle.updatedAt,
        }
      }),
    )

    return NextResponse.json({ winners })
  } catch (error) {
    console.error("Winners fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch winners" }, { status: 500 })
  }
}
