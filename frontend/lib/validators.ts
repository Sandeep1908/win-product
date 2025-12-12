import { z } from "zod"

export const createRaffleSchema = z.object({
  title: z.string().min(5).max(100),
  description: z.string().min(20).max(1000),
  prize: z.string().min(3).max(100),
  prizeImage: z.string().url(),
  ticketPrice: z.number().min(1).max(10000),
  totalTickets: z.number().min(10).max(100000),
  drawDate: z.string().datetime(),
  featured: z.boolean().default(false),
})

export const purchaseTicketSchema = z.object({
  raffleId: z.string().min(1),
  quantity: z.number().min(1).max(10),
})

export const registerSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain uppercase, lowercase, and number"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian phone number"),
})

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/).optional(),
  avatar: z.string().url().optional(),
})
