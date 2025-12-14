import { UserLevel, UserAchievement } from '@/models/user-achievement'

export const ACHIEVEMENTS = {
  FIRST_TICKET: { id: 'first_ticket', name: 'First Ticket', description: 'Purchase your first ticket', xp: 50, badge: '🎫' },
  QUIZ_MASTER: { id: 'quiz_master', name: 'Quiz Master', description: 'Pass 10 quizzes', xp: 100, badge: '🧠' },
  LUCKY_WINNER: { id: 'lucky_winner', name: 'Lucky Winner', description: 'Win your first raffle', xp: 500, badge: '🏆' },
  STREAK_7: { id: 'streak_7', name: '7-Day Streak', description: 'Login for 7 consecutive days', xp: 200, badge: '🔥' },
  BIG_SPENDER: { id: 'big_spender', name: 'Big Spender', description: 'Purchase 50 tickets', xp: 300, badge: '💰' },
  SOCIAL_BUTTERFLY: { id: 'social_butterfly', name: 'Social Butterfly', description: 'Refer 5 friends', xp: 250, badge: '🦋' }
}

export function calculateLevel(xp: number): { level: number; xpToNext: number } {
  const level = Math.floor(xp / 100) + 1
  const xpToNext = (level * 100) - xp
  return { level, xpToNext }
}

export async function addXP(userId: string, xp: number, reason: string) {
  try {
    let userLevel = await UserLevel.findOne({ userId })
    
    if (!userLevel) {
      userLevel = new UserLevel({ userId, xp: 0, level: 1 })
    }
    
    userLevel.xp += xp
    const { level, xpToNext } = calculateLevel(userLevel.xp)
    
    const leveledUp = level > userLevel.level
    userLevel.level = level
    userLevel.xpToNext = xpToNext
    
    await userLevel.save()
    
    return { leveledUp, newLevel: level, totalXP: userLevel.xp }
  } catch (error) {
    console.error('Failed to add XP:', error)
    return null
  }
}

export async function checkAchievement(userId: string, achievementId: string) {
  try {
    const existing = await UserAchievement.findOne({ userId, achievementId })
    if (existing) return false
    
    const achievementKey = achievementId.toUpperCase() as keyof typeof ACHIEVEMENTS
    const achievement = ACHIEVEMENTS[achievementKey]
    if (!achievement) return false
    
    await UserAchievement.create({
      userId,
      achievementId: achievement.id,
      isCompleted: true,
      progress: 100
    })
    
    await addXP(userId, achievement.xp, `Achievement: ${achievement.name}`)
    
    return true
  } catch (error) {
    console.error('Failed to check achievement:', error)
    return false
  }
}

export async function updateStreak(userId: string) {
  try {
    const userLevel = await UserLevel.findOne({ userId })
    if (!userLevel) return 0
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const lastLogin = new Date(userLevel.lastLoginDate || 0)
    lastLogin.setHours(0, 0, 0, 0)
    
    const daysDiff = Math.floor((today.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysDiff === 1) {
      userLevel.streakDays += 1
    } else if (daysDiff > 1) {
      userLevel.streakDays = 1
    }
    // If daysDiff === 0, keep current streak (already claimed today)
    
    userLevel.lastLoginDate = new Date()
    await userLevel.save()
    
    if (userLevel.streakDays === 7) {
      await checkAchievement(userId, 'STREAK_7')
    }
    
    return userLevel.streakDays
  } catch (error) {
    console.error('Failed to update streak:', error)
    return 0
  }
}