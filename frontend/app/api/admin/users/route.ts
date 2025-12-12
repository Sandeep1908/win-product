import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import User from "@/models/user"
import Ticket from "@/models/ticket"
import { verifyAdminToken } from "@/lib/admin-auth"
import { cookies } from "next/headers"

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("admin-token")?.value

    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()
    const users = await User.find().sort({ createdAt: -1 }).select("-password")

    // Get ticket counts and spending for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const tickets = await Ticket.find({ userId: user._id, status: "confirmed" })
        const totalSpent = tickets.reduce((sum, ticket) => sum + ticket.price, 0)

        return {
          ...user.toObject(),
          ticketCount: tickets.length,
          totalSpent,
        }
      }),
    )

    return NextResponse.json({ users: usersWithStats })
  } catch (error) {
    console.error("Get users error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
