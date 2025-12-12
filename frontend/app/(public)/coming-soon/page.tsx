"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Trophy, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function ComingSoonPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })

      if (res.ok) {
        toast({
          title: "You're on the list!",
          description: "We'll notify you when we launch.",
        })
        setEmail("")
      } else {
        const data = await res.json()
        throw new Error(data.error || "Failed to subscribe")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary">
          <Trophy className="h-10 w-10 text-primary-foreground" />
        </div>
        <h1 className="mb-4 text-4xl font-bold text-foreground">Coming Soon</h1>
        <p className="mb-8 text-lg text-muted-foreground">
          WinSphere is launching soon! Be the first to know when we go live and get exclusive early access to amazing
          raffles.
        </p>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="flex-1"
          />
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Notify Me"}
          </Button>
        </form>

        <p className="mt-4 text-sm text-muted-foreground">No spam, just launch updates.</p>
      </div>
    </div>
  )
}
