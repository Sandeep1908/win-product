import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { User } from "@/models/user"
import { Ticket } from "@/models/ticket"

export async function POST(request: Request) {
  try {
    const { action, data } = await request.json()
    await connectDB()

    switch (action) {
      case 'create_raffles':
        const raffles = await Raffle.insertMany(data.raffles)
        return NextResponse.json({ success: true, count: raffles.length })

      case 'export_users':
        const users = await User.find({ role: 'user' }, 'name email phone createdAt')
        return NextResponse.json({ users })

      case 'export_tickets':
        const tickets = await Ticket.find()
          .populate('userId', 'name email')
          .populate('raffleId', 'title prize')
        return NextResponse.json({ tickets })

      case 'backup_data':
        const [allRaffles, allUsers, allTickets] = await Promise.all([
          Raffle.find(),
          User.find(),
          Ticket.find()
        ])
        return NextResponse.json({
          backup: {
            raffles: allRaffles,
            users: allUsers,
            tickets: allTickets,
            timestamp: new Date().toISOString()
          }
        })

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }
  } catch (error) {
    console.error("Bulk operation failed:", error)
    return NextResponse.json({ error: "Bulk operation failed" }, { status: 500 })
  }
}