import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate, calculateProgress } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { Plus, Edit, Eye, MoreHorizontal } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

// Mock data - replace with actual API calls
const raffles = [
  {
    _id: "1",
    title: "iPhone 15 Pro Max Giveaway",
    prize: "iPhone 15 Pro Max 256GB",
    ticketPrice: 99,
    totalTickets: 1000,
    soldTickets: 756,
    drawDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    revenue: 74844,
  },
  {
    _id: "2",
    title: "MacBook Pro M3 Raffle",
    prize: 'MacBook Pro 14" M3 Pro',
    ticketPrice: 199,
    totalTickets: 500,
    soldTickets: 312,
    drawDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    revenue: 62088,
  },
  {
    _id: "3",
    title: "PlayStation 5 Bundle",
    prize: "PS5 + 5 Games Bundle",
    ticketPrice: 49,
    totalTickets: 2000,
    soldTickets: 1543,
    drawDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    revenue: 75607,
  },
  {
    _id: "4",
    title: "Apple Watch Series 9",
    prize: "Apple Watch Series 9 GPS",
    ticketPrice: 79,
    totalTickets: 800,
    soldTickets: 800,
    drawDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: "completed",
    revenue: 63200,
  },
]

export default function AdminRafflesPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Raffles</h1>
          <p className="mt-1 text-muted-foreground">Manage all raffles on the platform</p>
        </div>
        <Button asChild>
          <Link href="/admin/raffles/create">
            <Plus className="mr-2 h-4 w-4" />
            Create Raffle
          </Link>
        </Button>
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
