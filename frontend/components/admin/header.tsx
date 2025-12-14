"use client"

import Link from "next/link"
import { useState } from "react"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { VisuallyHidden } from "@/components/ui/visually-hidden"
import { AdminNotificationBell } from "@/components/admin/notification-bell"
import { cn } from "@/lib/utils"
import { Shield, Menu, LayoutDashboard, Gift, Users, Trophy, FileText, Settings, LogOut } from "lucide-react"

interface AdminHeaderProps {
  admin: {
    name: string
    email: string
    role: string
  }
}

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Raffles", href: "/admin/raffles", icon: Gift },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Winners", href: "/admin/winners", icon: Trophy },
]

export function AdminHeader({ admin }: AdminHeaderProps) {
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
            <SheetTitle>Admin Navigation Menu</SheetTitle>
            <SheetDescription>Access admin panel navigation and settings</SheetDescription>
          </VisuallyHidden>
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center gap-2 border-b border-border px-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
                <Shield className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <span className="text-lg font-bold">WinSphere</span>
                <p className="text-xs text-muted-foreground">Admin Panel</p>
              </div>
            </div>

            <nav className="flex-1 space-y-1 p-4">
              {navigation.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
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

            <div className="border-t border-border p-4">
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
        </SheetContent>
      </Sheet>

      <Link href="/admin/dashboard" className="ml-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
          <Shield className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="font-bold">Admin</span>
      </Link>
      
      <div className="ml-auto">
        <AdminNotificationBell />
      </div>
    </header>
  )
}
