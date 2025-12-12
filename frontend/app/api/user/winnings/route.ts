import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Ticket } from "@/models/ticket"
import { Raffle } from "@/models/raffle"
import { verifyToken } from "@/lib/auth"
import { cookies } from "next/headers"

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("token")?.value

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    await connectDB()

    const winningTickets = await Ticket.find({ userId: decoded.userId, isWinner: true })

    const winningsWithRaffles = await Promise.all(
      winningTickets.map(async (ticket) => {
        const raffle = await Raffle.findById(ticket.raffleId)
        return {
          ...ticket.toObject(),
          raffle: raffle
            ? {
                title: raffle.title,
                prize: raffle.prize,
                prizeImage: raffle.prizeImage,
                drawnAt: raffle.winner?.drawnAt,
              }
            : null,
        }
      }),
    )

    return NextResponse.json({ winnings: winningsWithRaffles })
  } catch (error) {
    console.error("Get winnings error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
