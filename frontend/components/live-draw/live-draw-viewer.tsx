"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Users, Clock, Trophy, Play, Square } from "lucide-react"

interface LiveDrawViewerProps {
  raffleId: string
}

export function LiveDrawViewer({ raffleId }: LiveDrawViewerProps) {
  const [liveDraw, setLiveDraw] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [timeLeft, setTimeLeft] = useState(0)
  const [viewers, setViewers] = useState(0)

  useEffect(() => {
    fetchLiveDraw()
    const interval = setInterval(fetchLiveDraw, 5000)
    return () => clearInterval(interval)
  }, [raffleId])

  useEffect(() => {
    if (liveDraw?.scheduledTime) {
      const timer = setInterval(() => {
        const now = new Date().getTime()
        const scheduled = new Date(liveDraw.scheduledTime).getTime()
        const diff = scheduled - now
        setTimeLeft(Math.max(0, Math.floor(diff / 1000)))
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [liveDraw?.scheduledTime])

  const fetchLiveDraw = async () => {
    try {
      const res = await fetch(`/api/live-draw/${raffleId}`)
      if (res.ok) {
        const data = await res.json()
        setLiveDraw(data.liveDraw)
        setViewers(data.liveDraw.viewerCount || 0)
      }
    } catch (error) {
      console.error('Failed to fetch live draw:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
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
    return (
      <Card>
        <CardContent className="p-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-64" />
            <div className="h-4 bg-muted rounded w-96" />
            <div className="h-32 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!liveDraw) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <h3 className="text-lg font-semibold mb-2">No Live Draw Scheduled</h3>
          <p className="text-muted-foreground">This raffle doesn't have a live draw scheduled yet.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                {liveDraw.status === 'live' && <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />}
                Live Draw - {liveDraw.raffleId?.title}
              </CardTitle>
              <p className="text-muted-foreground">Prize: {liveDraw.raffleId?.prize}</p>
            </div>
            <Badge className={getStatusColor(liveDraw.status)}>
              {liveDraw.status.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm">{viewers} viewers</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm">
                {liveDraw.status === 'scheduled' && timeLeft > 0 
                  ? `Starts in ${formatTime(timeLeft)}`
                  : liveDraw.status === 'live'
                  ? 'LIVE NOW'
                  : 'Draw completed'
                }
              </span>
            </div>
          </div>

          {liveDraw.status === 'scheduled' && timeLeft > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Time until draw</span>
                <span>{formatTime(timeLeft)}</span>
              </div>
              <Progress value={Math.max(0, 100 - (timeLeft / 3600) * 100)} />
            </div>
          )}

          {liveDraw.status === 'live' && (
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-2 text-red-600">
                <Play className="h-6 w-6" />
                <span className="text-xl font-bold">LIVE DRAW IN PROGRESS</span>
              </div>
              <div className="animate-pulse">
                <div className="w-16 h-16 bg-primary/20 rounded-full mx-auto flex items-center justify-center">
                  <Trophy className="h-8 w-8 text-primary" />
                </div>
              </div>
            </div>
          )}

          {liveDraw.status === 'completed' && liveDraw.winnerId && (
            <div className="text-center space-y-4 p-6 bg-green-50 rounded-lg">
              <Trophy className="h-12 w-12 text-green-600 mx-auto" />
              <div>
                <h3 className="text-xl font-bold text-green-800">Winner Announced!</h3>
                <p className="text-green-700">Congratulations to {liveDraw.winnerId.name}</p>
                <p className="text-sm text-green-600">Ticket: {liveDraw.winnerTicket}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {liveDraw.status === 'live' && (
        <Card>
          <CardHeader>
            <CardTitle>Live Chat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted/20 rounded-lg p-4 text-center flex items-center justify-center">
              <p className="text-muted-foreground">Live chat will appear here during the draw</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}