import { NextResponse } from 'next/server'

const TERMS_AND_CONDITIONS = `
# Terms and Conditions - WinSphere

## 1. Acceptance of Terms
By accessing and using WinSphere, you accept and agree to be bound by these Terms and Conditions.

## 2. Eligibility
- You must be at least 18 years of age
- You must be a resident of India
- You must not be a resident of states where lotteries are prohibited (Assam, Odisha, Telangana, Andhra Pradesh, Tamil Nadu)
- You must complete KYC verification for prizes above ₹10,000

## 3. Account Registration
- Provide accurate and complete information
- Maintain the security of your account credentials
- Accept responsibility for all activities under your account

## 4. Raffle Participation
- Purchase tickets or earn through quiz completion
- Each ticket provides one entry into the raffle
- Winners are selected through cryptographically secure random selection
- Prize distribution subject to verification and compliance

## 5. Payments and Refunds
- All payments processed through Razorpay
- GST applicable as per Indian tax laws
- Refunds only in case of cancelled raffles
- TDS deducted as per Income Tax Act Section 194B

## 6. Privacy and Data Protection
- Personal information collected for service provision
- KYC data stored securely and used only for verification
- Data sharing limited to legal requirements

## 7. Prohibited Activities
- Multiple accounts per person
- Fraudulent payment methods
- Manipulation of quiz systems
- Violation of applicable laws

## 8. Limitation of Liability
WinSphere's liability is limited to the amount paid for tickets.

## 9. Governing Law
These terms are governed by Indian law and subject to Bangalore jurisdiction.

Last updated: ${new Date().toLocaleDateString('en-IN')}
`

const PRIVACY_POLICY = `
# Privacy Policy - WinSphere

## Information We Collect
- Personal details (name, email, phone, address)
- KYC documents (PAN, Aadhaar)
- Payment information
- Usage analytics

## How We Use Information
- Service provision and account management
- Legal compliance and verification
- Communication about services
- Fraud prevention and security

## Data Sharing
- Payment processors (Razorpay)
- Government authorities (when legally required)
- Service providers (with data protection agreements)

## Data Security
- Encryption of sensitive data
- Secure storage and transmission
- Regular security audits
- Access controls and monitoring

## Your Rights
- Access your personal data
- Correct inaccurate information
- Request data deletion (subject to legal requirements)
- Withdraw consent where applicable

## Contact Information
For privacy concerns: privacy@winsphere.in

Last updated: ${new Date().toLocaleDateString('en-IN')}
`

const REFUND_POLICY = `
# Refund Policy - WinSphere

## Refund Eligibility
- Raffle cancellation by WinSphere
- Technical errors in payment processing
- Duplicate payments

## Non-Refundable Situations
- Change of mind after ticket purchase
- Failure to win a prize
- Account suspension due to policy violations

## Refund Process
- Request within 7 days of eligible event
- Refunds processed within 5-7 business days
- Original payment method used for refunds

## TDS and Refunds
- TDS deducted amounts are non-refundable
- Refunds subject to applicable taxes

## Contact for Refunds
Email: refunds@winsphere.in
Phone: +91-80-1234-5678

Last updated: ${new Date().toLocaleDateString('en-IN')}
`

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')

  switch (type) {
    case 'terms':
      return NextResponse.json({
        title: 'Terms and Conditions',
        content: TERMS_AND_CONDITIONS,
        lastUpdated: new Date().toISOString()
      })
    
    case 'privacy':
      return NextResponse.json({
        title: 'Privacy Policy',
        content: PRIVACY_POLICY,
        lastUpdated: new Date().toISOString()
      })
    
    case 'refund':
      return NextResponse.json({
        title: 'Refund Policy',
        content: REFUND_POLICY,
        lastUpdated: new Date().toISOString()
      })
    
    default:
      return NextResponse.json({
        error: 'Invalid document type',
        available: ['terms', 'privacy', 'refund']
      }, { status: 400 })
  }
}