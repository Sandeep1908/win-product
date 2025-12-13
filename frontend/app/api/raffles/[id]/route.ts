import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    
    const raffle = await Raffle.findById(id)
    if (!raffle) {
      return NextResponse.json({ error: "Raffle not found" }, { status: 404 })
    }

    return NextResponse.json({ raffle })
  } catch (error) {
    console.error("Raffle fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch raffle" }, { status: 500 })
  }
}