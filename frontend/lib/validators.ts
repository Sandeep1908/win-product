import { z } from "zod"

// Sanitization helper
export function sanitizeString(str: string): string {
  return str.replace(/<[^>]*>/g, '').trim()
}

// Indian states where lotteries are banned
const BANNED_STATES = ['assam', 'odisha', 'telangana', 'andhra pradesh', 'tamil nadu']

export const createRaffleSchema = z.object({
  title: z.string().min(5).max(100).transform(sanitizeString),
  description: z.string().min(20).max(1000).transform(sanitizeString),
  prize: z.string().min(3).max(100).transform(sanitizeString),
  prizeImage: z.string().url(),
  ticketPrice: z.number().min(1).max(10000),
  totalTickets: z.number().min(10).max(100000),
  drawDate: z.string().datetime(),
  featured: z.boolean().default(false),
})

export const purchaseTicketSchema = z.object({
  raffleId: z.string().min(1).regex(/^[0-9a-fA-F]{24}$/, "Invalid raffle ID"),
  quantity: z.number().min(1).max(10),
})

export const registerSchema = z.object({
  name: z.string().min(2).max(50).transform(sanitizeString),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, "Password must contain uppercase, lowercase, number and special character"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian phone number"),
  dateOfBirth: z.string().datetime().refine((date) => {
    const age = new Date().getFullYear() - new Date(date).getFullYear()
    return age >= 18
  }, "Must be 18 or older"),
  state: z.string().min(2).max(50).toLowerCase().refine((state) => {
    return !BANNED_STATES.includes(state)
  }, "Lottery participation not allowed in your state"),
  acceptTerms: z.boolean().refine(val => val === true, "Must accept terms and conditions")
})

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(50).transform(sanitizeString).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/).optional(),
  avatar: z.string().url().optional(),
})

export const kycSchema = z.object({
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number"),
  aadhaarNumber: z.string().regex(/^[0-9]{12}$/, "Invalid Aadhaar number"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  address: z.string().min(10).max(200).transform(sanitizeString),
  city: z.string().min(2).max(50).transform(sanitizeString),
  state: z.string().min(2).max(50).transform(sanitizeString),
  pincode: z.string().regex(/^[0-9]{6}$/, "Invalid pincode")
})

export const contactSchema = z.object({
  name: z.string().min(2).max(50).transform(sanitizeString),
  email: z.string().email(),
  subject: z.string().min(5).max(100).transform(sanitizeString),
  message: z.string().min(10).max(1000).transform(sanitizeString)
})
