import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { getSession } from "@/lib/auth"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status") || "active"
    const featured = searchParams.get("featured")
    const limit = Number.parseInt(searchParams.get("limit") || "20")

    await connectDB()

    const session = await getSession()
    const { User } = await import("@/models/user")
    const user = session ? await User.findById(session.id) : null
    const isPremium = user?.isPremium && user.premiumExpiresAt && new Date(user.premiumExpiresAt) > new Date()

    const query: Record<string, unknown> = {}
    if (status !== "all") {
      query.status = status
    }
    if (featured === "true") {
      query.featured = true
    }
    if (!isPremium) {
      query.premiumOnly = { $ne: true }
    }

    const raffles = await Raffle.find(query).sort({ createdAt: -1 }).limit(limit)

    return NextResponse.json({ raffles })
  } catch (error) {
    console.error("Raffles fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch raffles" }, { status: 500 })
  }
}
