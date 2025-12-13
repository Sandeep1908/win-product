"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LevelBadge } from "@/components/gamification/level-badge"
import { AchievementsGrid } from "@/components/gamification/achievements-grid"
import { Badge } from "@/components/ui/badge"
import { Flame, Trophy, Target } from "lucide-react"

interface GamificationProfile {
  level: number
  xp: number
  xpToNext: number
  streakDays: number
  totalTicketsPurchased: number
  totalQuizzesPassed: number
  totalWins: number
  badges: string[]
  achievements: any[]
}

export default function AchievementsPage() {
  const [profile, setProfile] = useState<GamificationProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/gamification/profile')
      if (res.ok) {
        const data = await res.json()
        setProfile(data)
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="animate-pulse space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-32 bg-muted rounded-lg" />
      ))}
    </div>
  }

  if (!profile) {
    return <div className="text-center py-8">Failed to load achievements</div>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Achievements</h1>
        <p className="text-muted-foreground">Track your progress and unlock rewards</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Your Level</CardTitle>
          </CardHeader>
          <CardContent>
            <LevelBadge 
              level={profile.level}
              xp={profile.xp}
              xpToNext={profile.xpToNext}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-500">
              {profile.streakDays}
            </div>
            <div className="text-sm text-muted-foreground">
              {profile.streakDays === 1 ? 'day' : 'days'} in a row
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-500">
              {profile.achievements.filter(a => a.unlocked).length}
            </div>
            <div className="text-sm text-muted-foreground">
              of {profile.achievements.length} unlocked
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{profile.totalTicketsPurchased}</div>
              <div className="text-sm text-muted-foreground">Tickets Purchased</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{profile.totalQuizzesPassed}</div>
              <div className="text-sm text-muted-foreground">Quizzes Passed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{profile.totalWins}</div>
              <div className="text-sm text-muted-foreground">Raffles Won</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{profile.badges.length}</div>
              <div className="text-sm text-muted-foreground">Badges Earned</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <AchievementsGrid achievements={profile.achievements} />
        </CardContent>
      </Card>
    </div>
  )
}