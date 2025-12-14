"use client"

import { useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Gift, Flame, TrendingUp } from "lucide-react"
import confetti from "canvas-confetti"

interface RewardModalProps {
  open: boolean
  onClose: () => void
  xpAwarded: number
  streakDays: number
  leveledUp?: boolean
  newLevel?: number
}

export function RewardModal({ open, onClose, xpAwarded, streakDays, leveledUp, newLevel }: RewardModalProps) {
  useEffect(() => {
    if (open) {
      // Trigger confetti
      const duration = 3000
      const end = Date.now() + duration

      const frame = () => {
        confetti({
          particleCount: 2,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#10b981', '#34d399', '#6ee7b7']
        })
        confetti({
          particleCount: 2,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#10b981', '#34d399', '#6ee7b7']
        })

        if (Date.now() < end) {
          requestAnimationFrame(frame)
        }
      }
      frame()

      // Auto close after 4 seconds
      const timer = setTimeout(onClose, 4000)
      return () => clearTimeout(timer)
    }
  }, [open, onClose])

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-0 bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="flex flex-col items-center justify-center py-8 space-y-6">
          <div className="relative">
            <div className="absolute inset-0 bg-green-500 rounded-full blur-xl opacity-50 animate-pulse" />
            <div className="relative bg-gradient-to-br from-green-500 to-emerald-600 rounded-full p-6">
              <Gift className="w-16 h-16 text-white" />
            </div>
          </div>

          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-green-900">Reward Claimed!</h2>
            <p className="text-green-700">You've earned your daily bonus</p>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            <div className="bg-white rounded-lg p-4 text-center border-2 border-green-200">
              <div className="flex items-center justify-center gap-2 text-green-600 mb-1">
                <TrendingUp className="w-5 h-5" />
                <span className="text-2xl font-bold">+{xpAwarded}</span>
              </div>
              <p className="text-sm text-muted-foreground">XP Earned</p>
            </div>

            <div className="bg-white rounded-lg p-4 text-center border-2 border-orange-200">
              <div className="flex items-center justify-center gap-2 text-orange-600 mb-1">
                <Flame className="w-5 h-5" />
                <span className="text-2xl font-bold">{streakDays}</span>
              </div>
              <p className="text-sm text-muted-foreground">Day Streak</p>
            </div>
          </div>

          {leveledUp && (
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg p-4 w-full text-center animate-bounce">
              <p className="font-bold text-lg">🎉 Level Up!</p>
              <p className="text-sm">You're now Level {newLevel}</p>
            </div>
          )}

          <p className="text-sm text-green-600 font-medium">Come back tomorrow for more rewards!</p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
