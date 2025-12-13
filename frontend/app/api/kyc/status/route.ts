import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getKYCStatus } from '@/lib/kyc-verification'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const result = await getKYCStatus(session.id)
    
    return NextResponse.json(result)
  } catch (error) {
    console.error('Get KYC status error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}