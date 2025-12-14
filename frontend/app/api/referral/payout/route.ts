import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Affiliate } from "@/models/affiliate"
import { Payout } from "@/models/payout"
import { User } from "@/models/user"
import { getSession } from "@/lib/auth"
import { createAdminNotification } from "@/lib/admin-notifications"

const MIN_PAYOUT_AMOUNT = 100

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { amount } = await request.json()

    if (!amount || amount < MIN_PAYOUT_AMOUNT) {
      return NextResponse.json({ 
        error: `Minimum payout amount is ₹${MIN_PAYOUT_AMOUNT}` 
      }, { status: 400 })
    }

    await connectDB()

    const affiliate = await Affiliate.findOne({ userId: session.id })
    if (!affiliate) {
      return NextResponse.json({ error: "Affiliate account not found" }, { status: 404 })
    }

    if (affiliate.pendingEarnings < amount) {
      return NextResponse.json({ 
        error: `Insufficient balance. Available: ₹${affiliate.pendingEarnings}` 
      }, { status: 400 })
    }

    // Check for pending payout requests
    const existingPayout = await Payout.findOne({ 
      userId: session.id, 
      status: 'pending' 
    })
    
    if (existingPayout) {
      return NextResponse.json({ 
        error: "You already have a pending payout request" 
      }, { status: 400 })
    }

    // Create payout request
    const payout = await Payout.create({
      userId: session.id,
      amount,
      status: 'pending'
    })

    // Update affiliate earnings
    affiliate.pendingEarnings -= amount
    await affiliate.save()

    // Send notification email and create admin notification
    try {
      const user = await User.findById(session.id)
      if (user) {
        const { sendEmail, emailTemplates } = await import('@/lib/email')
        await sendEmail(
          user.email,
          'Payout Request Received',
          emailTemplates.payoutRequest(user.name, amount)
        )
        
        // Notify admin
        await createAdminNotification(
          'payout',
          'New Payout Request',
          `${user.name} requested payout of ₹${amount}`,
          '/admin/payouts',
          { userId: session.id, amount, payoutId: payout._id }
        )
      }
    } catch (emailError) {
      console.error('Failed to send payout email:', emailError)
    }

    return NextResponse.json({ 
      message: "Payout request submitted successfully",
      amount,
      payoutId: payout._id,
      estimatedDays: "3-5 business days"
    })
  } catch (error) {
    console.error("Payout request error:", error)
    return NextResponse.json({ error: "Failed to process payout request" }, { status: 500 })
  }
}
