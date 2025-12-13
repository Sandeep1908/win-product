import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { User } from "@/models/user"
import { Ticket } from "@/models/ticket"

export async function GET() {
  try {
    await connectDB()
    
    // Get total raffles
    const totalRaffles = await Raffle.countDocuments()
    
    // Get active raffles
    const activeRaffles = await Raffle.countDocuments({ status: "active" })
    
    // Get total users
    const totalUsers = await User.countDocuments()
    
    // Get total tickets sold
    const totalTicketsSold = await Ticket.countDocuments({ 
      status: { $in: ["active", "won"] } 
    })
    
    // Calculate total revenue
    const tickets = await Ticket.find({ 
      status: { $in: ["active", "won"] } 
    }).populate('raffleId', 'ticketPrice')
    
    const totalRevenue = tickets.reduce((sum, ticket) => {
      return sum + (ticket.raffleId?.ticketPrice || 0)
    }, 0)
    
    // Get winners this month
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)
    
    const winnersThisMonth = await Ticket.countDocuments({
      status: "won",
      updatedAt: { $gte: startOfMonth }
    })

    return NextResponse.json({
      totalRaffles,
      activeRaffles,
      totalUsers,
      totalTicketsSold,
      totalRevenue,
      winnersThisMonth
    })
  } catch (error) {
    console.error("Failed to fetch admin stats:", error)
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 })
  }
}