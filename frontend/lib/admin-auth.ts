import { cookies } from "next/headers"

export interface AdminPayload {
  id: string
  email: string
  name: string
  role: "admin" | "superadmin"
}

export async function getAdminSession(): Promise<AdminPayload | null> {
  try {
    const cookieStore = await cookies()
    const sessionData = cookieStore.get("admin-session")?.value
    if (!sessionData) return null

    const decoded = Buffer.from(sessionData, "base64").toString("utf-8")
    return JSON.parse(decoded) as AdminPayload
  } catch {
    return null
  }
}

export async function setAdminSession(admin: AdminPayload): Promise<void> {
  const cookieStore = await cookies()
  const sessionData = Buffer.from(JSON.stringify(admin)).toString("base64")
  cookieStore.set("admin-session", sessionData, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24, // 24 hours
    path: "/",
  })
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete("admin-session")
  cookieStore.delete("admin-token")
}

export function createAdminToken(payload: AdminPayload): string {
  const data = JSON.stringify({ ...payload, exp: Date.now() + 24 * 60 * 60 * 1000 })
  return Buffer.from(data).toString("base64")
}

export function verifyAdminToken(token: string): AdminPayload | null {
  try {
    const data = JSON.parse(Buffer.from(token, "base64").toString("utf-8"))
    if (data.exp < Date.now()) return null
    return { id: data.id, email: data.email, name: data.name, role: data.role }
  } catch {
    return null
  }
}
