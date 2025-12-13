"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Gift, Star, Flame } from "lucide-react"

interface DailyRewardModalProps {
  open: boolean
  onClose: () => void
  onClaim: () => Promise<void>
  streakDays: number
}

export function DailyRewardModal({ open, onClose, onClaim, streakDays }: DailyRewardModalProps) {
  const [claiming, setClaiming] = useState(false)
  const [claimed, setClaimed] = useState(false)
  const [reward, setReward] = useState<any>(null)

  const handleClaim = async () => {
    setClaiming(true)
    try {
      const res = await fetch('/api/gamification/daily-reward', { method: 'POST' })
      if (res.ok) {
        const data = await res.json()
        setReward(data)
        setClaimed(true)
        await onClaim()
      }
    } catch (error) {
      console.error('Failed to claim reward:', error)
    } finally {
      setClaiming(false)
    }
  }

  const baseReward = 10
  const streakBonus = Math.min(streakDays * 5, 50)
  const totalXP = baseReward + streakBonus

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Daily Reward</DialogTitle>
        </DialogHeader>
        
        {!claimed ? (
          <div className="text-center space-y-6 py-4">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <Gift className="h-10 w-10 text-white" />
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-bold mb-2">Welcome back!</h3>
              <p className="text-muted-foreground">Claim your daily reward to keep your streak going</p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-blue-600" />
                  <span>Base Reward</span>
                </div>
                <span className="font-bold text-blue-600">{baseReward} XP</span>
              </div>
              
              {streakDays > 0 && (
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Flame className="h-5 w-5 text-orange-600" />
                    <span>Streak Bonus ({streakDays} days)</span>
                  </div>
                  <span className="font-bold text-orange-600">+{streakBonus} XP</span>
                </div>
              )}
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border-2 border-green-200">
                <span className="font-bold">Total Reward</span>
                <span className="font-bold text-green-600 text-lg">{totalXP} XP</span>
              </div>
            </div>
            
            <Button onClick={handleClaim} disabled={claiming} className="w-full">
              {claiming ? 'Claiming...' : 'Claim Reward'}
            </Button>
          </div>
        ) : (
          <div className="text-center space-y-6 py-4">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center animate-pulse">
                <Star className="h-10 w-10 text-white" />
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-bold text-green-600 mb-2">Reward Claimed!</h3>
              <p className="text-muted-foreground">You earned {reward?.xpAwarded} XP</p>
              {reward?.leveledUp && (
                <p className="text-sm text-blue-600 mt-2">🎉 Level up! You're now level {reward.newLevel}</p>
              )}
            </div>
            
            <Button onClick={onClose} className="w-full">
              Continue
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}