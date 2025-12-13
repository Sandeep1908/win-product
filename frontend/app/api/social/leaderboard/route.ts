import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { UserLevel } from '@/models/user-achievement'
import { User } from '@/models/user'

export async function GET(request: Request) {
  try {
    await connectDB()
    
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    
    // Get top users by XP
    const leaderboard = await UserLevel.find()
      .sort({ xp: -1, level: -1 })
      .limit(limit)
      .populate('userId', 'name email')
      .lean()
    
    // Format response
    const formattedLeaderboard = leaderboard.map((entry: any) => ({
      _id: entry._id,
      name: entry.userId?.name || 'Anonymous',
      email: entry.userId?.email,
      level: entry.level,
      xp: entry.xp,
      totalWins: entry.totalWins,
      totalTickets: entry.totalTicketsPurchased,
      streakDays: entry.streakDays
    }))
    
    return NextResponse.json({ leaderboard: formattedLeaderboard })
  } catch (error) {
    console.error('Leaderboard error:', error)
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 })
  }
}