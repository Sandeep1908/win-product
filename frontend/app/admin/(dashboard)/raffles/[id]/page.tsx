"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatCurrency, formatDate } from "@/lib/utils"
import { ArrowLeft, Trophy, Users, Ticket as TicketIcon } from "lucide-react"
import { DrawWinnerButton } from "@/components/admin/draw-winner-button"
import Link from "next/link"

export default function AdminRaffleDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const [raffle, setRaffle] = useState<any>(null)
  const [tickets, setTickets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      fetchRaffleDetails()
    }
  }, [params.id])

  const fetchRaffleDetails = async () => {
    try {
      const [raffleRes, ticketsRes] = await Promise.all([
        fetch(`/api/admin/raffles/${params.id}`),
        fetch(`/api/admin/raffles/${params.id}/tickets`)
      ])

      if (raffleRes.ok) {
        const raffleData = await raffleRes.json()
        setRaffle(raffleData.raffle)
      }

      if (ticketsRes.ok) {
        const ticketsData = await ticketsRes.json()
        setTickets(ticketsData.tickets || [])
      }
    } catch (error) {
      console.error('Failed to fetch raffle details:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  if (!raffle) {
    return <div className="text-center py-12">Raffle not found</div>
  }

  const uniqueParticipants = new Set(tickets.map(t => t.userId?._id)).size

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{raffle.title}</h1>
            <p className="text-muted-foreground">{raffle.prize}</p>
          </div>
        </div>
        {raffle.status === 'active' && (
          <DrawWinnerButton raffleId={raffle._id} raffleName={raffle.title} />
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={raffle.status === 'active' ? 'default' : 'secondary'}>
              {raffle.status}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tickets Sold</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {raffle.soldTickets} / {raffle.totalTickets}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Participants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{uniqueParticipants}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(raffle.soldTickets * raffle.ticketPrice)}
            </div>
          </CardContent>
        </Card>
      </div>

      {raffle.status === 'completed' && raffle.winnerId && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              Winner
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{raffle.winnerId?.name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{raffle.winnerId?.email || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Winning Ticket</p>
                <p className="font-mono font-bold">{raffle.winningTicketNumber}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All Tickets ({tickets.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-muted-foreground">
                  <th className="pb-3 font-medium">Ticket #</th>
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Entry Method</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Purchased</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tickets.map((ticket) => (
                  <tr key={ticket._id} className="text-sm">
                    <td className="py-3 font-mono font-bold">{ticket.ticketNumber}</td>
                    <td className="py-3">{ticket.userId?.name || 'Unknown'}</td>
                    <td className="py-3 text-muted-foreground">{ticket.userId?.email || 'N/A'}</td>
                    <td className="py-3">
                      <Badge variant="outline">{ticket.entryMethod}</Badge>
                    </td>
                    <td className="py-3">
                      <Badge variant={ticket.isWinner ? 'default' : 'secondary'}>
                        {ticket.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {formatDate(ticket.purchasedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
