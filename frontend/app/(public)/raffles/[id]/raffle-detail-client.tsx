"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Breadcrumb } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CountdownTimer } from "@/components/raffles/countdown-timer"
import { BuyTicketModal } from "@/components/raffles/buy-ticket-modal"
import { SocialShare } from "@/components/raffles/social-share"
import { formatCurrency, calculateProgress, formatDate } from "@/lib/utils"
import { ArrowLeft, Calendar, Ticket, Users, Shield, Play } from "lucide-react"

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
    premiumOnly?: boolean
  }
  user?: {
    name: string
    email: string
    isPremium?: boolean
    premiumTier?: string
  } | null
  kycStatus?: string
  discount?: number
}

export function RaffleDetailClient({ raffle, user, kycStatus, discount }: RaffleDetailClientProps) {
  const [buyModalOpen, setBuyModalOpen] = useState(false)
  const progress = calculateProgress(raffle.soldTickets, raffle.totalTickets)
  const isEnded = new Date(raffle.drawDate) < new Date()
  const isCompleted = raffle.status === 'completed'
  const isCancelled = raffle.status === 'cancelled'
  const isActive = raffle.status === 'active' && !isEnded
  const ticketsRemaining = raffle.totalTickets - raffle.soldTickets
  const isPremium = user?.isPremium
  const discountedPrice = discount ? raffle.ticketPrice * (1 - discount / 100) : raffle.ticketPrice

  console.log('--------rafflee',raffle)
  return (
    <div className="py-8 lg:py-12">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <Breadcrumb items={[
          { label: 'Home', href: '/' },
          { label: 'Raffles', href: '/raffles' },
          { label: raffle.title }
        ]} />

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
            <div className="absolute left-4 top-4 flex gap-2">
              {raffle.featured && (
                <Badge className="bg-accent text-accent-foreground">Featured</Badge>
              )}
              {isCompleted && (
                <Badge className="bg-green-600 text-white">Draw Completed</Badge>
              )}
              {isCancelled && (
                <Badge className="bg-red-600 text-white">Cancelled</Badge>
              )}
              {!isActive && !isCompleted && !isCancelled && isEnded && (
                <Badge className="bg-orange-600 text-white">Expired</Badge>
              )}
            </div>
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
                    {discount ? (
                      <div>
                        <p className="font-bold text-green-600">{formatCurrency(discountedPrice)}</p>
                        <p className="text-xs text-muted-foreground line-through">{formatCurrency(raffle.ticketPrice)}</p>
                        <Badge className="mt-1 bg-green-100 text-green-800 text-xs">-{discount}% Premium</Badge>
                      </div>
                    ) : (
                      <p className="font-bold">{formatCurrency(raffle.ticketPrice)}</p>
                    )}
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
                  {isCompleted ? (
                    <div className="text-center py-2">
                      <p className="text-sm font-medium text-green-600">✓ Draw Completed</p>
                    </div>
                  ) : isCancelled ? (
                    <div className="text-center py-2">
                      <p className="text-sm font-medium text-red-600">✗ Raffle Cancelled</p>
                    </div>
                  ) : isEnded ? (
                    <div className="text-center py-2">
                      <p className="text-sm font-medium text-orange-600">⏱ Draw Date Passed</p>
                    </div>
                  ) : (
                    <>
                      <p className="mb-2 text-sm font-medium">Time Remaining</p>
                      <CountdownTimer drawDate={raffle.drawDate} />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Buy Button */}
            <div className="mt-8">
              {isCompleted ? (
                <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-center">
                  <p className="font-semibold text-green-900">🎉 Draw Completed</p>
                  <p className="text-sm text-green-700 mt-1">Winner has been selected</p>
                </div>
              ) : isCancelled ? (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-center">
                  <p className="font-semibold text-red-900">Raffle Cancelled</p>
                  <p className="text-sm text-red-700 mt-1">This raffle has been cancelled</p>
                </div>
              ) : isEnded ? (
                <div className="rounded-lg bg-orange-50 border border-orange-200 p-4 text-center">
                  <p className="font-semibold text-orange-900">Raffle Expired</p>
                  <p className="text-sm text-orange-700 mt-1">This raffle is no longer available</p>
                </div>
              ) : !user ? (
                <>
                  <Button size="lg" className="w-full" disabled>
                    Buy Tickets - {formatCurrency(raffle.ticketPrice)} each
                  </Button>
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
                </>
              ) : kycStatus !== 'verified' ? (
                <>
                  <div className="rounded-lg bg-orange-50 border border-orange-200 p-4 text-center">
                    <p className="font-semibold text-orange-900">KYC Verification Required</p>
                    <p className="text-sm text-orange-700 mt-1">Complete your KYC to participate in raffles</p>
                  </div>
                  <Button size="lg" className="w-full mt-3" asChild>
                    <Link href="/dashboard/kyc">Complete KYC</Link>
                  </Button>
                </>
              ) : raffle.premiumOnly && !isPremium ? (
                <>
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 text-center">
                    <p className="font-semibold text-amber-900">👑 Premium Only Raffle</p>
                    <p className="text-sm text-amber-700 mt-1">Upgrade to premium to access this exclusive raffle</p>
                  </div>
                  <Button size="lg" className="w-full mt-3" asChild>
                    <Link href="/premium">Upgrade to Premium</Link>
                  </Button>
                </>
              ) : (
                <Button size="lg" className="w-full" onClick={() => setBuyModalOpen(true)}>
                  Buy Tickets - {formatCurrency(discount ? discountedPrice : raffle.ticketPrice)} each
                  {discount && <Badge className="ml-2 bg-green-100 text-green-800">-{discount}%</Badge>}
                </Button>
              )}
            </div>

            {/* Live Draw Link */}
            {isActive && (
              <div className="mt-4">
                <Button variant="outline" className="w-full" asChild>
                  <Link href={`/live-draw/${raffle._id}`}>
                    <Play className="h-4 w-4 mr-2" />
                    Watch Live Draw
                  </Link>
                </Button>
              </div>
            )}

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
