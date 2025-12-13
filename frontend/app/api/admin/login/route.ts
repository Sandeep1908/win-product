import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Admin } from "@/models/admin"
import { createAdminToken } from "@/lib/admin-auth"
import bcrypt from "bcryptjs"

export async function POST(request: Request) {
  try {
    await connectDB()
    const { email, password } = await request.json()

    const admin = await Admin.findOne({ email })
    if (!admin) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const isValidPassword = await bcrypt.compare(password, admin.password)
    if (!isValidPassword) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const token = createAdminToken({ adminId: admin._id.toString(), email: admin.email, role: admin.role })

    const response = NextResponse.json({
      success: true,
      admin: { name: admin.name, email: admin.email, role: admin.role },
    })
    response.cookies.set("admin-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    })

    return response
  } catch (error) {
    console.error("Admin login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
