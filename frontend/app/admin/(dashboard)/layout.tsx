import type React from "react"
import { redirect } from "next/navigation"
import { getAdminSession } from "@/lib/admin-auth"
import { AdminSidebar } from "@/components/admin/sidebar"
import { AdminHeader } from "@/components/admin/header"

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getAdminSession()

  if (!session) {
    redirect("/admin/login")
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar admin={session} />
      <div className="flex flex-1 flex-col lg:pl-64">
        <AdminHeader admin={session} />
        <main className="flex-1 bg-secondary/20 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
