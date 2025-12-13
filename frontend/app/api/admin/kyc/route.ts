import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { KYC } from '@/models/kyc'
import { getAdminSession } from '@/lib/admin-auth'

export async function GET() {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const kycRequests = await KYC.find()
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 })

    return NextResponse.json(kycRequests)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch KYC requests' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { kycId, status, rejectionReason } = await request.json()

    await connectDB()
    const updateData: any = { status }
    
    if (status === 'verified') {
      updateData.verifiedAt = new Date()
      updateData.verifiedBy = session.id
    } else if (status === 'rejected') {
      updateData.rejectionReason = rejectionReason
    }

    const kyc = await KYC.findByIdAndUpdate(kycId, updateData, { new: true })
      .populate('userId', 'name email')

    if (kyc) {
      const { sendEmail, emailTemplates } = await import('@/lib/email')
      const user = kyc.userId as any
      
      if (status === 'verified') {
        await sendEmail(
          user.email,
          'KYC Verified',
          `<h2>✅ KYC Verification Successful</h2><p>Hi ${user.name},</p><p>Your KYC has been verified. You can now participate in all raffles.</p>`
        )
      } else if (status === 'rejected') {
        await sendEmail(
          user.email,
          'KYC Rejected',
          `<h2>❌ KYC Verification Failed</h2><p>Hi ${user.name},</p><p>Your KYC was rejected. Reason: ${rejectionReason}</p><p>Please resubmit with correct details.</p>`
        )
      }
    }

    return NextResponse.json(kyc)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update KYC' }, { status: 500 })
  }
}
