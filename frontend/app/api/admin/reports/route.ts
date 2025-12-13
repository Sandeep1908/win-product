import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { User } from "@/models/user"
import { Ticket } from "@/models/ticket"
import { Transaction } from "@/models/transaction"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const days = parseInt(searchParams.get('days') || '30')
    
    await connectDB()
    
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    
    // Revenue data
    const transactions = await Transaction.find({
      status: 'completed',
      createdAt: { $gte: startDate }
    })
    
    const dailyRevenue = new Map()
    let totalRevenue = 0
    
    transactions.forEach(transaction => {
      const date = transaction.createdAt.toISOString().split('T')[0]
      const amount = transaction.amount
      totalRevenue += amount
      
      if (!dailyRevenue.has(date)) {
        dailyRevenue.set(date, { amount: 0, tickets: 0 })
      }
      
      const day = dailyRevenue.get(date)
      day.amount += amount
      day.tickets += transaction.ticketCount
    })
    
    // User data
    const users = await User.find({ role: 'user' })
    const newUsers = await User.find({
      role: 'user',
      createdAt: { $gte: startDate }
    })
    
    const dailyUsers = new Map()
    newUsers.forEach(user => {
      const date = user.createdAt.toISOString().split('T')[0]
      dailyUsers.set(date, (dailyUsers.get(date) || 0) + 1)
    })
    
    // Raffle performance
    const raffles = await Raffle.find()
    const rafflePerformance = await Promise.all(
      raffles.map(async (raffle) => {
        const soldTickets = await Ticket.countDocuments({
          raffleId: raffle._id,
          status: { $in: ['active', 'won'] }
        })
        
        return {
          _id: raffle._id.toString(),
          title: raffle.title,
          revenue: soldTickets * raffle.ticketPrice,
          soldTickets,
          totalTickets: raffle.totalTickets
        }
      })
    )
    
    return NextResponse.json({
      revenue: {
        daily: Array.from(dailyRevenue.entries()).map(([date, data]) => ({
          date,
          amount: data.amount,
          tickets: data.tickets
        })),
        total: totalRevenue
      },
      users: {
        daily: Array.from(dailyUsers.entries()).map(([date, count]) => ({
          date,
          count
        })),
        total: users.length,
        active: users.filter(u => u.createdAt >= startDate).length
      },
      raffles: {
        performance: rafflePerformance.sort((a, b) => b.revenue - a.revenue)
      }
    })
  } catch (error) {
    console.error("Failed to fetch reports:", error)
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 })
  }
}