import { NextRequest } from "next/server"

interface RateLimitStore {
  [key: string]: {
    count: number
    resetTime: number
  }
}

const store: RateLimitStore = {}

export function rateLimit(options: {
  windowMs: number
  maxRequests: number
}) {
  return (request: NextRequest) => {
    const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
    const now = Date.now()
    const windowStart = now - options.windowMs

    // Clean old entries
    Object.keys(store).forEach(key => {
      if (store[key].resetTime < windowStart) {
        delete store[key]
      }
    })

    if (!store[ip]) {
      store[ip] = {
        count: 1,
        resetTime: now + options.windowMs
      }
      return { success: true, remaining: options.maxRequests - 1 }
    }

    if (store[ip].resetTime < now) {
      store[ip] = {
        count: 1,
        resetTime: now + options.windowMs
      }
      return { success: true, remaining: options.maxRequests - 1 }
    }

    store[ip].count++

    if (store[ip].count > options.maxRequests) {
      return { 
        success: false, 
        remaining: 0,
        resetTime: store[ip].resetTime
      }
    }

    return { 
      success: true, 
      remaining: options.maxRequests - store[ip].count 
    }
  }
}

// Predefined rate limiters
export const paymentRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5 // 5 payment attempts per 15 minutes
})

export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 50 // 50 login attempts per 15 minutes (increased for development)
})

export const apiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100 // 100 API calls per minute
})