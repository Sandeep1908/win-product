"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/utils"
import { Trophy, Gift, Calendar, Download } from "lucide-react"
import { ShareButtons } from "@/components/social/share-buttons"

interface Winning {
  _id: string
  raffleId: {
    _id: string
    title: string
    prize: string
    prizeImage: string
  }
  ticketNumber: string
  wonAt: string
  prizeStatus: string
  prizeValue?: number
}

export default function WinningsPage() {
  const [winnings, setWinnings] = useState<Winning[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWinnings()
  }, [])

  const fetchWinnings = async () => {
    try {
      const response = await fetch("/api/user/winnings")
      if (response.ok) {
        const data = await response.json()
        setWinnings(data.winnings || [])
      }
    } catch (error) {
      console.error("Failed to fetch winnings:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800"
      case "contacted": return "bg-blue-100 text-blue-800"
      case "shipped": return "bg-purple-100 text-purple-800"
      case "delivered": return "bg-green-100 text-green-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const shareWinning = (winning: Winning) => {
    const url = `${window.location.origin}/raffles/${winning.raffleId._id}`
    const title = `I won ${winning.raffleId.prize} on WinSphere!`
    const description = `Check out this amazing raffle platform where I just won ${winning.raffleId.prize}!`
    
    return { url, title, description }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-2" />
          <div className="h-4 bg-muted rounded w-96" />
        </div>
        <div className="h-96 bg-muted animate-pulse rounded-lg" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">My Winnings</h1>
        <p className="mt-1 text-muted-foreground">
          All your prize wins and delivery status
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Wins</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{winnings.length}</div>
            <p className="text-xs text-muted-foreground">Prizes won</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {winnings.filter(w => w.prizeStatus === 'delivered').length}
            </div>
            <p className="text-xs text-muted-foreground">Prizes received</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {winnings.filter(w => w.prizeStatus !== 'delivered').length}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting delivery</p>
          </CardContent>
        </Card>
      </div>

      {/* Winnings List */}
      <Card>
        <CardHeader>
          <CardTitle>Prize History</CardTitle>
          <CardDescription>Your winning tickets and prize status</CardDescription>
        </CardHeader>
        <CardContent>
          {winnings.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No winnings yet</h3>
              <p className="text-muted-foreground mb-4">
                Keep participating in raffles to win amazing prizes!
              </p>
              <Button asChild>
                <a href="/raffles">Browse Raffles</a>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {winnings.map((winning) => (
                <div
                  key={winning._id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                      <Trophy className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium">{winning.raffleId.title}</h3>
                      <p className="text-sm text-muted-foreground mb-1">
                        Prize: {winning.raffleId.prize}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Ticket: {winning.ticketNumber}</span>
                        <span>•</span>
                        <span>Won: {formatDate(winning.wonAt)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(winning.prizeStatus)}>
                      {winning.prizeStatus.charAt(0).toUpperCase() + winning.prizeStatus.slice(1)}
                    </Badge>
                    
                    <ShareButtons {...shareWinning(winning)} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}