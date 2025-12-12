import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Gift, Users, Ticket, DollarSign, TrendingUp, Activity } from "lucide-react"

// Mock stats - replace with actual API calls
const stats = {
  totalRaffles: 24,
  activeRaffles: 6,
  totalUsers: 10542,
  totalTicketsSold: 45832,
  totalRevenue: 4583200,
  winnersThisMonth: 8,
}

const recentActivity = [
  { type: "ticket", message: "Rahul S. purchased 3 tickets for iPhone 15 Pro Max", time: "2 mins ago" },
  { type: "user", message: "New user registration: priya.m@example.com", time: "5 mins ago" },
  { type: "raffle", message: "MacBook Pro M3 raffle reached 50% sold", time: "12 mins ago" },
  { type: "winner", message: "Winner selected for Apple Watch Series 9 raffle", time: "1 hour ago" },
  { type: "ticket", message: "Amit K. purchased 5 tickets for PlayStation 5 Bundle", time: "2 hours ago" },
]

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Overview of your raffle platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <Gift className="h-8 w-8 text-primary" />
              <span className="text-xs text-muted-foreground">Total</span>
            </div>
            <p className="mt-4 text-2xl font-bold">{stats.totalRaffles}</p>
            <p className="text-sm text-muted-foreground">Raffles</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <Activity className="h-8 w-8 text-accent" />
              <span className="text-xs text-primary">Active</span>
            </div>
            <p className="mt-4 text-2xl font-bold">{stats.activeRaffles}</p>
            <p className="text-sm text-muted-foreground">Live Raffles</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <Users className="h-8 w-8 text-primary" />
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-4 text-2xl font-bold">{stats.totalUsers.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Total Users</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <Ticket className="h-8 w-8 text-primary" />
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-4 text-2xl font-bold">{stats.totalTicketsSold.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Tickets Sold</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <DollarSign className="h-8 w-8 text-accent" />
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-4 text-2xl font-bold">₹{(stats.totalRevenue / 100000).toFixed(1)}L</p>
            <p className="text-sm text-muted-foreground">Revenue</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <Gift className="h-8 w-8 text-accent" />
              <span className="text-xs text-muted-foreground">Month</span>
            </div>
            <p className="mt-4 text-2xl font-bold">{stats.winnersThisMonth}</p>
            <p className="text-sm text-muted-foreground">Winners</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest actions on the platform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start gap-4 rounded-lg border border-border p-4">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${
                    activity.type === "ticket"
                      ? "bg-primary/10 text-primary"
                      : activity.type === "user"
                        ? "bg-accent/20 text-accent"
                        : activity.type === "winner"
                          ? "bg-accent/20 text-accent"
                          : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {activity.type === "ticket" && <Ticket className="h-4 w-4" />}
                  {activity.type === "user" && <Users className="h-4 w-4" />}
                  {activity.type === "winner" && <Gift className="h-4 w-4" />}
                  {activity.type === "raffle" && <TrendingUp className="h-4 w-4" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm">{activity.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
