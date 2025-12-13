export const GST_RATE = 0.18 // 18% GST

export function calculateGST(amount: number) {
  const baseAmount = amount / (1 + GST_RATE)
  const gstAmount = amount - baseAmount
  return {
    baseAmount: Math.round(baseAmount * 100) / 100,
    gstAmount: Math.round(gstAmount * 100) / 100,
    totalAmount: amount
  }
}

export function addGST(baseAmount: number) {
  const gstAmount = baseAmount * GST_RATE
  const totalAmount = baseAmount + gstAmount
  return {
    baseAmount,
    gstAmount: Math.round(gstAmount * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100
  }
}

export function generateGSTInvoice(transaction: any, user: any) {
  const gstDetails = calculateGST(transaction.amount)
  
  return {
    invoiceNumber: `INV-${Date.now()}`,
    date: new Date().toISOString(),
    customerDetails: {
      name: user.name,
      email: user.email,
      gstin: user.gstin || "N/A"
    },
    items: [{
      description: `Raffle Entry - ${transaction.raffleId}`,
      quantity: transaction.ticketCount || 1,
      rate: gstDetails.baseAmount,
      amount: gstDetails.baseAmount
    }],
    taxDetails: {
      cgst: gstDetails.gstAmount / 2,
      sgst: gstDetails.gstAmount / 2,
      igst: 0,
      totalTax: gstDetails.gstAmount
    },
    totalAmount: gstDetails.totalAmount
  }
}

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu"
]

export function validatePAN(pan: string): boolean {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
  return panRegex.test(pan)
}

export function validateGSTIN(gstin: string): boolean {
  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
  return gstinRegex.test(gstin)
}