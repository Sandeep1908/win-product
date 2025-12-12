import type React from "react"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { getSession } from "@/lib/auth"

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={session} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
