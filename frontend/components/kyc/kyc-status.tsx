"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react"

interface KYCStatus {
  status: 'not_submitted' | 'pending' | 'verified' | 'rejected'
  kyc?: any
}

export function KYCStatus() {
  const [kycStatus, setKycStatus] = useState<KYCStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchKYCStatus()
  }, [])

  const fetchKYCStatus = async () => {
    try {
      const response = await fetch('/api/kyc/status')
      const data = await response.json()
      setKycStatus(data)
    } catch (error) {
      console.error('Failed to fetch KYC status:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Loading...</div>

  const getStatusIcon = () => {
    switch (kycStatus?.status) {
      case 'verified': return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'pending': return <Clock className="h-5 w-5 text-yellow-500" />
      case 'rejected': return <XCircle className="h-5 w-5 text-red-500" />
      default: return <AlertCircle className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = () => {
    switch (kycStatus?.status) {
      case 'verified': return <Badge className="bg-green-100 text-green-800">Verified</Badge>
      case 'pending': return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case 'rejected': return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
      default: return <Badge className="bg-gray-100 text-gray-800">Not Submitted</Badge>
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          KYC Verification Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span>Status:</span>
            {getStatusBadge()}
          </div>
          
          {kycStatus?.status === 'pending' && (
            <p className="text-sm text-gray-600">
              Your KYC is under review. You'll be notified once verified.
            </p>
          )}
          
          {kycStatus?.status === 'verified' && (
            <p className="text-sm text-green-600">
              Your KYC is verified. You can participate in all raffles.
            </p>
          )}
          
          {kycStatus?.status === 'not_submitted' && (
            <p className="text-sm text-gray-600">
              Complete KYC to participate in high-value raffles (>₹10,000).
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}