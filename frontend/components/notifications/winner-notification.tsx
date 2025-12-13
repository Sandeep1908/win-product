"use client"

import { useEffect } from "react"
import confetti from "canvas-confetti"
import { Card, CardContent } from "@/components/ui/card"
import { Trophy } from "lucide-react"

interface WinnerNotificationProps {
  show: boolean
  winnerName: string
  prize: string
  raffleName: string
}

export function WinnerNotification({ show, winnerName, prize, raffleName }: WinnerNotificationProps) {
  useEffect(() => {
    if (show) {
      const duration = 3000
      const end = Date.now() + duration

      const frame = () => {
        confetti({
          particleCount: 2,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#FFD700', '#FFA500', '#FF6347']
        })
        confetti({
          particleCount: 2,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#FFD700', '#FFA500', '#FF6347']
        })

        if (Date.now() < end) {
          requestAnimationFrame(frame)
        }
      }
      frame()
    }
  }, [show])

  if (!show) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-md border-yellow-400 bg-gradient-to-br from-yellow-50 to-orange-50 shadow-2xl">
        <CardContent className="p-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-yellow-400 p-4">
              <Trophy className="h-12 w-12 text-white" />
            </div>
          </div>
          <h2 className="mb-2 text-3xl font-bold text-yellow-900">🎉 We Have a Winner! 🎉</h2>
          <p className="mb-4 text-xl font-semibold text-orange-800">{winnerName}</p>
          <div className="mb-4 rounded-lg bg-white/50 p-4">
            <p className="text-sm text-gray-600">Won</p>
            <p className="text-lg font-bold text-gray-900">{prize}</p>
            <p className="text-sm text-gray-600">from {raffleName}</p>
          </div>
          <p className="text-sm text-gray-600">Congratulations! 🎊</p>
        </CardContent>
      </Card>
    </div>
  )
}
