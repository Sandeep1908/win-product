import { NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { User } from "@/models/user"
import { setSession } from "@/lib/auth"
import { z } from "zod"

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validationResult = loginSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json({ 
        error: "Invalid input", 
        details: validationResult.error.errors 
      }, { status: 400 })
    }

    const { email, password } = validationResult.data

    await connectDB()

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    // Check if account is locked
    if (user.isLocked()) {
      return NextResponse.json({ 
        error: "Account temporarily locked due to too many failed login attempts" 
      }, { status: 423 })
    }

    const isValidPassword = await user.comparePassword(password)
    if (!isValidPassword) {
      await user.incLoginAttempts()
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    // Check email verification
    if (!user.verified) {
      return NextResponse.json({ 
        error: "Please verify your email before logging in" 
      }, { status: 401 })
    }

    // Check age requirement (18+)
    if (user.dateOfBirth) {
      const age = new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear()
      if (age < 18) {
        return NextResponse.json({ 
          error: "You must be 18 or older to use this service" 
        }, { status: 403 })
      }
    }

    // Reset login attempts on successful login
    await user.resetLoginAttempts()

    await setSession({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      kycStatus: user.kycStatus,
      isPremium: user.isPremium,
      premiumTier: user.premiumTier
    })

    return NextResponse.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        kycStatus: user.kycStatus
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
