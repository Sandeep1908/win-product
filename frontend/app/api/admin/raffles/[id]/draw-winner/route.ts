import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { Ticket } from "@/models/ticket"
import { checkAchievement } from "@/lib/gamification"
import { UserLevel } from "@/models/user-achievement"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    
    const raffle = await Raffle.findById(id)
    if (!raffle) {
      return NextResponse.json({ error: "Raffle not found" }, { status: 404 })
    }

    if (raffle.status !== "active") {
      return NextResponse.json({ error: "Raffle is not active" }, { status: 400 })
    }

    // Get all active tickets
    const activeTickets = await Ticket.find({ 
      raffleId: id, 
      status: "active" 
    }).populate('userId', 'name email')

    if (activeTickets.length === 0) {
      return NextResponse.json({ error: "No active tickets found" }, { status: 400 })
    }

    // Select random winner
    const randomIndex = Math.floor(Math.random() * activeTickets.length)
    const winningTicket = activeTickets[randomIndex]

    // Update ticket and raffle status
    await Ticket.findByIdAndUpdate(winningTicket._id, { status: "won" })
    await Raffle.findByIdAndUpdate(id, { 
      status: "completed",
      winnerId: winningTicket.userId._id,
      winnerTicketId: winningTicket._id
    })

    // Update gamification stats
    try {
      let userLevel = await UserLevel.findOne({ userId: winningTicket.userId._id })
      if (!userLevel) {
        userLevel = await UserLevel.create({ userId: winningTicket.userId._id })
      }
      
      const isFirstWin = userLevel.totalWins === 0
      userLevel.totalWins += 1
      await userLevel.save()
      
      if (isFirstWin) {
        await checkAchievement(winningTicket.userId._id.toString(), 'LUCKY_WINNER')
      }
    } catch (gamificationError) {
      console.error('Failed to update gamification:', gamificationError)
    }

    // Send winner notification email
    try {
      const { sendEmail, emailTemplates } = await import('@/lib/email')
      await sendEmail(
        winningTicket.userId.email,
        'Congratulations! You Won!',
        emailTemplates.winnerAnnouncement(
          winningTicket.userId.name,
          raffle.title,
          raffle.prize
        )
      )
    } catch (emailError) {
      console.error('Failed to send winner email:', emailError)
    }

    return NextResponse.json({
      success: true,
      winner: {
        ticketId: winningTicket._id,
        userId: winningTicket.userId._id,
        userName: winningTicket.userId.name,
        userEmail: winningTicket.userId.email
      }
    })
  } catch (error) {
    console.error("Failed to draw winner:", error)
    return NextResponse.json({ error: "Failed to draw winner" }, { status: 500 })
  }
}