import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { AdminNotification } from "@/models/admin-notification"
import { getAdminSession } from "@/lib/admin-auth"

export async function GET() {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    
    const notifications = await AdminNotification.find()
      .sort({ createdAt: -1 })
      .limit(50)
    
    const unreadCount = await AdminNotification.countDocuments({ read: false })

    return NextResponse.json({ notifications, unreadCount })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id, read } = await request.json()

    await connectDB()
    
    if (id === 'all') {
      await AdminNotification.updateMany({}, { read: true })
      return NextResponse.json({ message: "All notifications marked as read" })
    }

    await AdminNotification.findByIdAndUpdate(id, { read })
    return NextResponse.json({ message: "Notification updated" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update notification" }, { status: 500 })
  }
}
