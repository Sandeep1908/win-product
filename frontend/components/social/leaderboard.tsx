"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trophy, Medal, Award, User, Ticket } from "lucide-react"

interface LeaderboardUser {
  _id: string
  displayName: string
  level: number
  totalWins: number
  totalTickets: number
  achievements: string[]
  joinedAt: string
}

interface LeaderboardProps {
  type?: 'level' | 'wins' | 'tickets'
  limit?: number
}

export function Leaderboard({ type = 'level', limit = 10 }: LeaderboardProps) {
  const [users, setUsers] = useState<LeaderboardUser[]>([])
  const [loading, setLoading] = useState(true)
  const [activeType, setActiveType] = useState(type)

  useEffect(() => {
    fetchLeaderboard()
  }, [activeType])

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`/api/social/leaderboard?type=${activeType}&limit=${limit}`)
      if (res.ok) {
        const data = await res.json()
        setUsers(data.leaderboard)
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="h-5 w-5 text-yellow-500" />
    if (index === 1) return <Medal className="h-5 w-5 text-gray-400" />
    if (index === 2) return <Award className="h-5 w-5 text-orange-600" />
    return <span className="text-sm font-bold text-muted-foreground">#{index + 1}</span>
  }

  const getDisplayValue = (user: LeaderboardUser) => {
    switch (activeType) {
      case 'wins': return user.totalWins
      case 'tickets': return user.totalTickets
      default: return user.level
    }
  }

  const getDisplayLabel = () => {
    switch (activeType) {
      case 'wins': return 'Wins'
      case 'tickets': return 'Tickets'
      default: return 'Level'
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          Leaderboard
        </CardTitle>
        <div className="flex gap-2">
          <Button
            variant={activeType === 'level' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveType('level')}
          >
            Level
          </Button>
          <Button
            variant={activeType === 'wins' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveType('wins')}
          >
            Wins
          </Button>
          <Button
            variant={activeType === 'tickets' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveType('tickets')}
          >
            Tickets
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {users.map((user, index) => (
          <div key={user._id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50">
            <div className="flex items-center justify-center w-8">
              {getRankIcon(index)}
            </div>
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
              <User className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="font-medium">{user.displayName}</div>
              <div className="text-sm text-muted-foreground">
                Level {user.level} • {user.achievements.length} achievements
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold">{getDisplayValue(user)}</div>
              <div className="text-xs text-muted-foreground">{getDisplayLabel()}</div>
            </div>
          </div>
        ))}
        
        {users.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No users found
          </div>
        )}
      </CardContent>
    </Card>
  )
}