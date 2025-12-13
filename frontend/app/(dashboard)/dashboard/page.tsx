"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Ticket, Trophy, TrendingUp, ArrowRight, Crown, Zap } from "lucide-react"
import { useState, useEffect } from "react"

interface DashboardStats {
  totalTickets: number
  activeRaffles: number
  totalWinnings: number
  isPremium: boolean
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

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, userRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetch('/api/auth/me')
      ])
      
      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      }
      
      if (userRes.ok) {
        const userData = await userRes.json()
        setUserName(userData.user?.name?.split(' ')[0] || 'User')
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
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
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {userName}!</h1>
        <p className="mt-1 text-muted-foreground">Here's an overview of your contest activity</p>
      </div>

      {!stats.isPremium && (
        <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0">
          <CardContent className="flex flex-col md:flex-row items-center justify-between gap-4 p-6">
            <div className="flex items-center gap-4">
              <Crown className="w-12 h-12" />
              <div>
                <h3 className="text-xl font-bold">Upgrade to Premium</h3>
                <p className="text-primary-foreground/80">
                  Get extra entries, skip quizzes, and access exclusive contests
                </p>
              </div>
            </div>
            <Button variant="secondary" size="lg" asChild>
              <Link href="/premium">View Plans</Link>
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
  )
}
