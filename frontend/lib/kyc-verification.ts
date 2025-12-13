import { connectDB } from './db'
import { User } from '@/models/user'

export interface KYCData {
  panNumber: string
  aadhaarNumber: string
  address: string
  city: string
  state: string
  pincode: string
  documentImages?: {
    panCard?: string
    aadhaarFront?: string
    aadhaarBack?: string
  }
}

export interface KYCVerificationResult {
  success: boolean
  status: 'pending' | 'verified' | 'rejected'
  message: string
  errors?: string[]
}

export async function submitKYC(userId: string, kycData: KYCData): Promise<KYCVerificationResult> {
  try {
    await connectDB()
    
    const user = await User.findById(userId)
    if (!user) {
      return { success: false, status: 'rejected', message: 'User not found' }
    }

    // Check if KYC already submitted
    if (user.kycStatus === 'verified') {
      return { success: false, status: 'verified', message: 'KYC already verified' }
    }

    // Basic validation
    const errors = validateKYCData(kycData)
    if (errors.length > 0) {
      return { success: false, status: 'rejected', message: 'Validation failed', errors }
    }

    // Update user with KYC data
    await User.findByIdAndUpdate(userId, {
      kyc: {
        ...kycData,
        submittedAt: new Date(),
        status: 'pending'
      },
      kycStatus: 'pending'
    })

    // In production, integrate with actual KYC verification service
    // For now, auto-approve for demo purposes
    setTimeout(async () => {
      await User.findByIdAndUpdate(userId, {
        'kyc.status': 'verified',
        'kyc.verifiedAt': new Date(),
        kycStatus: 'verified'
      })
    }, 5000) // 5 second delay for demo

    return { 
      success: true, 
      status: 'pending', 
      message: 'KYC submitted successfully. Verification in progress.' 
    }
  } catch (error) {
    console.error('KYC submission error:', error)
    return { 
      success: false, 
      status: 'rejected', 
      message: 'Failed to submit KYC. Please try again.' 
    }
  }
}

function validateKYCData(data: KYCData): string[] {
  const errors: string[] = []

  // PAN validation
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(data.panNumber)) {
    errors.push('Invalid PAN number format')
  }

  // Aadhaar validation
  if (!/^[0-9]{12}$/.test(data.aadhaarNumber)) {
    errors.push('Invalid Aadhaar number format')
  }

  // Aadhaar checksum validation (Verhoeff algorithm)
  if (!verifyAadhaarChecksum(data.aadhaarNumber)) {
    errors.push('Invalid Aadhaar number checksum')
  }

  return errors
}

function verifyAadhaarChecksum(aadhaar: string): boolean {
  const d = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
  ]

  const p = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
  ]

  let c = 0
  const myArray = aadhaar.split('').reverse()

  for (let i = 0; i < myArray.length; i++) {
    c = d[c][p[((i + 1) % 8)][parseInt(myArray[i])]]
  }

  return c === 0
}

export async function getKYCStatus(userId: string) {
  try {
    await connectDB()
    const user = await User.findById(userId).select('kycStatus kyc')
    
    if (!user) {
      return { status: 'not_found' }
    }

    return {
      status: user.kycStatus || 'not_submitted',
      kyc: user.kyc
    }
  } catch (error) {
    console.error('Get KYC status error:', error)
    return { status: 'error' }
  }
}