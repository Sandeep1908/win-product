import { NextResponse } from "next/server"
import dbConnect from "@/lib/db"
import User from "@/models/user"
import Raffle from "@/models/raffle"
import Ticket from "@/models/ticket"
import Transaction from "@/models/transaction"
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

    const [totalUsers, totalRaffles, totalTickets, transactions] = await Promise.all([
      User.countDocuments(),
      Raffle.countDocuments(),
      Ticket.countDocuments({ status: "confirmed" }),
      Transaction.find({ status: "completed" }),
    ])

    const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0)
    const activeRaffles = await Raffle.countDocuments({ status: "active" })

    return NextResponse.json({
      totalUsers,
      totalRaffles,
      activeRaffles,
      totalTickets,
      totalRevenue,
    })
  } catch (error) {
    console.error("Get stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
