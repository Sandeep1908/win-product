import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import Raffle from "@/models/raffle"
import Ticket from "@/models/ticket"
import User from "@/models/user"
import { verifyAdminToken } from "@/lib/admin-auth"
import { cookies } from "next/headers"
import { sendEmail, getWinnerNotificationTemplate } from "@/lib/email"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("admin-token")?.value

    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()
    const { id } = await params

    const raffle = await Raffle.findById(id)
    if (!raffle) {
      return NextResponse.json({ error: "Raffle not found" }, { status: 404 })
    }

    if (raffle.winner) {
      return NextResponse.json({ error: "Winner already selected for this raffle" }, { status: 400 })
    }

    // Get all tickets for this raffle
    const tickets = await Ticket.find({ raffleId: id, status: "confirmed" })
    if (tickets.length === 0) {
      return NextResponse.json({ error: "No tickets sold for this raffle" }, { status: 400 })
    }

    // Randomly select a winning ticket
    const randomIndex = Math.floor(Math.random() * tickets.length)
    const winningTicket = tickets[randomIndex]

    // Get winner details
    const winner = await User.findById(winningTicket.userId)
    if (!winner) {
      return NextResponse.json({ error: "Winner user not found" }, { status: 404 })
    }

    // Update raffle with winner info
    await Raffle.findByIdAndUpdate(id, {
      winner: {
        ticketId: winningTicket._id,
        userId: winner._id,
        name: winner.name,
        email: winner.email,
        ticketNumber: winningTicket.ticketNumber,
        drawnAt: new Date(),
      },
      status: "completed",
    })

    // Mark the winning ticket
    await Ticket.findByIdAndUpdate(winningTicket._id, { isWinner: true })

    // Send winner notification email
    try {
      const emailTemplate = getWinnerNotificationTemplate(
        winner.name,
        raffle.title,
        raffle.prize,
        winningTicket.ticketNumber,
      )
      await sendEmail({
        to: winner.email,
        subject: `Congratulations! You Won ${raffle.prize}!`,
        html: emailTemplate,
      })
    } catch (emailError) {
      console.error("Failed to send winner notification email:", emailError)
    }

    return NextResponse.json({
      success: true,
      winner: {
        name: winner.name,
        email: winner.email,
        ticketNumber: winningTicket.ticketNumber,
      },
    })
  } catch (error) {
    console.error("Pick winner error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
