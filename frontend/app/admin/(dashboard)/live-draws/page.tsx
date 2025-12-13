"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Square, Calendar, Users } from "lucide-react"

interface LiveDraw {
  _id: string
  raffleId: { _id: string; title: string; prize: string }
  status: string
  scheduledTime: string
  viewerCount: number
  winnerId?: { name: string }
  winnerTicket?: string
}

export default function LiveDrawsPage() {
  const [liveDraws, setLiveDraws] = useState<LiveDraw[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLiveDraws()
  }, [])

  const fetchLiveDraws = async () => {
    try {
      const res = await fetch('/api/admin/live-draws')
      if (res.ok) {
        const data = await res.json()
        setLiveDraws(data.liveDraws)
      }
    } catch (error) {
      console.error('Failed to fetch live draws:', error)
    } finally {
      setLoading(false)
    }
  }

  const startDraw = async (drawId: string) => {
    try {
      const res = await fetch(`/api/admin/live-draws/${drawId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'start' })
      })
      if (res.ok) {
        fetchLiveDraws()
      }
    } catch (error) {
      console.error('Failed to start draw:', error)
    }
  }

  const completeDraw = async (drawId: string) => {
    try {
      const res = await fetch(`/api/admin/live-draws/${drawId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'complete' })
      })
      if (res.ok) {
        fetchLiveDraws()
      }
    } catch (error) {
      console.error('Failed to complete draw:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800'
      case 'live': return 'bg-red-100 text-red-800'
      case 'completed': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return <div className="animate-pulse space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-32 bg-muted rounded-lg" />
      ))}
    </div>
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Live Draws</h1>
          <p className="text-muted-foreground">Manage live draw events</p>
        </div>
      </div>

      <div className="grid gap-4">
        {liveDraws.map((draw) => (
          <Card key={draw._id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold">{draw.raffleId.title}</h3>
                    <Badge className={getStatusColor(draw.status)}>
                      {draw.status.toUpperCase()}
                    </Badge>
                    {draw.status === 'live' && (
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                    )}
                  </div>
                  <p className="text-muted-foreground">Prize: {draw.raffleId.prize}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(draw.scheduledTime).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {draw.viewerCount} viewers
                    </div>
                  </div>
                  {draw.winnerId && (
                    <div className="text-sm text-green-600">
                      Winner: {draw.winnerId.name} (Ticket: {draw.winnerTicket})
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {draw.status === 'scheduled' && (
                    <Button onClick={() => startDraw(draw._id)} size="sm">
                      <Play className="h-4 w-4 mr-2" />
                      Start Draw
                    </Button>
                  )}
                  {draw.status === 'live' && (
                    <Button 
                      onClick={() => completeDraw(draw._id)} 
                      variant="destructive" 
                      size="sm"
                    >
                      <Square className="h-4 w-4 mr-2" />
                      Complete Draw
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {liveDraws.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <h3 className="text-lg font-semibold mb-2">No live draws scheduled</h3>
            <p className="text-muted-foreground">Live draws will appear here when raffles are scheduled</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}