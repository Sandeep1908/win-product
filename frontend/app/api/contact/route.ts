import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Contact } from "@/models/contact"

export async function POST(request: Request) {
  try {
    const { name, email, subject, message } = await request.json()

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    await connectDB()

    await Contact.create({
      name,
      email: email.toLowerCase(),
      subject,
      message,
    })

    return NextResponse.json({ message: "Message sent successfully" })
  } catch (error) {
    console.error("Contact error:", error)
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
  }
}
