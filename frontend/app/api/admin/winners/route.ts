import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Ticket } from "@/models/ticket"

export async function GET() {
  try {
    await connectDB()
    
    const winners = await Ticket.find({ status: "won" })
      .populate('userId', 'name email phone')
      .populate('raffleId', 'title prize prizeImage')
      .sort({ updatedAt: -1 })

    const winnersWithDetails = winners.map(ticket => ({
      _id: ticket._id,
      raffleId: ticket.raffleId,
      userId: ticket.userId,
      ticketNumber: ticket.ticketNumber,
      wonAt: ticket.updatedAt,
      prizeStatus: ticket.prizeStatus || "pending",
      contactNotes: ticket.contactNotes,
      shippingAddress: ticket.shippingAddress,
      trackingNumber: ticket.trackingNumber
    }))

    return NextResponse.json({ winners: winnersWithDetails })
  } catch (error) {
    console.error("Failed to fetch winners:", error)
    return NextResponse.json({ error: "Failed to fetch winners" }, { status: 500 })
  }
}