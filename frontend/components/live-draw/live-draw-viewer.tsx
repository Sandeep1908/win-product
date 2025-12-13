"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Users, Clock, Trophy, Play, Square, Send, MessageCircle, Zap, Gift, Eye } from "lucide-react"

interface LiveDrawViewerProps {
  raffleId: string
}

export function LiveDrawViewer({ raffleId }: LiveDrawViewerProps) {
  const [liveDraw, setLiveDraw] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [timeLeft, setTimeLeft] = useState(0)
  const [viewers, setViewers] = useState(0)
  const [chatMessages, setChatMessages] = useState<Array<{id: string, user: string, message: string, timestamp: Date}>>([])
  const [newMessage, setNewMessage] = useState('')
  const [connected, setConnected] = useState(false)
  const eventSourceRef = useRef<EventSource | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchLiveDraw()
    connectToEventStream()
    
    // Handle page visibility changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page is hidden, close connection
        if (eventSourceRef.current) {
          eventSourceRef.current.close()
        }
      } else {
        // Page is visible, reconnect if needed
        if (!eventSourceRef.current || eventSourceRef.current.readyState === EventSource.CLOSED) {
          connectToEventStream()
        }
      }
    }
    
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
    }
  }, [raffleId])

  const connectToEventStream = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
    }

    const eventSource = new EventSource(`/api/live-draw/${raffleId}/events`)
    eventSourceRef.current = eventSource

    eventSource.onopen = () => {
      setConnected(true)
    }

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        
        if (data.type === 'update' && data.liveDraw) {
          setLiveDraw(prev => ({ ...prev, ...data.liveDraw }))
          setViewers(data.liveDraw.viewerCount || 0)
        }
        
        if (data.type === 'chat' && data.message) {
          setChatMessages(prev => [...prev, {
            id: data.message.id,
            user: data.message.user,
            message: data.message.text,
            timestamp: new Date(data.message.timestamp)
          }])
        }
      } catch (error) {
        console.error('Failed to parse SSE data:', error)
      }
    }

    eventSource.onerror = () => {
      setConnected(false)
      setTimeout(connectToEventStream, 3000)
    }
  }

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

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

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

  const sendChatMessage = async () => {
    if (!newMessage.trim() || !liveDraw?.chatEnabled) return
    
    try {
      const res = await fetch(`/api/live-draw/${raffleId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: newMessage })
      })
      
      if (res.ok) {
        setNewMessage('')
      }
    } catch (error) {
      console.error('Failed to send message:', error)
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
      case 'scheduled': return 'bg-primary/10 text-primary border-primary/20'
      case 'live': return 'bg-destructive/10 text-destructive border-destructive/20 animate-pulse'
      case 'completed': return 'bg-primary/10 text-primary border-primary/20'
      case 'cancelled': return 'bg-muted text-muted-foreground border-border'
      default: return 'bg-muted text-muted-foreground border-border'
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
        {/* Hero Section */}
        <div className="text-center space-y-6">
          <div className="flex items-center justify-center gap-4">
            {liveDraw.status === 'live' && (
              <div className="relative">
                <div className="w-4 h-4 bg-destructive rounded-full animate-ping absolute" />
                <div className="w-4 h-4 bg-destructive rounded-full" />
              </div>
            )}
            <h1 className="text-4xl md:text-6xl font-bold text-foreground">
              {liveDraw.status === 'live' ? '🔴 LIVE DRAW' : '🎯 Draw Event'}
            </h1>
          </div>
          <div className="space-y-3">
            <p className="text-xl md:text-2xl font-semibold text-muted-foreground">{liveDraw.raffleId?.title}</p>
            <Badge className={`${getStatusColor(liveDraw.status)} text-lg px-4 py-2 font-semibold`}>
              {liveDraw.status.toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-all duration-300 border-border">
            <CardContent className="p-6 text-center">
              <div className="mb-4">
                <Eye className="h-8 w-8 text-primary mx-auto" />
              </div>
              <div className="text-3xl font-bold text-foreground mb-2">{viewers}</div>
              <div className="text-muted-foreground font-medium">👥 Live Viewers</div>
            </CardContent>
          </Card>
          
          <Card className="hover:shadow-lg transition-all duration-300 border-border">
            <CardContent className="p-6 text-center">
              <div className="mb-4">
                <Gift className="h-8 w-8 text-primary mx-auto" />
              </div>
              <div className="text-xl font-bold text-foreground mb-2 truncate">{liveDraw.raffleId?.prize}</div>
              <div className="text-muted-foreground font-medium">🏆 Prize</div>
            </CardContent>
          </Card>
          
          <Card className="hover:shadow-lg transition-all duration-300 border-border">
            <CardContent className="p-6 text-center">
              <div className="mb-4">
                <div className={`w-4 h-4 rounded-full mx-auto ${connected ? 'bg-primary animate-pulse' : 'bg-destructive'}`} />
              </div>
              <div className="text-lg font-bold text-foreground mb-2">
                {connected ? 'Connected' : 'Reconnecting'}
              </div>
              <div className="text-muted-foreground font-medium">Status</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Draw Area */}
        <Card className="border-border shadow-lg">
          <CardContent className="p-8">
            {liveDraw.status === 'scheduled' && timeLeft > 0 && (
              <div className="text-center space-y-6">
                <div className="mb-6">
                  <Clock className="h-16 w-16 text-primary mx-auto animate-spin" style={{animationDuration: '8s'}} />
                </div>
                <div className="space-y-4">
                  <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                    ⏰ Draw Starting Soon
                  </h2>
                  <div className="bg-card border border-border rounded-lg p-6">
                    <div className="text-4xl md:text-6xl font-mono font-bold text-primary mb-4">
                      {formatTime(timeLeft)}
                    </div>
                  </div>
                </div>
                <div className="max-w-md mx-auto space-y-3">
                  <div className="flex justify-between text-foreground font-medium">
                    <span>Time Remaining</span>
                    <span className="font-mono">{formatTime(timeLeft)}</span>
                  </div>
                  <Progress 
                    value={Math.max(0, 100 - (timeLeft / 3600) * 100)} 
                    className="h-3"
                  />
                </div>
              </div>
            )}

            {liveDraw.status === 'live' && (
              <div className="text-center space-y-8">
                <div className="relative">
                  <div className="bg-primary/10 rounded-full p-8 mx-auto w-fit">
                    <Zap className="h-16 w-16 text-primary mx-auto animate-bounce" />
                  </div>
                </div>
                <div className="space-y-4">
                  <h2 className="text-4xl md:text-5xl font-bold text-foreground animate-pulse">
                    ⚡ DRAW IN PROGRESS
                  </h2>
                  <p className="text-xl text-muted-foreground font-medium">🎯 Winner being selected...</p>
                </div>
                <div className="flex justify-center space-x-2">
                  {[...Array(3)].map((_, i) => (
                    <div 
                      key={i}
                      className="w-3 h-3 bg-primary rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.2}s` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {liveDraw.status === 'completed' && liveDraw.winnerId && (
              <div className="text-center space-y-6">
                <div className="bg-primary/10 rounded-full p-8 mx-auto w-fit">
                  <Trophy className="h-16 w-16 text-primary mx-auto" />
                </div>
                <div className="space-y-4">
                  <h2 className="text-4xl md:text-5xl font-bold text-foreground">
                    🎉 Winner Announced! 🎉
                  </h2>
                  <Card className="max-w-md mx-auto border-primary/20 bg-primary/5">
                    <CardContent className="p-6">
                      <p className="text-2xl md:text-3xl font-bold text-primary mb-3">
                        🏆 {liveDraw.winnerId.name}
                      </p>
                      <p className="text-foreground font-medium">
                        🎫 Ticket: <span className="font-mono bg-muted px-2 py-1 rounded">{liveDraw.winnerTicket}</span>
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Live Chat */}
        {liveDraw.status === 'live' && liveDraw.chatEnabled && (
          <Card className="border-border shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-foreground">
                <MessageCircle className="h-6 w-6 text-primary" />
                💬 Live Chat
                <Badge variant="secondary" className="text-sm">
                  {chatMessages.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-64 border border-border rounded-lg overflow-y-auto p-4 space-y-3 bg-muted/20">
                {chatMessages.length > 0 ? (
                  chatMessages.map((msg, index) => (
                    <div 
                      key={msg.id} 
                      className="bg-card border border-border rounded-lg p-3 animate-fade-in hover:shadow-sm transition-shadow"
                      style={{animationDelay: `${index * 0.1}s`}}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 bg-primary rounded-full" />
                        <span className="font-semibold text-primary">{msg.user}</span>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          {msg.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-foreground">{msg.message}</p>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full space-y-3">
                    <div className="text-4xl">💬</div>
                    <p className="text-muted-foreground text-center">No messages yet. Be the first to chat!</p>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              
              <div className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                  maxLength={200}
                  className="flex-1"
                />
                <Button 
                  onClick={sendChatMessage} 
                  disabled={!newMessage.trim()}
                  className="button-press"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
    </div>
  )
}