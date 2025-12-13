import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Transaction } from "@/models/transaction"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const days = parseInt(searchParams.get('days') || '30')
    
    await connectDB()
    
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    
    const transactions = await Transaction.find({
      status: 'completed',
      createdAt: { $gte: startDate }
    }).populate('userId', 'name email').populate('raffleId', 'title')
    
    const csvHeaders = 'Date,User,Email,Raffle,Amount,Tickets\n'
    const csvRows = transactions.map(transaction => {
      return [
        transaction.createdAt.toISOString().split('T')[0],
        transaction.userId?.name || 'Unknown',
        transaction.userId?.email || 'Unknown',
        transaction.raffleId?.title || 'Unknown',
        transaction.amount,
        transaction.ticketCount
      ].join(',')
    }).join('\n')
    
    const csv = csvHeaders + csvRows
    
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="revenue_report.csv"'
      }
    })
  } catch (error) {
    console.error("Failed to export report:", error)
    return NextResponse.json({ error: "Failed to export report" }, { status: 500 })
  }
}