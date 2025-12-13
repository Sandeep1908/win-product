import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { formatCurrency, formatDate, formatDateTime, calculateProgress } from "@/lib/utils"
import { ArrowLeft, Edit, Ticket, Users, DollarSign } from "lucide-react"
import { DrawWinnerButton } from "@/components/admin/draw-winner-button"

async function getRaffle(id: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/admin/raffles/${id}`, {
    cache: 'no-store'
  })
  if (!res.ok) throw new Error('Failed to fetch raffle')
  const data = await res.json()
  return data.raffle
}

export default async function RaffleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const raffle = await getRaffle(id)
  const progress = calculateProgress(raffle.soldTickets, raffle.totalTickets)
  const participants = raffle.tickets ? new Set(raffle.tickets.map((t: any) => t.userId._id)).size : 0
  const revenue = (raffle.soldTickets || 0) * (raffle.ticketPrice || 0)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin/raffles"
            className="mb-4 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Raffles
          </Link>
          <h1 className="text-3xl font-bold">{raffle.title}</h1>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={raffle.status === "active" ? "default" : "secondary"}>{raffle.status}</Badge>
            {raffle.featured && <Badge variant="outline">Featured</Badge>}
          </div>
        </div>
        <div className="flex gap-2">
          {raffle.status === "active" && <DrawWinnerButton raffleId={raffle._id} raffleName={raffle.title} />}
          <Button variant="outline" asChild>
            <Link href={`/admin/raffles/${id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Raffle Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="relative aspect-video overflow-hidden rounded-lg bg-secondary">
                <Image src={raffle.prizeImage || "/placeholder.svg"} alt={raffle.prize} fill className="object-cover" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">{raffle.prize}</h3>
                <p className="mt-2 text-muted-foreground">{raffle.description}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Ticket Price</p>
                  <p className="text-lg font-semibold">{formatCurrency(raffle.ticketPrice)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Draw Date</p>
                  <p className="text-lg font-semibold">{formatDateTime(raffle.drawDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p className="text-lg font-semibold">{formatDate(raffle.createdAt)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="text-lg font-semibold capitalize">{raffle.status}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ticket Sales</CardTitle>
              <CardDescription>{progress}% sold</CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={progress} className="h-3" />
              <div className="mt-4 flex items-center justify-between text-sm">
                <span>{raffle.soldTickets} sold</span>
                <span className="text-muted-foreground">{raffle.totalTickets - raffle.soldTickets} remaining</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatCurrency(revenue)}</p>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20">
                <Users className="h-6 w-6 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{participants}</p>
                <p className="text-sm text-muted-foreground">Participants</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Ticket className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{raffle.soldTickets}</p>
                <p className="text-sm text-muted-foreground">Tickets Sold</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
