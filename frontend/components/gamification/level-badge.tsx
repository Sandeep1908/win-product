"use client"

import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Star } from "lucide-react"

interface LevelBadgeProps {
  level: number
  xp: number
  xpToNext: number
  className?: string
}

export function LevelBadge({ level, xp, xpToNext, className }: LevelBadgeProps) {
  const totalXPForLevel = xp + xpToNext
  const progress = (xp / totalXPForLevel) * 100

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full">
          <Star className="h-5 w-5 text-white" />
        </div>
        <div>
          <Badge variant="secondary" className="text-xs font-bold">
            Level {level}
          </Badge>
          <div className="text-xs text-muted-foreground">
            {xp} / {totalXPForLevel} XP
          </div>
        </div>
      </div>
      <div className="flex-1 max-w-32">
        <Progress value={progress} className="h-2" />
      </div>
    </div>
  )
}