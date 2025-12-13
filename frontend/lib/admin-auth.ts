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
    const token = cookieStore.get("admin-token")?.value
    if (!token) return null

    return verifyAdminToken(token)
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

export function createAdminToken(payload: { adminId: string; email: string; role: string }): string {
  const data = JSON.stringify({ ...payload, exp: Date.now() + 24 * 60 * 60 * 1000 })
  return Buffer.from(data).toString("base64")
}

export function verifyAdminToken(token: string): AdminPayload | null {
  try {
    const data = JSON.parse(Buffer.from(token, "base64").toString("utf-8"))
    if (data.exp < Date.now()) return null
    return { id: data.adminId, email: data.email, name: data.name || "Admin", role: data.role }
  } catch {
    return null
  }
}
