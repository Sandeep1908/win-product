"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate } from "@/lib/utils"
import { TrendingUp, Calendar, Trophy, Users, DollarSign, Activity } from "lucide-react"

interface Analytics {
  totalRaffles: number
  activeRaffles: number
  completedRaffles: number
  upcomingRaffles: number
  totalRevenue: number
  totalUsers: number
  totalTicketsSold: number
  recentActivity: Array<{
    type: 'raffle_created' | 'ticket_purchased' | 'winner_drawn'
    message: string
    timestamp: string
  }>
  rafflesByStatus: Array<{
    _id: string
    title: string
    status: string
    drawDate: string
    soldTickets: number
    totalTickets: number
    revenue: number
  }>
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch("/api/admin/analytics")
      if (response.ok) {
        const data = await response.json()
        setAnalytics(data)
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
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
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  if (!analytics) return <div>Failed to load analytics</div>

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800"
      case "completed": return "bg-blue-100 text-blue-800"
      case "draft": return "bg-yellow-100 text-yellow-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const upcomingRaffles = analytics.rafflesByStatus.filter(r => 
    r.status === 'active' && new Date(r.drawDate) > new Date()
  )
  
  const overdueRaffles = analytics.rafflesByStatus.filter(r => 
    r.status === 'active' && new Date(r.drawDate) < new Date()
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Analytics & Tracking</h1>
        <p className="mt-1 text-muted-foreground">
          Monitor raffle performance and upcoming events
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analytics.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">
              From {analytics.totalTicketsSold} tickets sold
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Raffles</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.activeRaffles}</div>
            <p className="text-xs text-muted-foreground">
              {upcomingRaffles.length} upcoming draws
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Registered participants
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.completedRaffles}</div>
            <p className="text-xs text-muted-foreground">
              Raffles with winners
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Raffles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Draws ({upcomingRaffles.length})
            </CardTitle>
            <CardDescription>
              Raffles scheduled for future draws
            </CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingRaffles.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                No upcoming draws scheduled
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingRaffles.slice(0, 5).map((raffle) => (
                  <div key={raffle._id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{raffle.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        Draw: {formatDate(raffle.drawDate)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {raffle.soldTickets}/{raffle.totalTickets}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(raffle.revenue)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Overdue Raffles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-red-500" />
              Overdue Draws ({overdueRaffles.length})
            </CardTitle>
            <CardDescription>
              Active raffles past their draw date
            </CardDescription>
          </CardHeader>
          <CardContent>
            {overdueRaffles.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                No overdue raffles
              </p>
            ) : (
              <div className="space-y-3">
                {overdueRaffles.map((raffle) => (
                  <div key={raffle._id} className="flex items-center justify-between p-3 border rounded-lg border-red-200 bg-red-50">
                    <div>
                      <h4 className="font-medium">{raffle.title}</h4>
                      <p className="text-sm text-red-600">
                        Overdue: {formatDate(raffle.drawDate)}
                      </p>
                    </div>
                    <Badge variant="destructive">
                      Action Required
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* All Raffles Status */}
      <Card>
        <CardHeader>
          <CardTitle>All Raffles Status</CardTitle>
          <CardDescription>
            Complete overview of all raffles by status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.rafflesByStatus.map((raffle) => (
              <div key={raffle._id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h4 className="font-medium">{raffle.title}</h4>
                    <Badge className={getStatusColor(raffle.status)}>
                      {raffle.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Draw: {formatDate(raffle.drawDate)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {raffle.soldTickets}/{raffle.totalTickets} tickets
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(raffle.revenue)} revenue
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}