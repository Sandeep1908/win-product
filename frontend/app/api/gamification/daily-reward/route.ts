import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { UserLevel } from '@/models/user-achievement'
import { getSession } from '@/lib/auth'
import { addXP, updateStreak } from '@/lib/gamification'

export async function POST() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    await connectDB()
    
    const userLevel = await UserLevel.findOne({ userId: session.id })
    if (!userLevel) {
      return NextResponse.json({ error: 'User level not found' }, { status: 404 })
    }
    
    const today = new Date()
    const lastLogin = new Date(userLevel.lastLoginDate)
    const daysDiff = Math.floor((today.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysDiff === 0) {
      return NextResponse.json({ error: 'Already claimed today' }, { status: 400 })
    }
    
    const streakDays = await updateStreak(session.id)
    const baseReward = 10
    const streakBonus = Math.min(streakDays * 5, 50)
    const totalXP = baseReward + streakBonus
    
    const result = await addXP(session.id, totalXP, 'Daily login reward')
    
    return NextResponse.json({
      xpAwarded: totalXP,
      streakDays,
      leveledUp: result?.leveledUp,
      newLevel: result?.newLevel
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to claim reward' }, { status: 500 })
  }
}