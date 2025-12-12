import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { formatCurrency, formatDate, formatDateTime, calculateProgress } from "@/lib/utils"
import { ArrowLeft, Edit, Ticket, Users, DollarSign } from "lucide-react"
import { PickWinnerButton } from "@/components/admin/pick-winner-button"

// Mock data - replace with actual API call
const getRaffle = (id: string) => ({
  _id: id,
  title: "iPhone 15 Pro Max Giveaway",
  description:
    "Win the latest iPhone 15 Pro Max 256GB in your choice of color. This amazing device features the A17 Pro chip, titanium design, and the most powerful camera system ever in an iPhone.",
  prize: "iPhone 15 Pro Max 256GB",
  prizeImage: "/placeholder.svg?key=59j8b",
  ticketPrice: 99,
  totalTickets: 1000,
  soldTickets: 756,
  drawDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
  status: "active",
  featured: true,
  createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  participants: 432,
  revenue: 74844,
})

export default async function RaffleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const raffle = getRaffle(id)
  const progress = calculateProgress(raffle.soldTickets, raffle.totalTickets)
  const isEnded = new Date(raffle.drawDate) < new Date()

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
          {raffle.status === "active" && isEnded && <PickWinnerButton raffleId={raffle._id} />}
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
                <p className="text-2xl font-bold">{formatCurrency(raffle.revenue)}</p>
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
                <p className="text-2xl font-bold">{raffle.participants}</p>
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
