"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Shield,
  LayoutDashboard,
  Gift,
  Users,
  Trophy,
  TrendingUp,
  FileText,
  Settings,
  LogOut,
  HelpCircle,
  Play,
  CheckCircle,
  DollarSign,
  MessageSquare,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { AdminNotificationBell } from "@/components/admin/notification-bell"

interface AdminSidebarProps {
  admin: {
    name: string
    email: string
    role: string
  }
}

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Raffles", href: "/admin/raffles", icon: Gift },
  { name: "Live Draws", href: "/admin/live-draws", icon: Play },
  { name: "Quizzes", href: "/admin/quizzes", icon: HelpCircle },
  { name: "KYC Requests", href: "/admin/kyc", icon: CheckCircle },
  { name: "Payouts", href: "/admin/payouts", icon: DollarSign },
  { name: "Testimonials", href: "/admin/testimonials", icon: MessageSquare },
  { name: "Analytics", href: "/admin/analytics", icon: TrendingUp },
  { name: "Reports", href: "/admin/reports", icon: FileText },
  { name: "Winners", href: "/admin/winners", icon: Trophy },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Tools", href: "/admin/tools", icon: Settings },
]

export function AdminSidebar({ admin }: AdminSidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-border bg-card lg:block">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-border px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
            <Shield className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <span className="text-lg font-bold">WinSphere</span>
            <p className="text-xs text-muted-foreground">Admin Panel</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        {/* Admin Info */}
        <div className="border-t border-border p-4">
          <div className="mb-4 flex items-center justify-between">
            <AdminNotificationBell />
          </div>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-medium">{admin.name}</p>
              <p className="truncate text-xs text-muted-foreground capitalize">{admin.role}</p>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full bg-transparent"
            onClick={async () => {
              await fetch('/api/admin/logout', { method: 'POST' })
              window.location.href = '/admin/login'
            }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </aside>
  )
}
