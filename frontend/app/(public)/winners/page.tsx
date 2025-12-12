import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import { Trophy } from "lucide-react"

// Mock data - replace with actual API call
const winners = [
  {
    _id: "1",
    userName: "Rahul S.",
    userAvatar: "/indian-man-portrait.png",
    raffleName: "MacBook Pro M2 Giveaway",
    prize: 'MacBook Pro 14"',
    prizeImage: "/macbook-pro.png",
    ticketNumber: "MBP2-A3X7-K9M2-001",
    wonAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "2",
    userName: "Priya M.",
    userAvatar: "/indian-woman-portrait.png",
    raffleName: "iPhone 14 Pro Raffle",
    prize: "iPhone 14 Pro 256GB",
    prizeImage: "/iphone-smartphone.jpg",
    ticketNumber: "IPH4-B2Y6-L8N3-042",
    wonAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "3",
    userName: "Amit K.",
    userAvatar: "/young-indian-man.png",
    raffleName: "PlayStation 5 Bundle",
    prize: "PS5 + 3 Games",
    prizeImage: "/playstation-5-console.png",
    ticketNumber: "PS5B-C1Z5-M7P4-018",
    wonAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "4",
    userName: "Sneha R.",
    userAvatar: "/indian-woman-smiling.png",
    raffleName: "Apple Watch Series 9",
    prize: "Apple Watch Series 9 GPS",
    prizeImage: "/apple-watch-smartwatch.jpg",
    ticketNumber: "AWS9-D4W8-N6Q5-007",
    wonAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

export default function WinnersPage() {
  return (
    <div className="py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/20">
            <Trophy className="h-8 w-8 text-accent" />
          </div>
          <h1 className="text-3xl font-bold text-foreground lg:text-4xl">Our Winners</h1>
          <p className="mt-2 text-muted-foreground">Celebrating our lucky winners. You could be next!</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {winners.map((winner) => (
            <Card key={winner._id} className="overflow-hidden">
              <div className="relative aspect-square bg-secondary">
                <Image src={winner.prizeImage || "/placeholder.svg"} alt={winner.prize} fill className="object-cover" />
              </div>
              <CardContent className="p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="relative h-10 w-10 overflow-hidden rounded-full">
                    <Image
                      src={winner.userAvatar || "/placeholder.svg"}
                      alt={winner.userName}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-semibold">{winner.userName}</p>
                    <p className="text-sm text-muted-foreground">{formatDate(winner.wonAt)}</p>
                  </div>
                </div>
                <h3 className="mb-1 font-semibold text-foreground">{winner.raffleName}</h3>
                <p className="mb-3 text-primary">{winner.prize}</p>
                <Badge variant="secondary" className="text-xs">
                  Ticket: {winner.ticketNumber}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
