import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';

/**
 * Validation Schemas using Zod
 */

export const registerSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 
    'Password must contain uppercase, lowercase, and number'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number'),
  state: z.string().optional()
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const createRaffleSchema = z.object({
  title: z.string().min(5).max(100),
  description: z.string().min(20).max(1000),
  prize: z.string().min(3).max(100),
  prizeImage: z.string().url(),
  ticketPrice: z.number().min(1).max(10000),
  totalTickets: z.number().min(10).max(100000),
  drawDate: z.string().datetime(),
  featured: z.boolean().default(false)
});

export const purchaseTicketSchema = z.object({
  raffleId: z.string().min(1),
  quantity: z.number().min(1).max(10)
});

/**
 * Validation Middleware Factory
 */
export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors
        });
      }
      next(error);
    }
  };
};
