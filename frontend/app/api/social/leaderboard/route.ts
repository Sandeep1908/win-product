import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { UserProfile } from '@/models/social'

export async function GET(request: Request) {
  try {
    await connectDB()
    
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'level'
    const limit = parseInt(searchParams.get('limit') || '10')
    
    let sortField = 'level'
    if (type === 'wins') sortField = 'totalWins'
    if (type === 'tickets') sortField = 'totalTickets'
    
    const leaderboard = await UserProfile.find({ isPublic: true })
      .sort({ [sortField]: -1, totalWins: -1 })
      .limit(limit)
      .select('displayName level totalWins totalTickets achievements joinedAt')
    
    return NextResponse.json({ leaderboard, type })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 })
  }
}