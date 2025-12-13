"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function EditRafflePage() {
  const router = useRouter()
  const params = useParams()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState<string | null>(null)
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



  useEffect(() => {
    fetchRaffle()
  }, [params.id])

  const fetchRaffle = async () => {
    try {
      const res = await fetch(`/api/admin/raffles/${params.id}`)
      console.log('API Response:', res.status, res.statusText)
      
      if (res.ok) {
        const data = await res.json()
        const raffle = data.raffle
        console.log('Fetched raffle data:', raffle)
        setFormData({
          title: raffle.title || "",
          description: raffle.description || "",
          prize: raffle.prize || "",
          prizeImage: raffle.prizeImage || "",
          ticketPrice: Number(raffle.ticketPrice) || 99,
          totalTickets: Number(raffle.totalTickets) || 1000,
          drawDate: raffle.drawDate ? new Date(raffle.drawDate).toISOString().slice(0, 16) : "",
          featured: Boolean(raffle.featured),
          requiresQuiz: raffle.requiresQuiz !== false
        })
      } else {
        const errorData = await res.json()
        console.error('Failed to fetch raffle:', res.status, errorData)
        alert(`Raffle not found: ${errorData.error || 'Unknown error'}`)
        router.push('/admin/raffles')
      }
    } catch (error) {
      console.error("Failed to fetch raffle:", error)
      alert('Failed to fetch raffle data')
      router.push('/admin/raffles')
    } finally {
      setFetching(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`/api/admin/raffles/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        router.push("/admin/raffles")
      } else {
        const errorData = await response.json()
        alert(`Failed to update raffle: ${errorData.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error("Update raffle error:", error)
      alert("Failed to update raffle")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (fetching) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-2" />
          <div className="h-4 bg-muted rounded w-96" />
        </div>
        <div className="h-96 bg-muted animate-pulse rounded-lg" />
      </div>
    )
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
          <h1 className="text-3xl font-bold">Edit Raffle</h1>
          <p className="text-muted-foreground">Update raffle details</p>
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
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prize">Prize</Label>
                <Input
                  id="prize"
                  value={formData.prize}
                  onChange={(e) => handleChange("prize", e.target.value)}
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
                {loading ? "Updating..." : "Update Raffle"}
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