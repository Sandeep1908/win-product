import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Raffle } from "@/models/raffle"
import { Quiz } from "@/models/quiz"
import { Ticket } from "@/models/ticket"
import { Transaction } from "@/models/transaction"

export async function POST() {
  try {
    await connectDB()

    await Raffle.deleteMany({})
    await Quiz.deleteMany({})
    await Ticket.deleteMany({})
    await Transaction.deleteMany({})

    return NextResponse.json({ message: "Database cleared successfully" })
  } catch (error) {
    console.error("Clear data error:", error)
    return NextResponse.json({ error: "Failed to clear data" }, { status: 500 })
  }
}