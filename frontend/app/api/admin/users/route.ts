import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { User } from "@/models/user"
import { Ticket } from "@/models/ticket"

export async function GET() {
  try {
    await connectDB()
    
    const users = await User.find().sort({ createdAt: -1 })
    
    // Calculate ticket count and total spent for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const tickets = await Ticket.find({ 
          userId: user._id, 
          status: { $in: ["active", "won"] } 
        }).populate('raffleId', 'ticketPrice')
        
        const ticketCount = tickets.length
        const totalSpent = tickets.reduce((sum, ticket) => {
          return sum + (ticket.raffleId?.ticketPrice || 0)
        }, 0)
        
        return {
          _id: user._id.toString(),
          name: user.name,
          email: user.email,
          verified: user.verified || false,
          ticketCount,
          totalSpent,
          createdAt: user.createdAt.toISOString()
        }
      })
    )

    return NextResponse.json({ users: usersWithStats })
  } catch (error) {
    console.error("Failed to fetch users:", error)
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
}