import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { Ticket } from "@/models/ticket"

export async function POST(request: Request) {
  try {
    await connectDB()
    const data = await request.json()
    
    const raffle = new Raffle({
      ...data,
      drawDate: new Date(data.drawDate)
    })
    
    await raffle.save()
    
    return NextResponse.json({ success: true, raffle })
  } catch (error) {
    console.error("Failed to create raffle:", error)
    return NextResponse.json({ error: "Failed to create raffle" }, { status: 500 })
  }
}

export async function GET() {
  try {
    await connectDB()
    
    const raffles = await Raffle.find().sort({ createdAt: -1 })
    
    // Calculate sold tickets and revenue for each raffle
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
          prize: raffle.prize,
          ticketPrice: raffle.ticketPrice,
          totalTickets: raffle.totalTickets,
          soldTickets,
          drawDate: raffle.drawDate.toISOString(),
          status: raffle.status,
          revenue
        }
      })
    )

    return NextResponse.json({ raffles: rafflesWithStats })
  } catch (error) {
    console.error("Failed to fetch raffles:", error)
    return NextResponse.json({ error: "Failed to fetch raffles" }, { status: 500 })
  }
}