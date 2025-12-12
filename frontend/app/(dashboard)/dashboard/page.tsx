import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getSession } from "@/lib/auth"
import { Ticket, Trophy, TrendingUp, ArrowRight, Crown, Zap } from "lucide-react"

// Mock data - replace with actual API calls
const dashboardStats = {
  totalTickets: 15,
  activeRaffles: 4,
  totalWinnings: 0,
  isPremium: false,
}

const recentTickets = [
  {
    _id: "1",
    raffleName: "iPhone 15 Pro Max Giveaway",
    ticketNumber: "IPH5-A3X7-K9M2-001",
    purchasedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    entryMethod: "quiz",
  },
  {
    _id: "2",
    raffleName: "MacBook Pro M3 Raffle",
    ticketNumber: "MBP3-B2Y6-L8N3-042",
    purchasedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    entryMethod: "quiz",
  },
  {
    _id: "3",
    raffleName: "PlayStation 5 Bundle",
    ticketNumber: "PS5B-C1Z5-M7P4-018",
    purchasedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: "drawn",
    entryMethod: "quiz",
  },
]

export default async function DashboardPage() {
  const session = await getSession()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {session?.name?.split(" ")[0]}!</h1>
        <p className="mt-1 text-muted-foreground">Here's an overview of your contest activity</p>
      </div>

      {!dashboardStats.isPremium && (
        <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0">
          <CardContent className="flex flex-col md:flex-row items-center justify-between gap-4 p-6">
            <div className="flex items-center gap-4">
              <Crown className="w-12 h-12" />
              <div>
                <h3 className="text-xl font-bold">Upgrade to Premium</h3>
                <p className="text-primary-foreground/80">
                  Get extra entries, skip quizzes, and access exclusive contests
                </p>
              </div>
            </div>
            <Button variant="secondary" size="lg" asChild>
              <Link href="/premium">View Plans</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Ticket className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{dashboardStats.totalTickets}</p>
              <p className="text-sm text-muted-foreground">Total Entries</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20">
              <TrendingUp className="h-6 w-6 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">{dashboardStats.activeRaffles}</p>
              <p className="text-sm text-muted-foreground">Active Contests</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Trophy className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{dashboardStats.totalWinnings}</p>
              <p className="text-sm text-muted-foreground">Prizes Won</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Tickets */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Entries</CardTitle>
            <CardDescription>Your latest contest entries</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/tickets">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentTickets.map((ticket) => (
              <div key={ticket._id} className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="font-medium">{ticket.raffleName}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-sm text-muted-foreground">Ticket: {ticket.ticketNumber}</p>
                    {ticket.entryMethod === "quiz" && (
                      <Badge variant="secondary" className="text-xs">
                        <Zap className="w-3 h-3 mr-1" />
                        Free Entry
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                      ticket.status === "active"
                        ? "bg-primary/10 text-primary"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {ticket.status === "active" ? "Active" : "Drawn"}
                  </span>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(ticket.purchasedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      <Card className="bg-primary text-primary-foreground">
        <CardContent className="flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
          <div>
            <h3 className="text-xl font-bold">Ready to win more?</h3>
            <p className="text-primary-foreground/80">Browse our active contests and try your luck!</p>
          </div>
          <Button variant="secondary" asChild>
            <Link href="/raffles">Browse Contests</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
