"use client"

import { useState, useEffect } from "react"
import { getTimeRemaining } from "@/lib/utils"

interface CountdownTimerProps {
  endDate: string | Date
  className?: string
  showLabels?: boolean
}

export function CountdownTimer({ endDate, className, showLabels = false }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(getTimeRemaining(endDate))

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining(endDate))
    }, 1000)

    return () => clearInterval(timer)
  }, [endDate])

  if (timeLeft.total <= 0) {
    return <span className={className}>Draw ended</span>
  }

  if (showLabels) {
    return (
      <div className={`flex gap-4 ${className}`}>
        <div className="text-center">
          <div className="text-3xl font-bold text-foreground">{timeLeft.days}</div>
          <div className="text-xs text-muted-foreground">Days</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-foreground">{timeLeft.hours}</div>
          <div className="text-xs text-muted-foreground">Hours</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-foreground">{timeLeft.minutes}</div>
          <div className="text-xs text-muted-foreground">Mins</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-foreground">{timeLeft.seconds}</div>
          <div className="text-xs text-muted-foreground">Secs</div>
        </div>
      </div>
    )
  }

  return (
    <span className={className}>
      {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
    </span>
  )
}
