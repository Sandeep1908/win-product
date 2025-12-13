import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { LiveDraw } from '@/models/live-draw'
import { Raffle } from '@/models/raffle'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ raffleId: string }> }
) {
  try {
    const { raffleId } = await params
    await connectDB()
    
    let liveDraw = await LiveDraw.findOne({ raffleId })
      .populate('raffleId', 'title prize drawDate')
      .populate('winnerId', 'name')
    
    // Auto-create live draw if it doesn't exist
    if (!liveDraw) {
      const raffle = await Raffle.findById(raffleId)
      if (!raffle) {
        return NextResponse.json({ error: 'Raffle not found' }, { status: 404 })
      }
      
      // Create live draw scheduled 30 minutes before raffle draw date
      const scheduledTime = new Date(raffle.drawDate.getTime() - 30 * 60 * 1000)
      
      liveDraw = new LiveDraw({
        raffleId,
        status: 'scheduled',
        scheduledTime,
        viewerCount: 0,
        drawSeed: Math.random().toString(36).substring(2, 15),
        chatEnabled: true
      })
      
      await liveDraw.save()
      
      // Populate the fields
      liveDraw = await LiveDraw.findById(liveDraw._id)
        .populate('raffleId', 'title prize drawDate')
        .populate('winnerId', 'name')
    }

    // Viewer count is now managed by SSE connections
    // No need to increment here as it's handled in real-time
    
    return NextResponse.json({ liveDraw })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch live draw' }, { status: 500 })
  }
}