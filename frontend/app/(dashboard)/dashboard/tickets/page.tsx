"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatDate, formatCurrency } from "@/lib/utils"
import { Ticket, Trophy, Search, Calendar, Filter } from "lucide-react"
import Link from "next/link"

interface TicketData {
  _id: string
  ticketNumber: string
  raffleId: {
    _id: string
    title: string
    prize: string
    drawDate: string
    status: string
    ticketPrice: number
  }
  status: "active" | "won" | "lost"
  entryMethod: "quiz" | "alternative"
  purchasedAt: string
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<TicketData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "won" | "lost">("all")
  const [dateRange, setDateRange] = useState<"all" | "week" | "month">("all")

  useEffect(() => {
    fetchTickets()
  }, [])

  const fetchTickets = async () => {
    try {
      const response = await fetch("/api/tickets/my-tickets")
      if (response.ok) {
        const data = await response.json()
        setTickets(data.tickets || [])
      }
    } catch (error) {
      console.error("Failed to fetch tickets:", error)
    } finally {
      setLoading(false)
    }
  }

  // Group tickets by raffle
  const groupedTickets = tickets.reduce((acc, ticket) => {
    const raffleId = ticket.raffleId._id
    if (!acc[raffleId]) {
      acc[raffleId] = {
        raffle: ticket.raffleId,
        tickets: [],
        count: 0,
        entryMethod: ticket.entryMethod,
        purchasedAt: ticket.purchasedAt,
        ticketStatus: ticket.status,
        raffleStatus: ticket.raffleId.status
      }
    }
    acc[raffleId].tickets.push(ticket)
    acc[raffleId].count++
    return acc
  }, {} as Record<string, any>)

  const groupedArray = Object.values(groupedTickets)

  const filteredTickets = groupedArray.filter(group => {
    const matchesSearch = group.raffle.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === "all" || group.ticketStatus === filterStatus
    return matchesSearch && matchesFilter
  })

  const activeTickets = tickets.filter(t => t.status === "active")
  const wonTickets = tickets.filter(t => t.status === "won")
  const totalSpent = tickets.reduce((sum, ticket) => {
    return sum + (ticket.entryMethod === "alternative" ? ticket.raffleId.ticketPrice : 0)
  }, 0)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-blue-100 text-blue-800"
      case "won": return "bg-green-100 text-green-800"
      case "lost": return "bg-gray-100 text-gray-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getEntryMethodBadge = (method: string) => {
    return method === "quiz" ? (
      <Badge variant="secondary" className="bg-green-100 text-green-800">
        Free Entry
      </Badge>
    ) : (
      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
        Paid Entry
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-2" />
          <div className="h-4 bg-muted rounded w-96" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
        <div className="h-96 bg-muted animate-pulse rounded-lg" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">My Tickets</h1>
        <p className="mt-1 text-muted-foreground">
          Track all your raffle entries and winnings
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tickets.length}</div>
            <p className="text-xs text-muted-foreground">
              {activeTickets.length} active entries
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Winnings</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{wonTickets.length}</div>
            <p className="text-xs text-muted-foreground">
              Prizes won so far
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalSpent)}</div>
            <p className="text-xs text-muted-foreground">
              On paid entries
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search tickets or raffles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button
            variant={filterStatus === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("all")}
            className="whitespace-nowrap"
          >
            All
          </Button>
          <Button
            variant={filterStatus === "active" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("active")}
            className="whitespace-nowrap"
          >
            Active
          </Button>
          <Button
            variant={filterStatus === "won" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("won")}
            className="whitespace-nowrap"
          >
            Won
          </Button>
          <Button
            variant={filterStatus === "lost" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("lost")}
            className="whitespace-nowrap"
          >
            Lost
          </Button>
        </div>
      </div>

      {/* Tickets List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Tickets ({filteredTickets.length})</CardTitle>
          <CardDescription>
            All your raffle entries with current status
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredTickets.length === 0 ? (
            <div className="text-center py-12">
              <Ticket className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No tickets found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || filterStatus !== "all" 
                  ? "Try adjusting your search or filter criteria"
                  : "Start entering raffles to see your tickets here"
                }
              </p>
              {!searchTerm && filterStatus === "all" && (
                <Button asChild>
                  <Link href="/raffles">Browse Raffles</Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTickets.map((group) => {
                const isCompleted = group.raffleStatus === "completed"
                const statusText = group.ticketStatus === "won" ? "Won" : group.ticketStatus === "lost" ? "Lost" : "Completed"
                return (
                  <div
                    key={group.raffle._id}
                    className="flex flex-col gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex flex-col gap-2">
                      <h3 className="font-medium">{group.raffle.title}</h3>
                      <div className="flex flex-wrap items-center gap-2">
                        {isCompleted ? (
                          <Badge className={getStatusColor(group.ticketStatus)}>
                            {statusText}
                          </Badge>
                        ) : (
                          <Badge className="bg-blue-100 text-blue-800">
                            Active
                          </Badge>
                        )}
                        {getEntryMethodBadge(group.entryMethod)}
                        <Badge variant="outline">
                          {group.count} {group.count === 1 ? "Ticket" : "Tickets"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                      <span>Prize: {group.raffle.prize}</span>
                      <span>Draw: {formatDate(group.raffle.drawDate)}</span>
                      <span>Purchased: {formatDate(group.purchasedAt)}</span>
                      {group.entryMethod === "alternative" && (
                        <span className="font-medium text-foreground">
                          Total: {formatCurrency(group.raffle.ticketPrice * group.count)}
                        </span>
                      )}
                    </div>
                    <Button variant="outline" size="sm" asChild className="w-full">
                      <Link href={`/raffles/${group.raffle._id}`}>
                        View Raffle
                      </Link>
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}