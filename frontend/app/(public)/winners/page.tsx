"use client"

import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import { Trophy } from "lucide-react"
import { useState, useEffect } from "react"

interface Winner {
  _id: string
  userName: string
  userAvatar?: string
  raffleName: string
  prize: string
  prizeImage: string
  ticketNumber: string
  wonAt: string
}

export default function WinnersPage() {
  const [winners, setWinners] = useState<Winner[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWinners()
  }, [])

  const fetchWinners = async () => {
    try {
      const res = await fetch('/api/winners')
      if (res.ok) {
        const data = await res.json()
        setWinners(data.winners || [])
      }
    } catch (error) {
      console.error('Failed to fetch winners:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/20">
              <Trophy className="h-8 w-8 text-accent" />
            </div>
            <h1 className="text-3xl font-bold text-foreground lg:text-4xl">Our Winners</h1>
            <p className="mt-2 text-muted-foreground">Loading winners...</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1,2,3,4].map(i => <div key={i} className="h-80 bg-muted animate-pulse rounded-lg" />)}
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/20">
            <Trophy className="h-8 w-8 text-accent" />
          </div>
          <h1 className="text-3xl font-bold text-foreground lg:text-4xl">Our Winners</h1>
          <p className="mt-2 text-muted-foreground">Celebrating our lucky winners. You could be next!</p>
        </div>

        {winners.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {winners.map((winner) => (
              <Card key={winner._id} className="overflow-hidden">
                <div className="relative aspect-square bg-secondary">
                  <Image src={winner.prizeImage || "/placeholder.svg"} alt={winner.prize} fill className="object-cover" />
                </div>
                <CardContent className="p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="relative h-10 w-10 overflow-hidden rounded-full bg-secondary">
                      <Image
                        src={winner.userAvatar || "/placeholder-user.jpg"}
                        alt={winner.userName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-semibold">{winner.userName}</p>
                      <p className="text-sm text-muted-foreground">{formatDate(winner.wonAt)}</p>
                    </div>
                  </div>
                  <h3 className="mb-1 font-semibold text-foreground">{winner.raffleName}</h3>
                  <p className="mb-3 text-primary">{winner.prize}</p>
                  <Badge variant="secondary" className="text-xs">
                    Ticket: {winner.ticketNumber}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Trophy className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Winners Yet</h3>
            <p className="text-muted-foreground">Be the first to win! Check out our active raffles.</p>
          </div>
        )}
      </div>
    </div>
  )
}
