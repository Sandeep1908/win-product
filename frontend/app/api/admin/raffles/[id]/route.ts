import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { Ticket } from "@/models/ticket"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    console.log('GET raffle API called with ID:', id)
    await connectDB()
    
    // Validate ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      console.log('Invalid ObjectId format:', id)
      return NextResponse.json({ error: "Invalid raffle ID format" }, { status: 400 })
    }
    
    const raffle = await Raffle.findById(id).populate('winnerId', 'name email')
    console.log('Found raffle:', raffle ? 'Yes' : 'No')
    if (!raffle) {
      return NextResponse.json({ error: "Raffle not found" }, { status: 404 })
    }

    const tickets = await Ticket.find({ raffleId: id }).populate('userId', 'name email')
    const soldTickets = tickets.filter(t => ['active', 'won'].includes(t.status)).length
    const revenue = soldTickets * raffle.ticketPrice

    return NextResponse.json({
      raffle: {
        ...raffle.toObject(),
        soldTickets,
        revenue,
        tickets
      }
    })
  } catch (error) {
    console.error("Failed to fetch raffle:", error)
    return NextResponse.json({ error: "Failed to fetch raffle" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await connectDB()
    const data = await request.json()
    
    const raffle = await Raffle.findByIdAndUpdate(
      id,
      { ...data, drawDate: new Date(data.drawDate) },
      { new: true }
    )
    
    if (!raffle) {
      return NextResponse.json({ error: "Raffle not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, raffle })
  } catch (error) {
    console.error("Failed to update raffle:", error)
    return NextResponse.json({ error: "Failed to update raffle" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await connectDB()
    
    await Raffle.findByIdAndDelete(id)
    await Ticket.deleteMany({ raffleId: id })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to delete raffle:", error)
    return NextResponse.json({ error: "Failed to delete raffle" }, { status: 500 })
  }
}