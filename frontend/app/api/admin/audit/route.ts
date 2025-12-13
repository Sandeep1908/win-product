import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { AuditLog } from "@/models/audit-log"

export async function GET() {
  try {
    await connectDB()
    
    const logs = await AuditLog.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(100)
    
    return NextResponse.json({ logs })
  } catch (error) {
    console.error("Failed to fetch audit logs:", error)
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { action, userId, details, ipAddress } = await request.json()
    
    await connectDB()
    
    await AuditLog.create({
      action,
      userId,
      details,
      ipAddress,
      timestamp: new Date()
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to create audit log:", error)
    return NextResponse.json({ error: "Failed to create audit log" }, { status: 500 })
  }
}