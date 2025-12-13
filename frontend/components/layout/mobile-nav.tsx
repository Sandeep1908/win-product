"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Trophy, Ticket, User, Gift } from "lucide-react"
import { cn } from "@/lib/utils"
import { useUser } from "@/contexts/user-context"

export function MobileNav() {
  const pathname = usePathname()
  const { user } = useUser()

  const navItems = [
    { id: "home", icon: Home, label: "Home", href: "/" },
    { id: "raffles", icon: Trophy, label: "Raffles", href: "/raffles" },
    { id: "winners", icon: Gift, label: "Winners", href: "/winners" },
    { id: "tickets", icon: Ticket, label: "Tickets", href: user ? "/dashboard/tickets" : "/login" },
    { id: "profile", icon: User, label: user ? "Profile" : "Login", href: user ? "/dashboard/profile" : "/login" },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border md:hidden safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = 
            pathname === item.href || 
            (item.href !== "/" && item.id !== "profile" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all min-w-[60px]",
                isActive
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive && "scale-110")} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
