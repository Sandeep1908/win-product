"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, Loader2 } from "lucide-react"

export default function CreateRafflePage() {
  const [loading, setLoading] = useState(false)
  const [featured, setFeatured] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    try {
      const res = await fetch("/api/admin/raffles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.get("title"),
          description: formData.get("description"),
          prize: formData.get("prize"),
          prizeImage: formData.get("prizeImage"),
          ticketPrice: Number.parseFloat(formData.get("ticketPrice") as string),
          totalTickets: Number.parseInt(formData.get("totalTickets") as string),
          drawDate: formData.get("drawDate"),
          featured,
        }),
      })

      const data = await res.json()

      if (res.ok) {
        toast({
          title: "Raffle Created!",
          description: "The raffle has been created successfully.",
        })
        router.push("/admin/raffles")
      } else {
        throw new Error(data.error || "Failed to create raffle")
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
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/raffles"
          className="mb-4 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Raffles
        </Link>
        <h1 className="text-3xl font-bold">Create Raffle</h1>
        <p className="mt-1 text-muted-foreground">Set up a new raffle for your users</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Raffle Details</CardTitle>
          <CardDescription>Enter the details for the new raffle</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="iPhone 15 Pro Max Giveaway" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prize">Prize Name</Label>
                <Input id="prize" name="prize" placeholder="iPhone 15 Pro Max 256GB" required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe the prize and raffle details..."
                rows={4}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prizeImage">Prize Image URL</Label>
              <Input
                id="prizeImage"
                name="prizeImage"
                type="url"
                placeholder="https://example.com/image.jpg"
                required
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="ticketPrice">Ticket Price (INR)</Label>
                <Input id="ticketPrice" name="ticketPrice" type="number" min="1" placeholder="99" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="totalTickets">Total Tickets</Label>
                <Input id="totalTickets" name="totalTickets" type="number" min="1" placeholder="1000" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="drawDate">Draw Date</Label>
                <Input id="drawDate" name="drawDate" type="datetime-local" required />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Switch id="featured" checked={featured} onCheckedChange={setFeatured} />
              <Label htmlFor="featured">Featured Raffle</Label>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Raffle"
                )}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/admin/raffles">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
