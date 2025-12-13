"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate, calculateProgress } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { Plus, Edit, Eye, MoreHorizontal } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { DrawWinnerButton } from "@/components/admin/draw-winner-button"
import { useState, useEffect } from "react"

interface Raffle {
  _id: string
  title: string
  prize: string
  ticketPrice: number
  totalTickets: number
  soldTickets: number
  drawDate: string
  status: string
  revenue: number
}

export default function AdminRafflesPage() {
  const [raffles, setRaffles] = useState<Raffle[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRaffles()
  }, [])

  const fetchRaffles = async () => {
    try {
      const res = await fetch('/api/admin/raffles')
      const data = await res.json()
      setRaffles(data.raffles || [])
    } catch (error) {
      console.error('Failed to fetch raffles:', error)
    } finally {
      setLoading(false)
    }
  }

  const clearAllData = async () => {
    if (confirm('Clear all data? This cannot be undone!')) {
      await fetch('/api/admin/clear-data', { method: 'POST' })
      fetchRaffles()
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Raffles</h1>
          <p className="mt-1 text-muted-foreground">Manage all raffles on the platform</p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/admin/raffles/create">
              <Plus className="mr-2 h-4 w-4" />
              Create Raffle
            </Link>
          </Button>
          <Button 
            variant="destructive" 
            onClick={clearAllData}
          >
            Clear All Data
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Raffles</CardTitle>
          <CardDescription>{raffles.length} total raffles</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-muted-foreground">
                  <th className="pb-3 font-medium">Raffle</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Tickets</th>
                  <th className="pb-3 font-medium">Revenue</th>
                  <th className="pb-3 font-medium">Draw Date</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {raffles.map((raffle) => (
                  <tr key={raffle._id} className="text-sm">
                    <td className="py-4">
                      <div>
                        <p className="font-medium">{raffle.title}</p>
                        <p className="text-muted-foreground">{raffle.prize}</p>
                      </div>
                    </td>
                    <td className="py-4">
                      <Badge variant={raffle.status === "active" ? "default" : "secondary"}>{raffle.status}</Badge>
                    </td>
                    <td className="py-4">
                      <div className="w-32">
                        <div className="mb-1 flex justify-between text-xs">
                          <span>{raffle.soldTickets}</span>
                          <span className="text-muted-foreground">/{raffle.totalTickets}</span>
                        </div>
                        <Progress
                          value={calculateProgress(raffle.soldTickets, raffle.totalTickets)}
                          className="h-1.5"
                        />
                      </div>
                    </td>
                    <td className="py-4 font-medium">{formatCurrency(raffle.revenue)}</td>
                    <td className="py-4 text-muted-foreground">{formatDate(raffle.drawDate)}</td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        {raffle.status === "active" && (
                          <DrawWinnerButton 
                            raffleId={raffle._id} 
                            raffleName={raffle.title}
                          />
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/admin/raffles/${raffle._id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/admin/raffles/${raffle._id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </Link>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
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
