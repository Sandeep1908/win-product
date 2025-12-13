"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Package, Truck, CheckCircle } from "lucide-react"
import { formatDate } from "@/lib/utils"
import confetti from "canvas-confetti"

interface Winning {
  _id: string
  raffleTitle: string
  prize: string
  wonDate: string
  prizeStatus: "pending" | "contacted" | "shipped" | "delivered"
  ticketNumber: string
}

export default function WinningsPage() {
  const [winnings, setWinnings] = useState<Winning[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWinnings()
  }, [])

  useEffect(() => {
    if (winnings.length > 0) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FFA500', '#FF6347']
      })
    }
  }, [winnings.length])

  const fetchWinnings = async () => {
    try {
      const res = await fetch("/api/user/winnings")
      if (res.ok) {
        const data = await res.json()
        setWinnings(data.winnings || [])
      }
    } catch (error) {
      console.error("Failed to fetch winnings:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case "contacted":
        return <Badge className="bg-blue-100 text-blue-800">Contacted</Badge>
      case "shipped":
        return <Badge className="bg-purple-100 text-purple-800">Shipped</Badge>
      case "delivered":
        return <Badge className="bg-green-100 text-green-800">Delivered</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Package className="h-5 w-5 text-yellow-600" />
      case "contacted":
        return <Package className="h-5 w-5 text-blue-600" />
      case "shipped":
        return <Truck className="h-5 w-5 text-purple-600" />
      case "delivered":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      default:
        return <Package className="h-5 w-5" />
    }
  }

  if (loading) {
    return <div className="animate-pulse space-y-4">
      {[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-muted rounded-lg" />)}
    </div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Winnings</h1>
        <p className="text-muted-foreground">Track your prizes and delivery status</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-600" />
            Total Prizes Won: {winnings.length}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {winnings.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No winnings yet</h3>
              <p className="text-muted-foreground">Keep entering raffles for a chance to win!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {winnings.map((winning) => (
                <div
                  key={winning._id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    {getStatusIcon(winning.prizeStatus)}
                    <div>
                      <h3 className="font-semibold">{winning.raffleTitle}</h3>
                      <p className="text-sm text-muted-foreground">Prize: {winning.prize}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">
                          Ticket: {winning.ticketNumber}
                        </span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">
                          Won: {winning.wonDate ? formatDate(winning.wonDate) : 'Recently'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(winning.prizeStatus)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-2">Prize Delivery Process</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span><strong>Pending:</strong> We'll contact you within 24 hours</span>
            </div>
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span><strong>Contacted:</strong> Confirming delivery details</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              <span><strong>Shipped:</strong> Prize is on the way</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span><strong>Delivered:</strong> Enjoy your prize!</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
