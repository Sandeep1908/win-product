import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { Ticket } from "@/models/ticket"
import { Raffle } from "@/models/raffle"
import { KYC } from "@/models/kyc"

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    console.log('Fetching dashboard stats for user:', session.id)
    
    // Get user data for premium status
    const { User } = await import('@/models/user')
    const user = await User.findById(session.id)
    const isPremium = user?.isPremium && user.premiumExpiresAt && new Date(user.premiumExpiresAt) > new Date()
    
    // Get user's tickets
    const userTickets = await Ticket.find({ userId: session.id })
    console.log('Found user tickets:', userTickets.length)
    
    const activeTickets = await Ticket.find({ 
      userId: session.id, 
      status: "active" 
    }).populate('raffleId')
    
    const wonTickets = await Ticket.find({ 
      userId: session.id, 
      status: "won" 
    })

    // Get active raffles count
    const activeRaffles = await Raffle.countDocuments({ status: "active" })
    
    // Get recent tickets (all statuses)
    const recentTickets = await Ticket.find({ userId: session.id })
      .populate('raffleId')
      .sort({ createdAt: -1 })
      .limit(5)
    
    console.log('Recent tickets found:', recentTickets.length)

    // Get KYC status
    const kyc = await KYC.findOne({ userId: session.id })
    const kycStatus = kyc?.status || 'not_submitted'

    return NextResponse.json({
      totalTickets: userTickets.length,
      activeRaffles: activeRaffles,
      totalWinnings: wonTickets.length,
      isPremium: isPremium || false,
      kycStatus,
      recentTickets: recentTickets.map(ticket => ({
        _id: ticket._id,
        raffleName: ticket.raffleId?.title || 'Unknown Raffle',
        ticketNumber: ticket.ticketNumber || `TKT-${ticket._id.toString().slice(-8)}`,
        purchasedAt: ticket.createdAt,
        status: ticket.status,
        entryMethod: ticket.entryMethod || 'alternative'
      }))
    })
  } catch (error) {
    console.error("Failed to fetch dashboard stats:", error)
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 })
  }
}