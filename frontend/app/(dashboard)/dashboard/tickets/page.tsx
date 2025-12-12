import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatDate } from "@/lib/utils"
import { Ticket } from "lucide-react"

// Mock data - replace with actual API calls
const tickets = [
  {
    _id: "1",
    raffleName: "iPhone 15 Pro Max Giveaway",
    ticketNumber: "IPH5-A3X7-K9M2-001",
    purchasedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    drawDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    price: 99,
  },
  {
    _id: "2",
    raffleName: "iPhone 15 Pro Max Giveaway",
    ticketNumber: "IPH5-A3X7-K9M2-002",
    purchasedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    drawDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    price: 99,
  },
  {
    _id: "3",
    raffleName: "MacBook Pro M3 Raffle",
    ticketNumber: "MBP3-B2Y6-L8N3-042",
    purchasedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    drawDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    price: 199,
  },
  {
    _id: "4",
    raffleName: "PlayStation 5 Bundle",
    ticketNumber: "PS5B-C1Z5-M7P4-018",
    purchasedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    drawDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: "lost",
    price: 49,
  },
  {
    _id: "5",
    raffleName: "Apple Watch Series 9",
    ticketNumber: "AWS9-D4W8-N6Q5-007",
    purchasedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    drawDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: "lost",
    price: 79,
  },
]

export default function TicketsPage() {
  const activeTickets = tickets.filter((t) => t.status === "active")
  const pastTickets = tickets.filter((t) => t.status !== "active")

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">My Tickets</h1>
        <p className="mt-1 text-muted-foreground">View and manage all your raffle tickets</p>
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Active ({activeTickets.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({pastTickets.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-6">
          {activeTickets.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeTickets.map((ticket) => (
                <Card key={ticket._id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <Ticket className="h-5 w-5 text-primary" />
                      </div>
                      <Badge className="bg-primary/10 text-primary hover:bg-primary/20">Active</Badge>
                    </div>
                    <CardTitle className="mt-3 text-lg">{ticket.raffleName}</CardTitle>
                    <CardDescription>Draw: {formatDate(ticket.drawDate)}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 rounded-lg bg-secondary p-3">
                      <p className="text-xs text-muted-foreground">Ticket Number</p>
                      <p className="font-mono text-sm font-medium">{ticket.ticketNumber}</p>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">Purchased: {formatDate(ticket.purchasedAt)}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Ticket className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 font-semibold">No active tickets</h3>
                <p className="mt-1 text-sm text-muted-foreground">Browse raffles to purchase tickets</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="past" className="mt-6">
          {pastTickets.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pastTickets.map((ticket) => (
                <Card key={ticket._id} className="opacity-75">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                        <Ticket className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <Badge variant="secondary">{ticket.status === "won" ? "Won" : "Not Won"}</Badge>
                    </div>
                    <CardTitle className="mt-3 text-lg">{ticket.raffleName}</CardTitle>
                    <CardDescription>Drew: {formatDate(ticket.drawDate)}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 rounded-lg bg-secondary p-3">
                      <p className="text-xs text-muted-foreground">Ticket Number</p>
                      <p className="font-mono text-sm font-medium">{ticket.ticketNumber}</p>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">Purchased: {formatDate(ticket.purchasedAt)}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Ticket className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 font-semibold">No past tickets</h3>
                <p className="mt-1 text-sm text-muted-foreground">Your completed raffle entries will appear here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
