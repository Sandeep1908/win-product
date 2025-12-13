"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { formatDate, formatCurrency } from "@/lib/utils"
import { Trophy, Mail, Phone, MapPin, Package, CheckCircle, Clock, AlertCircle } from "lucide-react"

interface Winner {
  _id: string
  raffleId: {
    _id: string
    title: string
    prize: string
    prizeImage: string
  }
  userId: {
    _id: string
    name: string
    email: string
    phone?: string
  }
  ticketNumber: string
  wonAt: string
  prizeStatus: "pending" | "contacted" | "shipped" | "delivered"
  contactNotes?: string
  shippingAddress?: string
  trackingNumber?: string
}

export default function WinnersPage() {
  const [winners, setWinners] = useState<Winner[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedWinner, setSelectedWinner] = useState<Winner | null>(null)
  const [contactNotes, setContactNotes] = useState("")
  const [shippingAddress, setShippingAddress] = useState("")
  const [trackingNumber, setTrackingNumber] = useState("")

  useEffect(() => {
    fetchWinners()
  }, [])

  const fetchWinners = async () => {
    try {
      const response = await fetch("/api/admin/winners")
      if (response.ok) {
        const data = await response.json()
        setWinners(data.winners || [])
      }
    } catch (error) {
      console.error("Failed to fetch winners:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateWinnerStatus = async (winnerId: string, status: string, updates: any = {}) => {
    try {
      const response = await fetch(`/api/admin/winners/${winnerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prizeStatus: status, ...updates })
      })
      
      if (response.ok) {
        fetchWinners()
        setSelectedWinner(null)
        setContactNotes("")
        setShippingAddress("")
        setTrackingNumber("")
      }
    } catch (error) {
      console.error("Failed to update winner:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800"
      case "contacted": return "bg-blue-100 text-blue-800"
      case "shipped": return "bg-purple-100 text-purple-800"
      case "delivered": return "bg-green-100 text-green-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="h-4 w-4" />
      case "contacted": return <Mail className="h-4 w-4" />
      case "shipped": return <Package className="h-4 w-4" />
      case "delivered": return <CheckCircle className="h-4 w-4" />
      default: return <AlertCircle className="h-4 w-4" />
    }
  }

  if (loading) {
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
      <div>
        <h1 className="text-3xl font-bold">Winners Management</h1>
        <p className="mt-1 text-muted-foreground">
          Manage prize delivery and winner communications
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            All Winners ({winners.length})
          </CardTitle>
          <CardDescription>
            Track and manage prize delivery for all raffle winners
          </CardDescription>
        </CardHeader>
        <CardContent>
          {winners.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No winners yet</h3>
              <p className="text-muted-foreground">
                Winners will appear here after raffle draws are completed
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {winners.map((winner) => (
                <div
                  key={winner._id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium">{winner.raffleId.title}</h3>
                      <Badge className={getStatusColor(winner.prizeStatus)}>
                        {getStatusIcon(winner.prizeStatus)}
                        <span className="ml-1 capitalize">{winner.prizeStatus}</span>
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                      <div>
                        <span className="font-medium">Winner:</span> {winner.userId.name}
                      </div>
                      <div>
                        <span className="font-medium">Email:</span> {winner.userId.email}
                      </div>
                      <div>
                        <span className="font-medium">Prize:</span> {winner.raffleId.prize}
                      </div>
                      <div>
                        <span className="font-medium">Won:</span> {formatDate(winner.wonAt)}
                      </div>
                    </div>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setSelectedWinner(winner)
                          setContactNotes(winner.contactNotes || "")
                          setShippingAddress(winner.shippingAddress || "")
                          setTrackingNumber(winner.trackingNumber || "")
                        }}
                      >
                        Manage Prize
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Manage Prize Delivery</DialogTitle>
                        <DialogDescription>
                          Update winner contact and shipping information
                        </DialogDescription>
                      </DialogHeader>
                      
                      {selectedWinner && (
                        <div className="space-y-6">
                          {/* Winner Info */}
                          <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                            <div>
                              <h4 className="font-medium mb-2">Winner Details</h4>
                              <div className="space-y-1 text-sm">
                                <div className="flex items-center gap-2">
                                  <Mail className="h-4 w-4" />
                                  {selectedWinner.userId.name}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Mail className="h-4 w-4" />
                                  {selectedWinner.userId.email}
                                </div>
                                {selectedWinner.userId.phone && (
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4" />
                                    {selectedWinner.userId.phone}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">Prize Details</h4>
                              <div className="space-y-1 text-sm">
                                <div>{selectedWinner.raffleId.title}</div>
                                <div className="font-medium text-primary">{selectedWinner.raffleId.prize}</div>
                                <div>Ticket: {selectedWinner.ticketNumber}</div>
                                <div>Won: {formatDate(selectedWinner.wonAt)}</div>
                              </div>
                            </div>
                          </div>

                          {/* Status Update */}
                          <div className="space-y-4">
                            <div>
                              <label className="text-sm font-medium">Contact Notes</label>
                              <Textarea
                                value={contactNotes}
                                onChange={(e) => setContactNotes(e.target.value)}
                                placeholder="Add notes about winner contact..."
                                className="mt-1"
                              />
                            </div>

                            <div>
                              <label className="text-sm font-medium">Shipping Address</label>
                              <Textarea
                                value={shippingAddress}
                                onChange={(e) => setShippingAddress(e.target.value)}
                                placeholder="Enter winner's shipping address..."
                                className="mt-1"
                              />
                            </div>

                            <div>
                              <label className="text-sm font-medium">Tracking Number</label>
                              <Input
                                value={trackingNumber}
                                onChange={(e) => setTrackingNumber(e.target.value)}
                                placeholder="Enter shipping tracking number..."
                                className="mt-1"
                              />
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-2 flex-wrap">
                            <Button
                              size="sm"
                              variant={selectedWinner.prizeStatus === "contacted" ? "default" : "outline"}
                              onClick={() => updateWinnerStatus(selectedWinner._id, "contacted", {
                                contactNotes
                              })}
                            >
                              Mark as Contacted
                            </Button>
                            <Button
                              size="sm"
                              variant={selectedWinner.prizeStatus === "shipped" ? "default" : "outline"}
                              onClick={() => updateWinnerStatus(selectedWinner._id, "shipped", {
                                contactNotes,
                                shippingAddress,
                                trackingNumber
                              })}
                            >
                              Mark as Shipped
                            </Button>
                            <Button
                              size="sm"
                              variant={selectedWinner.prizeStatus === "delivered" ? "default" : "outline"}
                              onClick={() => updateWinnerStatus(selectedWinner._id, "delivered", {
                                contactNotes,
                                shippingAddress,
                                trackingNumber
                              })}
                            >
                              Mark as Delivered
                            </Button>
                          </div>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}