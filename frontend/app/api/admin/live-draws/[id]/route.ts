import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { connectDB } from '@/lib/db'
import { LiveDraw } from '@/models/live-draw'
import { Raffle } from '@/models/raffle'
import { Ticket } from '@/models/ticket'
import { selectWinnerFromSeed } from '@/lib/live-draw'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { action } = await request.json()
    
    await connectDB()
    
    const liveDraw = await LiveDraw.findById(id).populate('raffleId')
    if (!liveDraw) {
      return NextResponse.json({ error: 'Live draw not found' }, { status: 404 })
    }

    if (action === 'start') {
      if (liveDraw.status !== 'scheduled') {
        return NextResponse.json({ error: 'Draw already started or completed' }, { status: 400 })
      }

      liveDraw.status = 'live'
      liveDraw.startedAt = new Date()
      liveDraw.viewerCount = 0
      await liveDraw.save()

      return NextResponse.json({ message: 'Live draw started', liveDraw })
    }

    if (action === 'complete') {
      if (liveDraw.status !== 'live') {
        return NextResponse.json({ error: 'Draw is not live' }, { status: 400 })
      }

      // Get all tickets for this raffle
      const allTickets = await Ticket.find({ 
        raffleId: liveDraw.raffleId._id
      }).populate('userId', 'name')

      const activeTickets = allTickets.filter(ticket => ticket.status === 'active')

      if (allTickets.length === 0) {
        return NextResponse.json({ 
          error: 'No tickets found for this raffle',
          debug: { raffleId: liveDraw.raffleId._id }
        }, { status: 400 })
      }

      if (activeTickets.length === 0) {
        return NextResponse.json({ 
          error: 'No active tickets found for this raffle',
          debug: { 
            totalTickets: allTickets.length,
            ticketStatuses: allTickets.map(t => ({ id: t._id, status: t.status }))
          }
        }, { status: 400 })
      }

      const tickets = activeTickets

      // Select winner using the draw seed
      const winnerIndex = selectWinnerFromSeed(liveDraw.drawSeed, tickets.length)
      const winningTicket = tickets[winnerIndex - 1]

      // Update live draw with winner
      liveDraw.status = 'completed'
      liveDraw.completedAt = new Date()
      liveDraw.winnerId = winningTicket.userId._id
      liveDraw.winnerTicket = winningTicket.ticketNumber
      await liveDraw.save()

      // Update raffle status
      await Raffle.findByIdAndUpdate(liveDraw.raffleId._id, {
        status: 'completed',
        winnerId: winningTicket.userId._id,
        winningTicketNumber: winningTicket.ticketNumber
      })

      // Update winning ticket
      await Ticket.findByIdAndUpdate(winningTicket._id, { status: 'won' })

      return NextResponse.json({ 
        message: 'Live draw completed',
        liveDraw,
        winner: {
          name: winningTicket.userId.name,
          ticketNumber: winningTicket.ticketNumber
        }
      })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Live draw control error:', error)
    return NextResponse.json({ error: 'Failed to control live draw' }, { status: 500 })
  }
}