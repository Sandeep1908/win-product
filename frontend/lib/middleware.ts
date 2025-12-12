import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getSession } from "./auth"

// Rate limiting store (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

export async function rateLimit(request: NextRequest, limit = 10, windowMs = 60000) {
  const ip = request.ip || request.headers.get("x-forwarded-for") || "unknown"
  const now = Date.now()
  const record = rateLimitStore.get(ip)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + windowMs })
    return null
  }

  if (record.count >= limit) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }

  record.count++
  return null
}

export async function requireAuth(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return session
}

export async function requireAdmin(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  return session
}

export function validateIndianPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone)
}

export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, "")
}
