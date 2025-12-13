"use client"

import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { CountdownTimer } from "@/components/raffles/countdown-timer"
import { formatCurrency, calculateProgress } from "@/lib/utils"
import { Clock, Ticket } from "lucide-react"

interface RaffleCardProps {
  raffle: {
    _id: string
    title: string
    prize: string
    prizeImage: string
    ticketPrice: number
    totalTickets: number
    soldTickets: number
    drawDate: string
    status: string
    featured?: boolean
  }
}

export function RaffleCard({ raffle }: RaffleCardProps) {
  const progress = calculateProgress(raffle.soldTickets, raffle.totalTickets)
  const isEnded = new Date(raffle.drawDate) < new Date()

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-105 animate-fade-in">
      <div className="relative aspect-square overflow-hidden">
        <Image
          src={raffle.prizeImage || "/placeholder.svg?height=400&width=400&query=luxury prize item"}
          alt={raffle.prize}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {raffle.featured && <Badge className="absolute left-3 top-3 bg-accent text-accent-foreground">Featured</Badge>}
        {isEnded && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80">
            <Badge variant="secondary" className="text-lg">
              Draw Completed
            </Badge>
          </div>
        )}
      </div>
      <CardContent className="p-5">
        <h3 className="mb-2 line-clamp-1 text-lg font-semibold">{raffle.title}</h3>
        <p className="mb-4 text-xl font-bold text-primary">{raffle.prize}</p>

        <div className="mb-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Tickets Sold</span>
            <span className="font-medium">
              {raffle.soldTickets} / {raffle.totalTickets}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="mb-4 flex items-center gap-2 text-sm">
          {isEnded ? (
            <span className="text-muted-foreground">Draw completed</span>
          ) : (
            <CountdownTimer drawDate={raffle.drawDate} compact />
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Ticket className="h-4 w-4 text-primary" />
            <span className="font-bold text-primary">{formatCurrency(raffle.ticketPrice)}</span>
            <span className="text-sm text-muted-foreground">/ ticket</span>
          </div>
          <Button asChild size="sm" disabled={isEnded} className="transition-all active:scale-95">
            <Link href={`/raffles/${raffle._id}`}>{isEnded ? "View Results" : "Enter Now"}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
