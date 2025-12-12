import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import { Trophy, PartyPopper } from "lucide-react"

// Mock data - replace with actual API calls
const winnings = [
  {
    _id: "1",
    raffleName: "Apple AirPods Pro Giveaway",
    prize: "Apple AirPods Pro (2nd Gen)",
    prizeImage: "/apple-airpods-pro-earbuds.jpg",
    ticketNumber: "APP2-X9K3-M4N7-012",
    wonAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    status: "claimed",
  },
]

const emptyState = winnings.length === 0

export default function WinningsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">My Winnings</h1>
        <p className="mt-1 text-muted-foreground">View all the prizes you've won</p>
      </div>

      {emptyState ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Trophy className="mx-auto h-16 w-16 text-muted-foreground" />
            <h3 className="mt-4 text-xl font-semibold">No winnings yet</h3>
            <p className="mt-2 text-muted-foreground">
              Keep participating in raffles for a chance to win amazing prizes!
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Celebration Banner */}
          <Card className="overflow-hidden bg-gradient-to-r from-accent/20 to-primary/20">
            <CardContent className="flex items-center gap-4 p-6">
              <PartyPopper className="h-10 w-10 text-accent" />
              <div>
                <h3 className="text-xl font-bold">Congratulations!</h3>
                <p className="text-muted-foreground">
                  You've won {winnings.length} prize{winnings.length > 1 ? "s" : ""}!
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Winnings Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {winnings.map((win) => (
              <Card key={win._id} className="overflow-hidden">
                <div className="relative aspect-square bg-secondary">
                  <Image src={win.prizeImage || "/placeholder.svg"} alt={win.prize} fill className="object-cover" />
                  <div className="absolute right-3 top-3">
                    <Badge className="bg-accent text-accent-foreground">Winner!</Badge>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{win.raffleName}</CardTitle>
                  <CardDescription>{win.prize}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="rounded-lg bg-secondary p-3">
                    <p className="text-xs text-muted-foreground">Winning Ticket</p>
                    <p className="font-mono text-sm font-medium">{win.ticketNumber}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Won on</span>
                    <span>{formatDate(win.wonAt)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Status</span>
                    <Badge variant={win.status === "claimed" ? "default" : "secondary"}>
                      {win.status === "claimed" ? "Claimed" : "Pending"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
