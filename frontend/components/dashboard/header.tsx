"use client"

import Link from "next/link"
import { useState } from "react"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { VisuallyHidden } from "@/components/ui/visually-hidden"
import { cn } from "@/lib/utils"
import { Trophy, Menu, LayoutDashboard, Ticket, Gift, User, Users, LogOut, Home } from "lucide-react"
import { NotificationBell } from "@/components/notifications/notification-bell"

interface DashboardHeaderProps {
  user: {
    name: string
    email: string
  }
}

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Tickets", href: "/dashboard/tickets", icon: Ticket },
  { name: "Referrals", href: "/dashboard/referrals", icon: Users },
  { name: "My Winnings", href: "/dashboard/winnings", icon: Gift },
  { name: "Profile", href: "/dashboard/profile", icon: User },
]

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center border-b border-border bg-background px-4 lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon">
            <Menu className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <VisuallyHidden>
            <SheetTitle>Navigation Menu</SheetTitle>
            <SheetDescription>Access dashboard navigation and user options</SheetDescription>
          </VisuallyHidden>
          <div className="flex h-full flex-col">
            {/* Logo */}
            <div className="flex h-16 items-center gap-2 border-b border-border px-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
                <Trophy className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">WinSphere</span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 p-4">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setOpen(false)}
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
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild className="flex-1 bg-transparent">
                  <Link href="/" onClick={() => setOpen(false)}>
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
        </SheetContent>
      </Sheet>

      <Link href="/dashboard" className="ml-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
          <Trophy className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="font-bold">WinSphere</span>
      </Link>
      
      <div className="ml-auto">
        <NotificationBell />
      </div>
    </header>
  )
}
