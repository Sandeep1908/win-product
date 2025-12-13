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
    
    const winnings = await Ticket.find({ 
      userId: session.id, 
      status: "won" 
    })
    .populate('raffleId', 'title prize prizeImage')
    .sort({ updatedAt: -1 })

    const formattedWinnings = winnings.map(ticket => ({
      _id: ticket._id,
      raffleId: ticket.raffleId,
      ticketNumber: ticket.ticketNumber,
      wonAt: ticket.updatedAt,
      prizeStatus: ticket.prizeStatus || "pending"
    }))

    return NextResponse.json({ winnings: formattedWinnings })
  } catch (error) {
    console.error("Failed to fetch winnings:", error)
    return NextResponse.json({ error: "Failed to fetch winnings" }, { status: 500 })
  }
}