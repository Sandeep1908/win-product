import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Ticket } from "@/models/ticket"
import { User } from "@/models/user"
import { verifyAdminToken } from "@/lib/admin-auth"
import { cookies } from "next/headers"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("admin-token")?.value

    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    const { id } = await params

    const tickets = await Ticket.find({ raffleId: id, status: "confirmed" }).sort({ purchasedAt: -1 })

    // Get user details for each ticket
    const ticketsWithUsers = await Promise.all(
      tickets.map(async (ticket) => {
        const user = await User.findById(ticket.userId).select("name email")
        return {
          ...ticket.toObject(),
          user: user ? { name: user.name, email: user.email } : null,
        }
      }),
    )

    return NextResponse.json({ tickets: ticketsWithUsers })
  } catch (error) {
    console.error("Get raffle tickets error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
