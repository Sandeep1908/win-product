import { NextRequest, NextResponse } from "next/server"
import { createRazorpayOrder } from "@/lib/razorpay"
import { getSession } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import { User } from "@/models/user"
import { z } from "zod"

const createOrderSchema = z.object({
  amount: z.number().min(1).max(100000),
  currency: z.string().default("INR"),
  raffleId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  quantity: z.number().min(1).max(10)
})

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    
    // Validate input
    const validationResult = createOrderSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json({
        error: "Invalid input",
        details: validationResult.error.errors
      }, { status: 400 })
    }

    const { amount, currency, raffleId, quantity } = validationResult.data

    await connectDB()
    
    // Verify user exists and is verified
    const user = await User.findById(session.id)
    if (!user || !user.verified) {
      return NextResponse.json({ 
        error: "Account verification required" 
      }, { status: 403 })
    }

    // Check age requirement
    if (user.dateOfBirth) {
      const age = new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear()
      if (age < 18) {
        return NextResponse.json({ 
          error: "Must be 18 or older" 
        }, { status: 403 })
      }
    }

    // For high-value transactions, require KYC
    if (amount > 10000 && user.kycStatus !== 'verified') {
      return NextResponse.json({
        error: "KYC verification required for transactions above ₹10,000",
        kycRequired: true
      }, { status: 403 })
    }

    const order = await createRazorpayOrder(amount, currency, {
      raffleId,
      quantity,
      userId: session.id
    })
    
    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    })
  } catch (error) {
    console.error("Create order error:", error)
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }
}