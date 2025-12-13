"use client"

import { useState, useEffect } from "react"
import { Clock } from "lucide-react"

interface CountdownTimerProps {
  drawDate: string
  compact?: boolean
}

export function CountdownTimer({ drawDate, compact = false }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState("")
  const [isEnding, setIsEnding] = useState(false)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime()
      const draw = new Date(drawDate).getTime()
      const difference = draw - now

      if (difference <= 0) {
        setTimeLeft("Draw completed")
        return
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      // Mark as ending soon if less than 24 hours
      setIsEnding(difference < 24 * 60 * 60 * 1000)

      if (compact) {
        if (days > 0) {
          setTimeLeft(`${days}d ${hours}h`)
        } else if (hours > 0) {
          setTimeLeft(`${hours}h ${minutes}m`)
        } else {
          setTimeLeft(`${minutes}m ${seconds}s`)
        }
      } else {
        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`)
      }
    }

    calculateTimeLeft()
    const interval = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(interval)
  }, [drawDate, compact])

  return (
    <div className={`flex items-center gap-1 ${isEnding ? 'text-red-600 animate-pulse' : 'text-muted-foreground'}`}>
      <Clock className="h-4 w-4" />
      <span className="text-sm font-medium">{timeLeft}</span>
    </div>
  )
}
