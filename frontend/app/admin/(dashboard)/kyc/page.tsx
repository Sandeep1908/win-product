"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CheckCircle, XCircle, Clock, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"

export default function AdminKYCPage() {
  const [kycRequests, setKycRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedKYC, setSelectedKYC] = useState<any>(null)
  const [rejectionReason, setRejectionReason] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    fetchKYCRequests()
  }, [])

  const fetchKYCRequests = async () => {
    try {
      const res = await fetch("/api/admin/kyc")
      if (res.ok) {
        const data = await res.json()
        setKycRequests(data)
      }
    } catch (error) {
      console.error("Failed to fetch KYC requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (kycId: string, status: string) => {
    try {
      const res = await fetch("/api/admin/kyc", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kycId, status, rejectionReason })
      })

      if (res.ok) {
        toast({ title: `KYC ${status}`, description: "User has been notified via email" })
        setSelectedKYC(null)
        setRejectionReason("")
        fetchKYCRequests()
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update KYC", variant: "destructive" })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Verified</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
      case "rejected":
        return <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>
    }
  }

  if (loading) return <div className="animate-pulse space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-24 bg-muted rounded" />)}</div>

  const pendingCount = kycRequests.filter(k => k.status === 'pending').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">KYC Management</h1>
          <p className="text-muted-foreground">{pendingCount} pending verification</p>
        </div>
      </div>

      <div className="grid gap-4">
        {kycRequests.map((kyc) => (
          <Card key={kyc._id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold">{kyc.userId?.name}</h3>
                    {getStatusBadge(kyc.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">{kyc.userId?.email}</p>
                  <p className="text-sm text-muted-foreground">Submitted: {formatDate(kyc.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setSelectedKYC(kyc)}>
                    <Eye className="h-4 w-4 mr-1" />View
                  </Button>
                  {kyc.status === 'pending' && (
                    <>
                      <Button size="sm" onClick={() => handleUpdateStatus(kyc._id, 'verified')}>
                        <CheckCircle className="h-4 w-4 mr-1" />Approve
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => setSelectedKYC(kyc)}>
                        <XCircle className="h-4 w-4 mr-1" />Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedKYC} onOpenChange={() => setSelectedKYC(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>KYC Details - {selectedKYC?.userId?.name}</DialogTitle>
          </DialogHeader>
          {selectedKYC && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">PAN Number</p>
                  <p className="text-sm text-muted-foreground">{selectedKYC.panNumber}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Aadhaar Number</p>
                  <p className="text-sm text-muted-foreground">{selectedKYC.aadhaarNumber}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Date of Birth</p>
                  <p className="text-sm text-muted-foreground">{formatDate(selectedKYC.dateOfBirth)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">City, State</p>
                  <p className="text-sm text-muted-foreground">{selectedKYC.city}, {selectedKYC.state}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm font-medium">Address</p>
                  <p className="text-sm text-muted-foreground">{selectedKYC.address}</p>
                </div>
              </div>

              {selectedKYC.status === 'pending' && (
                <div className="space-y-3 pt-4 border-t">
                  <Textarea
                    placeholder="Rejection reason (if rejecting)"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button className="flex-1" onClick={() => handleUpdateStatus(selectedKYC._id, 'verified')}>
                      <CheckCircle className="h-4 w-4 mr-1" />Approve
                    </Button>
                    <Button 
                      variant="destructive" 
                      className="flex-1" 
                      onClick={() => handleUpdateStatus(selectedKYC._id, 'rejected')}
                      disabled={!rejectionReason}
                    >
                      <XCircle className="h-4 w-4 mr-1" />Reject
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
