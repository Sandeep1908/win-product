import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { UserLevel } from '@/models/user-achievement'
import { UserProfile } from '@/models/social'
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
    
    // Compare dates only (ignore time)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const lastLogin = new Date(userLevel.lastLoginDate || 0)
    lastLogin.setHours(0, 0, 0, 0)
    
    if (today.getTime() === lastLogin.getTime()) {
      return NextResponse.json({ error: 'Already claimed today' }, { status: 400 })
    }
    
    const streakDays = await updateStreak(session.id)
    const baseReward = 10
    const streakBonus = Math.min(streakDays * 5, 50)
    const totalXP = baseReward + streakBonus
    
    const result = await addXP(session.id, totalXP, 'Daily login reward')
    
    // Update social profile lastActive
    await UserProfile.findOneAndUpdate(
      { userId: session.id },
      { lastActive: new Date() }
    )
    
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