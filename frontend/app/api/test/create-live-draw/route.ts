import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { LiveDraw } from '@/models/live-draw'
import { generateDrawSeed } from '@/lib/live-draw'

export async function POST(request: NextRequest) {
  try {
    const { raffleId } = await request.json()
    
    await connectDB()
    
    const liveDraw = new LiveDraw({
      raffleId,
      status: 'scheduled',
      scheduledTime: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes from now
      viewerCount: 0,
      drawSeed: generateDrawSeed(),
      chatEnabled: true
    })
    
    await liveDraw.save()
    
    return NextResponse.json({ liveDraw })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create live draw' }, { status: 500 })
  }
}