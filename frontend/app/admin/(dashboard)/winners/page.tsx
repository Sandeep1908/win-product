import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import { Trophy } from "lucide-react"

// Mock data - replace with actual API calls
const winners = [
  {
    _id: "1",
    userName: "Rahul Sharma",
    userEmail: "rahul.s@example.com",
    raffleName: "Apple AirPods Pro Giveaway",
    prize: "Apple AirPods Pro (2nd Gen)",
    prizeImage: "/placeholder.svg?key=0t9fb",
    ticketNumber: "APP2-X9K3-M4N7-012",
    wonAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: "claimed",
  },
  {
    _id: "2",
    userName: "Priya Mehta",
    userEmail: "priya.m@example.com",
    raffleName: "Samsung Galaxy S24 Ultra",
    prize: "Samsung Galaxy S24 Ultra 256GB",
    prizeImage: "/placeholder.svg?key=vqspm",
    ticketNumber: "SGU4-Y8L2-N5P6-034",
    wonAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    status: "pending",
  },
]

export default function AdminWinnersPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Winners</h1>
        <p className="mt-1 text-muted-foreground">View and manage all raffle winners</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Winners</CardTitle>
          <CardDescription>{winners.length} total winners</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {winners.map((winner) => (
              <div key={winner._id} className="flex items-center gap-4 rounded-lg border border-border p-4">
                <div className="relative h-16 w-16 overflow-hidden rounded-lg bg-secondary">
                  <Image
                    src={winner.prizeImage || "/placeholder.svg"}
                    alt={winner.prize}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-accent" />
                    <span className="font-medium">{winner.userName}</span>
                    <Badge variant={winner.status === "claimed" ? "default" : "secondary"}>{winner.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{winner.raffleName}</p>
                  <p className="text-sm text-muted-foreground">Prize: {winner.prize}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm">{winner.ticketNumber}</p>
                  <p className="text-sm text-muted-foreground">{formatDate(winner.wonAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
