"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Trophy, LayoutDashboard, Ticket, Gift, User, LogOut, Home, Share2, Award, Shield, Brain } from "lucide-react"
import { Button } from "@/components/ui/button"
import { NotificationBell } from "@/components/notifications/notification-bell"

interface DashboardSidebarProps {
  user: {
    name: string
    email: string
    isPremium?: boolean
    premiumTier?: string
  }
}

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Free Quizzes", href: "/quizzes", icon: Brain },
  { name: "My Tickets", href: "/dashboard/tickets", icon: Ticket },
  { name: "My Winnings", href: "/dashboard/winnings", icon: Trophy },
  { name: "Achievements", href: "/dashboard/achievements", icon: Award },
  { name: "Referrals", href: "/dashboard/referrals", icon: Share2 },
  { name: "Social", href: "/social", icon: Gift },
  { name: "KYC", href: "/dashboard/kyc", icon: Shield },
  { name: "Profile", href: "/dashboard/profile", icon: User },
]

export function DashboardSidebar({ user }: DashboardSidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-border bg-card md:block">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-border px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
              <Trophy className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold">WinSphere</span>
          </div>
          <NotificationBell />
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href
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

        {/* User Section */}
        <div className="border-t border-border p-4">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              {user.isPremium && (
                <p className="truncate text-xs text-amber-600 font-medium mt-0.5">⭐ Premium Member</p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild className="flex-1 bg-transparent">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Home
              </Link>
            </Button>
            <form action="/api/auth/logout" method="POST" className="flex-1">
              <Button variant="outline" size="sm" type="submit" className="w-full bg-transparent">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </form>
          </div>
        </div>
      </div>
    </aside>
  )
}
