import { cookies } from "next/headers"

export interface UserPayload {
  id: string
  email: string
  name: string
  role: "user" | "admin"
  kycStatus?: string
  isPremium?: boolean
  premiumTier?: string
}

// Server-side session check using cookie parsing
export async function getSession(): Promise<UserPayload | null> {
  try {
    const cookieStore = await cookies()
    const sessionData = cookieStore.get("user-session")?.value
    if (!sessionData) return null

    // Parse the base64 encoded session data
    const decoded = Buffer.from(sessionData, "base64").toString("utf-8")
    return JSON.parse(decoded) as UserPayload
  } catch {
    return null
  }
}

export async function setSession(user: UserPayload): Promise<void> {
  const cookieStore = await cookies()
  // Store session data as base64 encoded JSON
  const sessionData = Buffer.from(JSON.stringify(user)).toString("base64")
  cookieStore.set("user-session", sessionData, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  })
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete("user-session")
  cookieStore.delete("auth-token")
}

// For API routes - simple token generation
export function createSimpleToken(payload: UserPayload): string {
  const data = JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
  return Buffer.from(data).toString("base64")
}

export function verifySimpleToken(token: string): UserPayload | null {
  try {
    const data = JSON.parse(Buffer.from(token, "base64").toString("utf-8"))
    if (data.exp < Date.now()) return null
    return { id: data.id, email: data.email, name: data.name, role: data.role }
  } catch {
    return null
  }
}

// JWT token verification (for API client compatibility)
export function verifyToken(token: string): { userId: string } | null {
  try {
    const data = JSON.parse(Buffer.from(token, "base64").toString("utf-8"))
    if (data.exp < Date.now()) return null
    return { userId: data.id }
  } catch {
    return null
  }
}
