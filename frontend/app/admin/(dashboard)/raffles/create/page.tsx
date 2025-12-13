"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function CreateRafflePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    prize: "",
    prizeImage: "",
    ticketPrice: 99,
    totalTickets: 1000,
    drawDate: "",
    featured: false,
    requiresQuiz: true
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/admin/raffles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          status: "active",
          soldTickets: 0
        })
      })

      if (response.ok) {
        router.push("/admin/raffles")
      } else {
        alert("Failed to create raffle")
      }
    } catch (error) {
      console.error("Create raffle error:", error)
      alert("Failed to create raffle")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/admin/raffles">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Create New Raffle</h1>
          <p className="text-muted-foreground">Add a new raffle to the platform</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Raffle Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  placeholder="iPhone 15 Pro Max Giveaway"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prize">Prize</Label>
                <Input
                  id="prize"
                  value={formData.prize}
                  onChange={(e) => handleChange("prize", e.target.value)}
                  placeholder="iPhone 15 Pro Max 256GB"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Win the latest iPhone 15 Pro Max..."
                rows={3}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prizeImage">Prize Image URL</Label>
                <Input
                  id="prizeImage"
                  value={formData.prizeImage}
                  onChange={(e) => handleChange("prizeImage", e.target.value)}
                  placeholder="/iphone-15-pro-max.png"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ticketPrice">Ticket Price (₹)</Label>
                <Input
                  id="ticketPrice"
                  type="number"
                  value={formData.ticketPrice}
                  onChange={(e) => handleChange("ticketPrice", parseInt(e.target.value))}
                  min="0"
                  placeholder="99"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="totalTickets">Total Tickets</Label>
              <Input
                id="totalTickets"
                type="number"
                value={formData.totalTickets}
                onChange={(e) => handleChange("totalTickets", parseInt(e.target.value))}
                min="1"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="drawDate">Draw Date</Label>
              <Input
                id="drawDate"
                type="datetime-local"
                value={formData.drawDate}
                onChange={(e) => handleChange("drawDate", e.target.value)}
                required
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <Label>Featured Raffle</Label>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.featured}
                    onCheckedChange={(checked) => handleChange("featured", checked)}
                  />
                  <span className="text-sm text-muted-foreground">
                    Show on homepage
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Requires Quiz</Label>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.requiresQuiz}
                    onCheckedChange={(checked) => handleChange("requiresQuiz", checked)}
                  />
                  <span className="text-sm text-muted-foreground">
                    Free entry via quiz
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Raffle"}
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