import { RaffleCard } from "@/components/raffles/raffle-card"

// Mock data - replace with actual API call
const raffles = [
  {
    _id: "1",
    title: "iPhone 15 Pro Max Giveaway",
    prize: "iPhone 15 Pro Max 256GB",
    prizeImage: "/iphone-15-pro-max.png",
    ticketPrice: 99,
    totalTickets: 1000,
    soldTickets: 756,
    drawDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    featured: true,
  },
  {
    _id: "2",
    title: "MacBook Pro M3 Raffle",
    prize: 'MacBook Pro 14" M3 Pro',
    prizeImage: "/macbook-pro-laptop-computer.jpg",
    ticketPrice: 199,
    totalTickets: 500,
    soldTickets: 312,
    drawDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    featured: true,
  },
  {
    _id: "3",
    title: "PlayStation 5 Bundle",
    prize: "PS5 + 5 Games Bundle",
    prizeImage: "/playstation-5-gaming-console.jpg",
    ticketPrice: 49,
    totalTickets: 2000,
    soldTickets: 1543,
    drawDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    featured: false,
  },
  {
    _id: "4",
    title: "Apple Watch Ultra 2",
    prize: "Apple Watch Ultra 2",
    prizeImage: "/apple-watch-ultra-smartwatch.jpg",
    ticketPrice: 79,
    totalTickets: 800,
    soldTickets: 420,
    drawDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    featured: false,
  },
  {
    _id: "5",
    title: "Sony A7IV Camera Kit",
    prize: "Sony A7IV + 24-70mm Lens",
    prizeImage: "/sony-mirrorless-camera.jpg",
    ticketPrice: 149,
    totalTickets: 300,
    soldTickets: 189,
    drawDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    featured: false,
  },
  {
    _id: "6",
    title: "DJI Mini 4 Pro Drone",
    prize: "DJI Mini 4 Pro Fly More Combo",
    prizeImage: "/dji-drone-flying.jpg",
    ticketPrice: 59,
    totalTickets: 600,
    soldTickets: 345,
    drawDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    featured: false,
  },
]

export default function RafflesPage() {
  const activeRaffles = raffles.filter((r) => r.status === "active")

  return (
    <div className="py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-foreground lg:text-4xl">Active Raffles</h1>
          <p className="mt-2 text-muted-foreground">
            Browse all active raffles and enter for a chance to win amazing prizes
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {activeRaffles.map((raffle) => (
            <RaffleCard key={raffle._id} raffle={raffle} />
          ))}
        </div>

        {activeRaffles.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">No active raffles at the moment. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  )
}
