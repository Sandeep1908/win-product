import { RaffleDetailClient } from "./raffle-detail-client"
import { getSession } from "@/lib/auth"

// Mock data - replace with actual API call
const getMockRaffle = (id: string) => ({
  _id: id,
  title: "iPhone 15 Pro Max Giveaway",
  description:
    "Win the latest iPhone 15 Pro Max 256GB in your choice of color. This amazing device features the A17 Pro chip, titanium design, and the most powerful camera system ever in an iPhone. The winner will receive a brand new, sealed unit with full warranty.",
  prize: "iPhone 15 Pro Max 256GB",
  prizeImage: "/iphone-15-pro-max-smartphone-premium.jpg",
  ticketPrice: 99,
  totalTickets: 1000,
  soldTickets: 756,
  drawDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
  status: "active",
  featured: true,
})

export default async function RaffleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession()
  const raffle = getMockRaffle(id)

  return <RaffleDetailClient raffle={raffle} user={session} />
}
