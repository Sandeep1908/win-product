"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Lock } from "lucide-react"

interface Achievement {
  id: string
  name: string
  description: string
  xp: number
  badge: string
  unlocked: boolean
  unlockedAt?: Date
}

interface AchievementsGridProps {
  achievements: Achievement[]
}

export function AchievementsGrid({ achievements }: AchievementsGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {achievements.map((achievement) => (
        <Card 
          key={achievement.id} 
          className={`relative ${achievement.unlocked ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200' : 'opacity-60'}`}
        >
          <CardContent className="p-4 text-center">
            {!achievement.unlocked && (
              <div className="absolute top-2 right-2">
                <Lock className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
            <div className="text-3xl mb-2">{achievement.badge}</div>
            <h3 className="font-semibold text-sm mb-1">{achievement.name}</h3>
            <p className="text-xs text-muted-foreground mb-2">{achievement.description}</p>
            <Badge variant={achievement.unlocked ? "default" : "secondary"} className="text-xs">
              {achievement.xp} XP
            </Badge>
            {achievement.unlocked && achievement.unlockedAt && (
              <div className="text-xs text-green-600 mt-1">
                Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}