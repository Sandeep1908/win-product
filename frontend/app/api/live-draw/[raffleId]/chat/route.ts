import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { LiveDraw } from '@/models/live-draw'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ raffleId: string }> }
) {
  try {
    const { raffleId } = await params
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { message } = await request.json()
    
    if (!message || message.trim().length === 0) {
      return NextResponse.json({ error: 'Message cannot be empty' }, { status: 400 })
    }

    if (message.length > 200) {
      return NextResponse.json({ error: 'Message too long' }, { status: 400 })
    }

    await connectDB()
    
    const liveDraw = await LiveDraw.findOne({ raffleId })
    
    if (!liveDraw || liveDraw.status !== 'live' || !liveDraw.chatEnabled) {
      return NextResponse.json({ error: 'Chat not available' }, { status: 400 })
    }

    // Get user info
    const { User } = await import('@/models/user')
    const user = await User.findById(session.id)
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // In a real implementation, you'd broadcast this via WebSocket or store in DB
    // For now, we'll just return success
    const chatMessage = {
      id: Date.now().toString(),
      user: user.name,
      text: message.trim(),
      timestamp: new Date(),
      raffleId
    }

    return NextResponse.json({ 
      message: 'Message sent successfully',
      chatMessage 
    })
  } catch (error) {
    console.error('Chat error:', error)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}