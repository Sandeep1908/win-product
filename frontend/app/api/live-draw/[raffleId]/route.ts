import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { LiveDraw } from '@/models/live-draw'
import { Raffle } from '@/models/raffle'

export async function GET(request: Request, { params }: { params: Promise<{ raffleId: string }> }) {
  try {
    await connectDB()
    const { raffleId } = await params
    
    const liveDraw = await LiveDraw.findOne({ raffleId })
      .populate('raffleId', 'title prize drawDate')
      .populate('winnerId', 'name')
    
    if (!liveDraw) {
      return NextResponse.json({ error: 'Live draw not found' }, { status: 404 })
    }
    
    return NextResponse.json({ liveDraw })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch live draw' }, { status: 500 })
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ raffleId: string }> }) {
  try {
    await connectDB()
    const { raffleId } = await params
    const { action } = await request.json()
    
    const liveDraw = await LiveDraw.findOne({ raffleId })
    if (!liveDraw) {
      return NextResponse.json({ error: 'Live draw not found' }, { status: 404 })
    }
    
    if (action === 'start' && liveDraw.status === 'scheduled') {
      liveDraw.status = 'live'
      liveDraw.startedAt = new Date()
      await liveDraw.save()
    } else if (action === 'complete' && liveDraw.status === 'live') {
      liveDraw.status = 'completed'
      liveDraw.completedAt = new Date()
      await liveDraw.save()
    }
    
    return NextResponse.json({ liveDraw })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update live draw' }, { status: 500 })
  }
}