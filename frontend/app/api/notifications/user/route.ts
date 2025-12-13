import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Notification } from "@/models/notification"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const notifications = await Notification.find({ userId: session.id })
      .sort({ createdAt: -1 })
      .limit(50)

    const unreadCount = await Notification.countDocuments({ userId: session.id, read: false })

    return NextResponse.json({ notifications, unreadCount })
  } catch (error) {
    console.error("Failed to fetch notifications:", error)
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { notificationId } = await request.json()

    await connectDB()

    if (notificationId) {
      await Notification.findOneAndUpdate(
        { _id: notificationId, userId: session.id },
        { read: true }
      )
    } else {
      await Notification.updateMany(
        { userId: session.id, read: false },
        { read: true }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to update notifications:", error)
    return NextResponse.json({ error: "Failed to update notifications" }, { status: 500 })
  }
}
