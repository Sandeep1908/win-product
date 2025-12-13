import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { UserLevel, UserAchievement } from '@/models/user-achievement'
import { getSession } from '@/lib/auth'
import { ACHIEVEMENTS } from '@/lib/gamification'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    await connectDB()
    
    let userLevel = await UserLevel.findOne({ userId: session.id })
    if (!userLevel) {
      userLevel = await UserLevel.create({ userId: session.id })
    }
    
    const achievements = await UserAchievement.find({ userId: session.id, isCompleted: true })
    const achievementIds = achievements.map(a => a.achievementId)
    
    const availableAchievements = Object.values(ACHIEVEMENTS).map(achievement => ({
      ...achievement,
      unlocked: achievementIds.includes(achievement.id),
      unlockedAt: achievements.find(a => a.achievementId === achievement.id)?.unlockedAt
    }))
    
    return NextResponse.json({
      level: userLevel.level,
      xp: userLevel.xp,
      xpToNext: userLevel.xpToNext,
      streakDays: userLevel.streakDays,
      lastLoginDate: userLevel.lastLoginDate,
      totalTicketsPurchased: userLevel.totalTicketsPurchased,
      totalQuizzesPassed: userLevel.totalQuizzesPassed,
      totalWins: userLevel.totalWins,
      badges: userLevel.badges,
      achievements: availableAchievements
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
  }
}