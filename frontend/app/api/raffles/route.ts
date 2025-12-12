import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status") || "active"
    const featured = searchParams.get("featured")
    const limit = Number.parseInt(searchParams.get("limit") || "20")

    await connectDB()

    const query: Record<string, unknown> = {}
    if (status !== "all") {
      query.status = status
    }
    if (featured === "true") {
      query.featured = true
    }

    const raffles = await Raffle.find(query).sort({ createdAt: -1 }).limit(limit)

    return NextResponse.json({ raffles })
  } catch (error) {
    console.error("Raffles fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch raffles" }, { status: 500 })
  }
}
