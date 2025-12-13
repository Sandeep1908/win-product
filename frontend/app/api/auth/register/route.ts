import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { User } from "@/models/user"
import { Affiliate } from "@/models/affiliate"
import { Lead } from "@/models/lead"
import { sendVerificationEmail } from "@/lib/email-verification"
import crypto from "crypto"

export async function POST(request: Request) {
  try {
    const { name, email, password, referralCode } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 })
    }

    await connectDB()

    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 })
    }

    const verificationToken = crypto.randomBytes(32).toString("hex")

    let referredByUserId = null
    if (referralCode) {
      const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() })
      if (referrer) {
        referredByUserId = referrer._id
      }
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      verificationToken,
      referredBy: referredByUserId,
    })

    if (referredByUserId) {
      await Affiliate.findOneAndUpdate({ userId: referredByUserId }, { $inc: { totalReferrals: 1 } })

      await Lead.create({
        userId: user._id,
        source: "referral",
        metadata: {
          interests: [],
          contestsEntered: 0,
        },
        engagementScore: 5,
      })
    } else {
      await Lead.create({
        userId: user._id,
        source: "organic",
        metadata: {
          interests: [],
          contestsEntered: 0,
        },
        engagementScore: 0,
      })
    }

    // Send verification email
    try {
      await sendVerificationEmail(user.email, user.name, verificationToken)
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError)
    }

    return NextResponse.json(
      { message: "Registration successful. Please check your email to verify your account." },
      { status: 201 },
    )
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Registration failed" }, { status: 500 })
  }
}
