import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Payout } from '@/models/payout'
import { Affiliate } from '@/models/affiliate'
import { getAdminSession } from '@/lib/admin-auth'

export async function GET() {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const payouts = await Payout.find()
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 })

    return NextResponse.json(payouts)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch payouts' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { payoutId, status, rejectionReason, transactionId } = await request.json()

    await connectDB()
    const payout = await Payout.findById(payoutId).populate('userId', 'name email')
    
    if (!payout) {
      return NextResponse.json({ error: 'Payout not found' }, { status: 404 })
    }

    const updateData: any = { 
      status, 
      processedAt: new Date(),
      processedBy: session.id
    }

    if (status === 'rejected') {
      updateData.rejectionReason = rejectionReason
    } else if (status === 'paid') {
      updateData.transactionId = transactionId
      
      const affiliate = await Affiliate.findOne({ userId: payout.userId })
      if (affiliate) {
        affiliate.pendingEarnings -= payout.amount
        affiliate.paidEarnings += payout.amount
        await affiliate.save()
      }
    }

    await Payout.findByIdAndUpdate(payoutId, updateData)

    const { sendEmail } = await import('@/lib/email')
    const user = payout.userId as any
    
    if (status === 'paid') {
      await sendEmail(
        user.email,
        'Payout Processed',
        `<h2>💰 Payout Successful</h2><p>Hi ${user.name},</p><p>Your payout of ₹${payout.amount} has been processed.</p><p>Transaction ID: ${transactionId}</p>`
      )
    } else if (status === 'rejected') {
      await sendEmail(
        user.email,
        'Payout Rejected',
        `<h2>❌ Payout Rejected</h2><p>Hi ${user.name},</p><p>Your payout request of ₹${payout.amount} was rejected.</p><p>Reason: ${rejectionReason}</p>`
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update payout' }, { status: 500 })
  }
}
