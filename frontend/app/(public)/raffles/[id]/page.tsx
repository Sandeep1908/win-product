import { RaffleDetailClient } from "./raffle-detail-client"
import { getSession } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import { KYC } from "@/models/kyc"
import { notFound } from "next/navigation"

async function getRaffle(id: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/raffles/${id}`, {
      cache: 'no-store'
    })
    if (!res.ok) {
      return null
    }
    const data = await res.json()
    return data.raffle
  } catch (error) {
    console.error('Failed to fetch raffle:', error)
    return null
  }
}

export default async function RaffleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession()
  const raffle = await getRaffle(id)

  if (!raffle) {
    notFound()
  }

  let kycStatus = 'not_submitted'
  let discount = 0
  if (session) {
    await connectDB()
    const kyc = await KYC.findOne({ userId: session.id })
    kycStatus = kyc?.status || 'not_submitted'
    
    if (session.isPremium && session.premiumTier) {
      const discounts = { basic: 10, pro: 20, elite: 30 }
      discount = discounts[session.premiumTier as keyof typeof discounts] || 0
    }
  }

  return <RaffleDetailClient raffle={raffle} user={session} kycStatus={kycStatus} discount={discount} />
}
