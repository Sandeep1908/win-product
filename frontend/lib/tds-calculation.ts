export interface TDSCalculation {
  prizeValue: number
  tdsRate: number
  tdsAmount: number
  netAmount: number
  isApplicable: boolean
}

export interface TDSCertificate {
  certificateNumber: string
  financialYear: string
  deducteeDetails: {
    name: string
    pan: string
    address: string
  }
  deductorDetails: {
    name: string
    tan: string
    address: string
  }
  tdsDetails: {
    prizeValue: number
    tdsAmount: number
    dateOfDeduction: Date
  }
}

// TDS rates as per Indian Income Tax Act
const TDS_THRESHOLD = 10000 // ₹10,000
const TDS_RATE = 0.30 // 30% for prizes/winnings

export function calculateTDS(prizeValue: number): TDSCalculation {
  const isApplicable = prizeValue > TDS_THRESHOLD
  
  if (!isApplicable) {
    return {
      prizeValue,
      tdsRate: 0,
      tdsAmount: 0,
      netAmount: prizeValue,
      isApplicable: false
    }
  }

  const tdsAmount = Math.round(prizeValue * TDS_RATE)
  const netAmount = prizeValue - tdsAmount

  return {
    prizeValue,
    tdsRate: TDS_RATE,
    tdsAmount,
    netAmount,
    isApplicable: true
  }
}

export function generateTDSCertificate(
  winnerId: string,
  winnerDetails: {
    name: string
    pan: string
    address: string
  },
  tdsCalculation: TDSCalculation
): TDSCertificate {
  const currentYear = new Date().getFullYear()
  const financialYear = `${currentYear}-${(currentYear + 1).toString().slice(-2)}`
  
  return {
    certificateNumber: `TDS/${financialYear}/${winnerId.slice(-6).toUpperCase()}`,
    financialYear,
    deducteeDetails: winnerDetails,
    deductorDetails: {
      name: "WinSphere Technologies Pvt Ltd",
      tan: "BLRW12345D", // Replace with actual TAN
      address: "123 Tech Park, Bangalore, Karnataka 560001"
    },
    tdsDetails: {
      prizeValue: tdsCalculation.prizeValue,
      tdsAmount: tdsCalculation.tdsAmount,
      dateOfDeduction: new Date()
    }
  }
}

export function validatePAN(pan: string): boolean {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
  return panRegex.test(pan)
}

export function isTDSApplicable(prizeValue: number): boolean {
  return prizeValue > TDS_THRESHOLD
}

export function getTDSInfo() {
  return {
    threshold: TDS_THRESHOLD,
    rate: TDS_RATE,
    description: "TDS is applicable on prizes/winnings exceeding ₹10,000 as per Section 194B of Income Tax Act"
  }
}