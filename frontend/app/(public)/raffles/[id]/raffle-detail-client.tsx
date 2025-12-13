"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CountdownTimer } from "@/components/raffles/countdown-timer"
import { BuyTicketModal } from "@/components/raffles/buy-ticket-modal"
import { SocialShare } from "@/components/raffles/social-share"
import { formatCurrency, calculateProgress, formatDate } from "@/lib/utils"
import { ArrowLeft, Calendar, Ticket, Users, Shield } from "lucide-react"

interface RaffleDetailClientProps {
  raffle: {
    _id: string
    title: string
    description: string
    prize: string
    prizeImage: string
    ticketPrice: number
    totalTickets: number
    soldTickets: number
    drawDate: string
    status: string
    featured?: boolean
    requiresQuiz: boolean
  }
  user?: {
    name: string
    email: string
  } | null
}

export function RaffleDetailClient({ raffle, user }: RaffleDetailClientProps) {
  const [buyModalOpen, setBuyModalOpen] = useState(false)
  const progress = calculateProgress(raffle.soldTickets, raffle.totalTickets)
  const isEnded = new Date(raffle.drawDate) < new Date()
  const ticketsRemaining = raffle.totalTickets - raffle.soldTickets

  console.log('--------rafflee',raffle)
  return (
    <div className="py-8 lg:py-12">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <Link
          href="/raffles"
          className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Raffles
        </Link>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Prize Image */}
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-secondary">
            <Image
              src={raffle.prizeImage || "/placeholder.svg"}
              alt={raffle.prize}
              fill
              className="object-cover"
              priority
            />
            {raffle.featured && (
              <Badge className="absolute left-4 top-4 bg-accent text-accent-foreground">Featured</Badge>
            )}
          </div>

          {/* Raffle Details */}
          <div className="flex flex-col">
            <div>
              <h1 className="text-3xl font-bold text-foreground lg:text-4xl">{raffle.title}</h1>
              <p className="mt-2 text-2xl font-bold text-primary">{raffle.prize}</p>
            </div>

            <p className="mt-6 text-muted-foreground">{raffle.description}</p>

            {/* Stats */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="flex items-center gap-3 p-4">
                  <Ticket className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Ticket Price</p>
                    <p className="font-bold">{formatCurrency(raffle.ticketPrice)}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-3 p-4">
                  <Users className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Remaining</p>
                    <p className="font-bold">{ticketsRemaining} tickets</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Progress */}
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Tickets Sold</span>
                <span className="font-medium">
                  {raffle.soldTickets} / {raffle.totalTickets}
                </span>
              </div>
              <Progress value={progress} className="h-3" />
              <p className="text-sm text-muted-foreground">{progress}% sold</p>
            </div>

            {/* Countdown */}
            <Card className="mt-6">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Draw Date: {formatDate(raffle.drawDate)}
                </div>
                <div className="mt-4">
                  <p className="mb-2 text-sm font-medium">Time Remaining</p>
                  <CountdownTimer endDate={raffle.drawDate} showLabels />
                </div>
              </CardContent>
            </Card>

            {/* Buy Button */}
            <div className="mt-8">
              {isEnded ? (
                <Button size="lg" className="w-full" disabled>
                  Draw Completed
                </Button>
              ) : (
                <Button size="lg" className="w-full" onClick={() => setBuyModalOpen(true)}>
                  Buy Tickets - {formatCurrency(raffle.ticketPrice)} each
                </Button>
              )}

              {!user && !isEnded && (
                <p className="mt-2 text-center text-sm text-muted-foreground">
                  <Link href="/login" className="text-primary hover:underline">
                    Login
                  </Link>{" "}
                  or{" "}
                  <Link href="/register" className="text-primary hover:underline">
                    Register
                  </Link>{" "}
                  to purchase tickets
                </p>
              )}
            </div>

            {/* Social Share */}
            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-4 w-4 text-primary" />
                Secure payment via Razorpay. Verified random winner selection.
              </div>
              <SocialShare 
                raffleId={raffle._id} 
                title={raffle.title} 
                prize={raffle.prize} 
              />
            </div>
          </div>
        </div>
      </div>

      <BuyTicketModal open={buyModalOpen} onOpenChange={setBuyModalOpen} raffle={raffle} />
    </div>
  )
}
