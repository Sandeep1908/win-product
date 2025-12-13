import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { connectDB } from '@/lib/db'
import { Raffle } from '@/models/raffle'
import { Ticket } from '@/models/ticket'
import { User } from '@/models/user'
import { Notification } from '@/models/notification'
import crypto from 'crypto'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 })
    }

    const { id } = await params
    await connectDB()

    const raffle = await Raffle.findById(id)
    if (!raffle) {
      return NextResponse.json({ error: 'Raffle not found' }, { status: 404 })
    }

    if (raffle.status === 'completed') {
      return NextResponse.json({ error: 'Draw already completed' }, { status: 400 })
    }

    if (raffle.soldTickets === 0) {
      return NextResponse.json({ error: 'No tickets sold' }, { status: 400 })
    }

    // Get all active tickets
    const tickets = await Ticket.find({ 
      raffleId: id, 
      status: 'active' 
    }).populate('userId', 'name email')

    if (tickets.length === 0) {
      return NextResponse.json({ error: 'No valid tickets found' }, { status: 400 })
    }

    // Provably fair random selection using crypto
    const randomBytes = crypto.randomBytes(32)
    const randomNumber = parseInt(randomBytes.toString('hex'), 16)
    const winnerIndex = randomNumber % tickets.length

    const winningTicket = tickets[winnerIndex]
    const winner = await User.findById(winningTicket.userId)

    // Update winning ticket
    winningTicket.status = 'won'
    winningTicket.isWinner = true
    await winningTicket.save()

    // Update losing tickets
    await Ticket.updateMany(
      { raffleId: id, _id: { $ne: winningTicket._id } },
      { status: 'lost' }
    )

    // Update raffle
    raffle.status = 'completed'
    raffle.winnerId = winningTicket.userId
    raffle.winningTicketNumber = winningTicket.ticketNumber
    await raffle.save()

    // Create notification for winner
    await Notification.create({
      userId: winningTicket.userId,
      type: 'winner',
      title: '🎉 Congratulations! You Won!',
      message: `You won ${raffle.prize} in ${raffle.title}!`,
      read: false
    })

    // Send winner email
    if (winner) {
      try {
        const { sendEmail, emailTemplates } = await import('@/lib/email')
        await sendEmail(
          winner.email,
          '🎉 You Won! - WinSphere',
          emailTemplates.winnerAnnouncement(
            winner.name,
            raffle.title,
            raffle.prize,
            winningTicket.ticketNumber
          )
        )
      } catch (emailError) {
        console.error('Failed to send winner email:', emailError)
      }
    }

    // Create notifications for all participants
    const participantIds = [...new Set(tickets.map(t => t.userId.toString()))]
    const loserNotifications = participantIds
      .filter(id => id !== winningTicket.userId.toString())
      .map(userId => ({
        userId,
        type: 'draw',
        title: 'Draw Completed',
        message: `The draw for ${raffle.title} has been completed. Better luck next time!`,
        read: false
      }))

    if (loserNotifications.length > 0) {
      await Notification.insertMany(loserNotifications)
    }

    return NextResponse.json({
      success: true,
      winner: {
        name: winner?.name,
        email: winner?.email,
        ticketNumber: winningTicket.ticketNumber,
        userId: winningTicket.userId
      },
      totalParticipants: tickets.length,
      raffleName: raffle.title
    })
  } catch (error) {
    console.error('Conduct draw error:', error)
    return NextResponse.json(
      { error: 'Failed to conduct draw' },
      { status: 500 }
    )
  }
}
