import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Subscriber } from "@/models/subscriber"
import { sendSubscriptionEmail } from "@/lib/email"

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    await connectDB()

    const existingSubscriber = await Subscriber.findOne({ email: email.toLowerCase() })
    if (existingSubscriber) {
      return NextResponse.json({ error: "Email already subscribed" }, { status: 400 })
    }

    await Subscriber.create({ email: email.toLowerCase() })

    try {
      await sendSubscriptionEmail(email)
    } catch (emailError) {
      console.error("Failed to send subscription email:", emailError)
    }

    return NextResponse.json({ message: "Successfully subscribed" })
  } catch (error) {
    console.error("Subscription error:", error)
    return NextResponse.json({ error: "Subscription failed" }, { status: 500 })
  }
}
