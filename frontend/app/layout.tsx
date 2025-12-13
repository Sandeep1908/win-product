import type React from "react"
import type { Metadata } from "next"
import { Inter, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"
import { UserProvider } from "@/contexts/user-context"
import { MobileNav } from "@/components/layout/mobile-nav"

const _inter = Inter({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "WinSphere - Transparent Raffle Platform",
  description:
    "Win amazing prizes with WinSphere - the most transparent and fair raffle platform. Join thousands of winners today!",
  keywords: ["raffle", "lottery", "prizes", "win", "tickets", "WinSphere"],
  authors: [{ name: "WinSphere" }],
  openGraph: {
    title: "WinSphere - Transparent Raffle Platform",
    description: "Win amazing prizes with WinSphere",
    url: "https://rafflee.in",
    siteName: "WinSphere",
    type: "website",
  },
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <UserProvider>
          {children}
          <MobileNav />
          <Toaster />
        </UserProvider>
        <Analytics />
      </body>
    </html>
  )
}
