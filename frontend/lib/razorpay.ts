import Razorpay from "razorpay"
import crypto from "crypto"

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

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
