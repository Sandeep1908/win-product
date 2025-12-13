import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { kycSchema } from '@/lib/validators'
import { submitKYC } from '@/lib/kyc-verification'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    
    // Validate input
    const validationResult = kycSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json({
        error: 'Validation failed',
        details: validationResult.error.errors
      }, { status: 400 })
    }

    const result = await submitKYC(session.id, validationResult.data)
    
    if (!result.success) {
      return NextResponse.json({
        error: result.message,
        details: result.errors
      }, { status: 400 })
    }

    return NextResponse.json({
      message: result.message,
      status: result.status
    })
  } catch (error) {
    console.error('KYC submission error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}