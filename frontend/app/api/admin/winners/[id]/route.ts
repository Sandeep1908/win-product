import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Ticket } from "@/models/ticket"

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const data = await request.json()
    
    const ticket = await Ticket.findByIdAndUpdate(
      id,
      {
        prizeStatus: data.prizeStatus,
        contactNotes: data.contactNotes,
        shippingAddress: data.shippingAddress,
        trackingNumber: data.trackingNumber
      },
      { new: true }
    )
    
    if (!ticket) {
      return NextResponse.json({ error: "Winner not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, ticket })
  } catch (error) {
    console.error("Failed to update winner:", error)
    return NextResponse.json({ error: "Failed to update winner" }, { status: 500 })
  }
}