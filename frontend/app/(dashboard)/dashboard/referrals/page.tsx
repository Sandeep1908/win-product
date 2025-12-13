"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils"
import { Share2, Copy, Users, DollarSign } from "lucide-react"

export default function ReferralsPage() {
  const [referralCode, setReferralCode] = useState("")
  const [referralStats, setReferralStats] = useState({
    totalReferrals: 0,
    totalEarnings: 0,
    pendingEarnings: 0
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchReferralData()
  }, [])

  const fetchReferralData = async () => {
    try {
      const response = await fetch("/api/referral/stats")
      if (response.ok) {
        const data = await response.json()
        setReferralCode(data.referralCode || "")
        setReferralStats(data.stats)
      }
    } catch (error) {
      console.error("Failed to fetch referral data:", error)
    }
  }

  const generateReferralCode = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/referral/generate", { method: "POST" })
      if (response.ok) {
        const data = await response.json()
        setReferralCode(data.referralCode)
      }
    } catch (error) {
      console.error("Failed to generate referral code:", error)
    } finally {
      setLoading(false)
    }
  }

  const copyReferralLink = () => {
    const link = `${window.location.origin}/register?ref=${referralCode}`
    navigator.clipboard.writeText(link)
    alert("Referral link copied!")
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Referral Program</h1>
        <p className="mt-1 text-muted-foreground">
          Earn ₹50 for each friend who joins and makes their first purchase
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{referralStats.totalReferrals}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(referralStats.totalEarnings)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(referralStats.pendingEarnings)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Referral Code</CardTitle>
          <CardDescription>Share this code with friends to earn rewards</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {referralCode ? (
            <>
              <div className="flex items-center gap-2">
                <Input value={referralCode} readOnly className="font-mono text-lg" />
                <Button onClick={copyReferralLink} variant="outline">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium mb-2">Referral Link:</p>
                <code className="text-xs break-all">
                  {typeof window !== 'undefined' && `${window.location.origin}/register?ref=${referralCode}`}
                </code>
              </div>
            </>
          ) : (
            <Button onClick={generateReferralCode} disabled={loading}>
              {loading ? "Generating..." : "Generate Referral Code"}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}