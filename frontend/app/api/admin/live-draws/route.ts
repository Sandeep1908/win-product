import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { LiveDraw } from '@/models/live-draw'

export async function GET() {
  try {
    await connectDB()
    
    const liveDraws = await LiveDraw.find()
      .populate('raffleId', 'title prize drawDate')
      .populate('winnerId', 'name')
      .sort({ scheduledTime: -1 })
    
    return NextResponse.json({ liveDraws })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch live draws' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await connectDB()
    
    const data = await request.json()
    const liveDraw = new LiveDraw({
      ...data,
      drawSeed: Math.random().toString(36).substring(2, 15)
    })
    await liveDraw.save()
    
    return NextResponse.json({ liveDraw }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create live draw' }, { status: 500 })
  }
}