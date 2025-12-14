"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Ticket, Trophy, TrendingUp, ArrowRight, Crown, Zap, Shield, Gift } from "lucide-react"
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { WinnerNotification } from "@/components/notifications/winner-notification"
import { RewardModal } from "@/components/gamification/reward-modal"

interface DashboardStats {
  totalTickets: number
  activeRaffles: number
  totalWinnings: number
  isPremium: boolean
  kycStatus?: string
  recentTickets: Array<{
    _id: string
    raffleName: string
    ticketNumber: string
    purchasedAt: string
    status: string
    entryMethod: string
  }>
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalTickets: 0,
    activeRaffles: 0,
    totalWinnings: 0,
    isPremium: false,
    recentTickets: []
  })
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('User')
  const [claimingReward, setClaimingReward] = useState(false)
  const [rewardClaimed, setRewardClaimed] = useState(false)
  const [showWinner, setShowWinner] = useState(false)
  const [showRewardModal, setShowRewardModal] = useState(false)
  const [rewardData, setRewardData] = useState({ xpAwarded: 0, streakDays: 0, leveledUp: false, newLevel: 0 })
  const [winnerData, setWinnerData] = useState({ name: "", prize: "", raffleName: "" })
  const { toast } = useToast()

  useEffect(() => {
    fetchDashboardData()
    checkRecentWinner()
    const interval = setInterval(checkRecentWinner, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, userRes, gamificationRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetch('/api/auth/me'),
        fetch('/api/gamification/profile')
      ])
      
      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      }
      
      if (userRes.ok) {
        const userData = await userRes.json()
        setUserName(userData.user?.name?.split(' ')[0] || 'User')
      }

      if (gamificationRes.ok) {
        const gamData = await gamificationRes.json()
        // Check if claimed today - compare dates only (ignore time)
        if (!gamData.lastLoginDate) {
          // Never claimed before
          setRewardClaimed(false)
        } else {
          const lastLogin = new Date(gamData.lastLoginDate)
          const today = new Date()
          today.setHours(0, 0, 0, 0)
          lastLogin.setHours(0, 0, 0, 0)
          const isSameDay = today.getTime() === lastLogin.getTime()
          setRewardClaimed(isSameDay)
        }
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const claimDailyReward = async () => {
    setClaimingReward(true)
    try {
      const res = await fetch('/api/gamification/daily-reward', { method: 'POST' })
      const data = await res.json()
      
      if (res.ok) {
        setRewardClaimed(true)
        setRewardData({
          xpAwarded: data.xpAwarded,
          streakDays: data.streakDays,
          leveledUp: data.leveledUp || false,
          newLevel: data.newLevel || 0
        })
        setShowRewardModal(true)
      } else {
        throw new Error(data.error || 'Failed to claim reward')
      }
    } catch (error) {
      toast({
        title: "Already Claimed",
        description: error instanceof Error ? error.message : "Come back tomorrow!",
        variant: "destructive"
      })
    } finally {
      setClaimingReward(false)
    }
  }

  const checkRecentWinner = async () => {
    try {
      const res = await fetch('/api/notifications/recent-winner')
      if (res.ok) {
        const data = await res.json()
        if (data.winner) {
          const wonAt = new Date(data.winner.wonAt)
          const now = new Date()
          const diffMinutes = (now.getTime() - wonAt.getTime()) / 60000
          
          if (diffMinutes < 5) {
            const winnerId = `${data.winner.name}-${wonAt.getTime()}`
            const shownWinners = JSON.parse(localStorage.getItem('shownWinners') || '[]')
            
            if (!shownWinners.includes(winnerId)) {
              setWinnerData({
                name: data.winner.name,
                prize: data.winner.prize,
                raffleName: data.winner.raffleName
              })
              setShowWinner(true)
              setTimeout(() => setShowWinner(false), 5000)
              
              shownWinners.push(winnerId)
              localStorage.setItem('shownWinners', JSON.stringify(shownWinners))
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to check winner:', error)
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-2" />
          <div className="h-4 bg-muted rounded w-96" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />)}
        </div>
      </div>
    )
  }

  return (
    <>
      <RewardModal
        open={showRewardModal}
        onClose={() => setShowRewardModal(false)}
        xpAwarded={rewardData.xpAwarded}
        streakDays={rewardData.streakDays}
        leveledUp={rewardData.leveledUp}
        newLevel={rewardData.newLevel}
      />
      <WinnerNotification
        show={showWinner}
        winnerName={winnerData.name}
        prize={winnerData.prize}
        raffleName={winnerData.raffleName}
      />
      <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            Welcome back, {userName}!
            {stats.isPremium && (
              <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
                <Crown className="w-3 h-3 mr-1" />
                Premium
              </Badge>
            )}
          </h1>
          <p className="mt-1 text-muted-foreground">Here's an overview of your contest activity</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0">
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <Gift className="w-10 h-10" />
              <div>
                <h3 className="text-lg font-bold">Daily Reward</h3>
                <p className="text-white/80 text-sm">Claim your daily XP bonus</p>
              </div>
            </div>
            <Button 
              variant="secondary" 
              onClick={claimDailyReward} 
              disabled={claimingReward || rewardClaimed}
            >
              {claimingReward ? 'Claiming...' : rewardClaimed ? '✓ Claimed' : 'Claim'}
            </Button>
          </CardContent>
        </Card>

        {stats.isPremium ? (
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex items-center gap-4">
                <Crown className="w-10 h-10" />
                <div>
                  <h3 className="text-lg font-bold">Premium Active</h3>
                  <p className="text-white/80 text-sm">Enjoying exclusive benefits</p>
                </div>
              </div>
              <Button variant="secondary" asChild>
                <Link href="/premium">Manage</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0">
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex items-center gap-4">
                <Crown className="w-10 h-10" />
                <div>
                  <h3 className="text-lg font-bold">Upgrade to Premium</h3>
                  <p className="text-primary-foreground/80 text-sm">Get exclusive benefits</p>
                </div>
              </div>
              <Button variant="secondary" asChild>
                <Link href="/premium">View</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* KYC Status Alert */}
      {stats.kycStatus === 'verified' ? (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <Shield className="h-8 w-8 text-green-600" />
              <div>
                <h3 className="font-semibold text-green-900">🎉 KYC Verified!</h3>
                <p className="text-sm text-green-700">You can now participate in all raffles</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : stats.kycStatus === 'pending' ? (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <Shield className="h-8 w-8 text-yellow-600" />
              <div>
                <h3 className="font-semibold text-yellow-900">KYC Under Review</h3>
                <p className="text-sm text-yellow-700">We'll notify you once verified</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (!stats.kycStatus || stats.kycStatus === 'not_submitted') && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <Shield className="h-8 w-8 text-orange-600" />
              <div>
                <h3 className="font-semibold text-orange-900">Complete KYC Verification</h3>
                <p className="text-sm text-orange-700">Required for high-value raffles (&gt;₹10,000)</p>
              </div>
            </div>
            <Button variant="outline" asChild>
              <Link href="/dashboard/kyc">Complete KYC</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Ticket className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.totalTickets}</p>
              <p className="text-sm text-muted-foreground">Total Entries</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20">
              <TrendingUp className="h-6 w-6 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.activeRaffles}</p>
              <p className="text-sm text-muted-foreground">Active Contests</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Trophy className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.totalWinnings}</p>
              <p className="text-sm text-muted-foreground">Prizes Won</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className={`flex h-12 w-12 items-center justify-center rounded-full ${
              stats.kycStatus === 'verified' ? 'bg-green-100' : 'bg-orange-100'
            }`}>
              <Shield className={`h-6 w-6 ${
                stats.kycStatus === 'verified' ? 'text-green-600' : 'text-orange-600'
              }`} />
            </div>
            <div>
              <p className="text-sm font-medium">
                {stats.kycStatus === 'verified' ? 'Verified' : 'Pending'}
              </p>
              <p className="text-sm text-muted-foreground">KYC Status</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Tickets */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Entries</CardTitle>
            <CardDescription>Your latest contest entries</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/tickets">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.recentTickets.map((ticket) => (
              <div key={ticket._id} className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="font-medium">{ticket.raffleName}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-sm text-muted-foreground">Ticket: {ticket.ticketNumber}</p>
                    {ticket.entryMethod === "quiz" && (
                      <Badge variant="secondary" className="text-xs">
                        <Zap className="w-3 h-3 mr-1" />
                        Free Entry
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                      ticket.status === "active"
                        ? "bg-primary/10 text-primary"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {ticket.status === "active" ? "Active" : "Drawn"}
                  </span>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(ticket.purchasedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      <Card className="bg-primary text-primary-foreground">
        <CardContent className="flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
          <div>
            <h3 className="text-xl font-bold">Ready to win more?</h3>
            <p className="text-primary-foreground/80">Browse our active contests and try your luck!</p>
          </div>
          <Button variant="secondary" asChild>
            <Link href="/raffles">Browse Contests</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
    </>
  )
}
