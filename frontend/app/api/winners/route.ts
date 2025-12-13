import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Ticket } from "@/models/ticket"
import { User } from "@/models/user"
import { Raffle } from "@/models/raffle"

export async function GET() {
  try {
    await connectDB()
    
    const winners = await Ticket.find({ status: "won" })
      .populate("userId", "name email")
      .populate("raffleId", "title prize prizeImage")
      .sort({ updatedAt: -1 })
      .limit(20)

    const formattedWinners = winners.map(ticket => ({
      _id: ticket._id,
      userName: (() => {
        const fullName = ticket.userId?.name || 'Anonymous'
        const nameParts = fullName.split(' ')
        return nameParts.length > 1 
          ? `${nameParts[0]} ${nameParts[nameParts.length - 1][0]}.`
          : nameParts[0]
      })(),
      raffleName: ticket.raffleId?.title,
      prize: ticket.raffleId?.prize,
      prizeImage: ticket.raffleId?.prizeImage,
      ticketNumber: ticket.ticketNumber,
      wonAt: ticket.updatedAt
    }))

    return NextResponse.json({ winners: formattedWinners })
  } catch (error) {
    console.error("Winners fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch winners" }, { status: 500 })
  }
}