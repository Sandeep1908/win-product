import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, TrendingUp, Users, Ticket, DollarSign } from "lucide-react"

// Mock data - replace with actual API calls
const monthlyStats = {
  revenue: 458320,
  tickets: 4583,
  users: 1254,
  raffles: 12,
}

const topRaffles = [
  { name: "iPhone 15 Pro Max Giveaway", tickets: 756, revenue: 74844 },
  { name: "PlayStation 5 Bundle", tickets: 1543, revenue: 75607 },
  { name: "MacBook Pro M3 Raffle", tickets: 312, revenue: 62088 },
]

export default function AdminReportsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reports</h1>
          <p className="mt-1 text-muted-foreground">Analytics and reporting dashboard</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Monthly Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <DollarSign className="h-8 w-8 text-primary" />
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-4 text-2xl font-bold">₹{(monthlyStats.revenue / 1000).toFixed(1)}K</p>
            <p className="text-sm text-muted-foreground">This Month's Revenue</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <Ticket className="h-8 w-8 text-primary" />
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-4 text-2xl font-bold">{monthlyStats.tickets.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Tickets Sold</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <Users className="h-8 w-8 text-primary" />
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-4 text-2xl font-bold">{monthlyStats.users.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">New Users</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <TrendingUp className="h-8 w-8 text-accent" />
              <span className="text-xs text-primary">+{monthlyStats.raffles}</span>
            </div>
            <p className="mt-4 text-2xl font-bold">{monthlyStats.raffles}</p>
            <p className="text-sm text-muted-foreground">Raffles Completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Raffles */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Raffles</CardTitle>
          <CardDescription>Best performing raffles this month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topRaffles.map((raffle, index) => (
              <div key={index} className="flex items-center justify-between rounded-lg border border-border p-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{raffle.name}</p>
                    <p className="text-sm text-muted-foreground">{raffle.tickets} tickets sold</p>
                  </div>
                </div>
                <p className="text-lg font-bold text-primary">₹{raffle.revenue.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
