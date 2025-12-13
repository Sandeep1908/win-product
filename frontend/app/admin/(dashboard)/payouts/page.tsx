"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CheckCircle, XCircle, Clock, DollarSign } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { formatDate, formatCurrency } from "@/lib/utils"

export default function AdminPayoutsPage() {
  const [payouts, setPayouts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPayout, setSelectedPayout] = useState<any>(null)
  const [transactionId, setTransactionId] = useState("")
  const [rejectionReason, setRejectionReason] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    fetchPayouts()
  }, [])

  const fetchPayouts = async () => {
    try {
      const res = await fetch("/api/admin/payouts")
      if (res.ok) {
        const data = await res.json()
        setPayouts(data)
      }
    } catch (error) {
      console.error("Failed to fetch payouts:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (payoutId: string, status: string) => {
    try {
      const res = await fetch("/api/admin/payouts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payoutId, status, transactionId, rejectionReason })
      })

      if (res.ok) {
        toast({ title: `Payout ${status}`, description: "User has been notified via email" })
        setSelectedPayout(null)
        setTransactionId("")
        setRejectionReason("")
        fetchPayouts()
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update payout", variant: "destructive" })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Paid</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
      case "rejected":
        return <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>
    }
  }

  if (loading) return <div className="animate-pulse space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-24 bg-muted rounded" />)}</div>

  const pendingCount = payouts.filter(p => p.status === 'pending').length
  const totalPending = payouts.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Payout Management</h1>
          <p className="text-muted-foreground">{pendingCount} pending requests • {formatCurrency(totalPending)} total</p>
        </div>
      </div>

      <div className="grid gap-4">
        {payouts.map((payout) => (
          <Card key={payout._id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold">{payout.userId?.name}</h3>
                    {getStatusBadge(payout.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">{payout.userId?.email}</p>
                  <p className="text-sm text-muted-foreground">Requested: {formatDate(payout.requestedAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{formatCurrency(payout.amount)}</p>
                  {payout.status === 'pending' && (
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" onClick={() => setSelectedPayout(payout)}>
                        <DollarSign className="h-4 w-4 mr-1" />Process
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => { setSelectedPayout(payout); setRejectionReason("") }}>
                        <XCircle className="h-4 w-4 mr-1" />Reject
                      </Button>
                    </div>
                  )}
                  {payout.transactionId && (
                    <p className="text-xs text-muted-foreground mt-1">TXN: {payout.transactionId}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedPayout} onOpenChange={() => setSelectedPayout(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Payout - {formatCurrency(selectedPayout?.amount)}</DialogTitle>
          </DialogHeader>
          {selectedPayout && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium">User</p>
                <p className="text-sm text-muted-foreground">{selectedPayout.userId?.name} ({selectedPayout.userId?.email})</p>
              </div>
              
              <div className="space-y-3 pt-4 border-t">
                <Input
                  placeholder="Transaction ID (for approval)"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                />
                <Textarea
                  placeholder="Rejection reason (if rejecting)"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button 
                    className="flex-1" 
                    onClick={() => handleUpdateStatus(selectedPayout._id, 'paid')}
                    disabled={!transactionId}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />Mark as Paid
                  </Button>
                  <Button 
                    variant="destructive" 
                    className="flex-1" 
                    onClick={() => handleUpdateStatus(selectedPayout._id, 'rejected')}
                    disabled={!rejectionReason}
                  >
                    <XCircle className="h-4 w-4 mr-1" />Reject
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
