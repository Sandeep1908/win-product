import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { User } from "@/models/user"
import { Ticket } from "@/models/ticket"

export async function GET() {
  try {
    await connectDB()
    
    // Get all raffles with stats
    const raffles = await Raffle.find().sort({ createdAt: -1 })
    const users = await User.countDocuments({ role: "user" })
    const tickets = await Ticket.find().populate('raffleId', 'ticketPrice')
    
    // Calculate stats
    const totalRaffles = raffles.length
    const activeRaffles = raffles.filter(r => r.status === 'active').length
    const completedRaffles = raffles.filter(r => r.status === 'completed').length
    const upcomingRaffles = raffles.filter(r => 
      r.status === 'active' && new Date(r.drawDate) > new Date()
    ).length
    
    const totalTicketsSold = tickets.length
    const totalRevenue = tickets.reduce((sum, ticket) => {
      return sum + (ticket.raffleId?.ticketPrice || 0)
    }, 0)
    
    // Get raffles with detailed stats
    const rafflesWithStats = await Promise.all(
      raffles.map(async (raffle) => {
        const soldTickets = await Ticket.countDocuments({ 
          raffleId: raffle._id, 
          status: { $in: ["active", "won"] } 
        })
        
        const revenue = soldTickets * raffle.ticketPrice
        
        return {
          _id: raffle._id.toString(),
          title: raffle.title,
          status: raffle.status,
          drawDate: raffle.drawDate.toISOString(),
          soldTickets,
          totalTickets: raffle.totalTickets,
          revenue
        }
      })
    )

    return NextResponse.json({
      totalRaffles,
      activeRaffles,
      completedRaffles,
      upcomingRaffles,
      totalRevenue,
      totalUsers: users,
      totalTicketsSold,
      rafflesByStatus: rafflesWithStats
    })
  } catch (error) {
    console.error("Failed to fetch analytics:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}