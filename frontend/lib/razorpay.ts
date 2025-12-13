import crypto from "crypto"

// Server-side Razorpay instance
let razorpay: any = null
if (typeof window === "undefined") {
  const Razorpay = require("razorpay")
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  })
}

export { razorpay }

export function generateTicketNumber(raffleId: string, index: number): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const randomPart = crypto.randomBytes(2).toString("hex").toUpperCase()
  return `${raffleId.slice(-4).toUpperCase()}-${timestamp}-${randomPart}-${String(index).padStart(3, "0")}`
}

export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
  const body = `${orderId}|${paymentId}`
  const expectedSignature = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(body).digest("hex")
  return expectedSignature === signature
}

export function pickRandomWinner(ticketIds: string[]): string {
  // Use cryptographically secure random number generation
  const randomBytes = crypto.randomBytes(4)
  const randomValue = randomBytes.readUInt32BE(0)
  const winnerIndex = randomValue % ticketIds.length
  return ticketIds[winnerIndex]
}

export async function loadRazorpay() {
  return new Promise((resolve) => {
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export async function createRazorpayOrder(amount: number, currency = "INR") {
  if (!razorpay) {
    throw new Error("Razorpay not initialized on server")
  }
  const order = await razorpay.orders.create({
    amount: amount * 100, // Convert to paise
    currency,
    receipt: `receipt_${Date.now()}`,
  })
  return order
}

export function getRazorpayKey() {
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
}
