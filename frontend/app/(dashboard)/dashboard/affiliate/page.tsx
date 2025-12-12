"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Copy, Users, DollarSign, TrendingUp, Share2, Check } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function AffiliatePage() {
  const [loading, setLoading] = useState(true)
  const [affiliateData, setAffiliateData] = useState<any>(null)
  const [copied, setCopied] = useState(false)
  const [enrolling, setEnrolling] = useState(false)

  useEffect(() => {
    fetchAffiliateData()
  }, [])

  const fetchAffiliateData = async () => {
    try {
      const response = await fetch("/api/affiliate/profile")
      if (response.ok) {
        const data = await response.json()
        setAffiliateData(data)
      }
    } catch (error) {
      console.error("[v0] Failed to fetch affiliate data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async () => {
    setEnrolling(true)
    try {
      const response = await fetch("/api/affiliate/enroll", { method: "POST" })
      if (response.ok) {
        fetchAffiliateData()
      }
    } catch (error) {
      console.error("[v0] Failed to enroll:", error)
    } finally {
      setEnrolling(false)
    }
  }

  const copyReferralLink = () => {
    const link = `${window.location.origin}/register?ref=${affiliateData?.referralCode}`
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!affiliateData) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Affiliate Program</h1>
          <p className="text-muted-foreground">Earn money by referring users to WinSphere</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Join Our Affiliate Program</CardTitle>
            <CardDescription>Start earning commissions on referrals today</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <Users className="w-8 h-8 text-primary mx-auto mb-2" />
                <h3 className="font-semibold mb-1">Refer Users</h3>
                <p className="text-sm text-muted-foreground">Share your unique referral link</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <TrendingUp className="w-8 h-8 text-primary mx-auto mb-2" />
                <h3 className="font-semibold mb-1">Earn Commission</h3>
                <p className="text-sm text-muted-foreground">10% on premium subscriptions</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <DollarSign className="w-8 h-8 text-primary mx-auto mb-2" />
                <h3 className="font-semibold mb-1">Get Paid</h3>
                <p className="text-sm text-muted-foreground">Monthly payouts to your account</p>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="font-semibold mb-4">Program Benefits:</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  10% commission on all premium memberships
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  Real-time tracking of referrals and earnings
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  Marketing materials and support
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  Monthly payouts via UPI or bank transfer
                </li>
              </ul>
            </div>

            <Button onClick={handleEnroll} disabled={enrolling} className="w-full" size="lg">
              {enrolling ? "Enrolling..." : "Join Affiliate Program"}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const referralLink = `${typeof window !== "undefined" ? window.location.origin : ""}/register?ref=${affiliateData.referralCode}`

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Affiliate Dashboard</h1>
        <p className="text-muted-foreground">Track your referrals and earnings</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="w-4 h-4" />
              Total Referrals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{affiliateData.totalReferrals}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Total Earnings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{affiliateData.totalEarnings.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Pending Earnings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{affiliateData.pendingEarnings.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Commission Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{affiliateData.commissionRate}%</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Referral Link</CardTitle>
          <CardDescription>Share this link to start earning commissions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input value={referralLink} readOnly />
            <Button onClick={copyReferralLink} variant="outline" size="icon">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(referralLink)}`)}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share on Twitter
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`)
              }
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share on Facebook
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payout Details</CardTitle>
          <CardDescription>Configure where you want to receive your earnings</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div className="space-y-2">
              <Label>Account Type</Label>
              <Select defaultValue={affiliateData.payoutDetails?.accountType || "upi"}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="bank">Bank Account</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {affiliateData.payoutDetails?.accountType === "upi" ? (
              <div className="space-y-2">
                <Label>UPI ID</Label>
                <Input placeholder="yourname@upi" defaultValue={affiliateData.payoutDetails?.upiId} />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label>Account Number</Label>
                  <Input placeholder="1234567890" defaultValue={affiliateData.payoutDetails?.accountNumber} />
                </div>
                <div className="space-y-2">
                  <Label>IFSC Code</Label>
                  <Input placeholder="SBIN0001234" defaultValue={affiliateData.payoutDetails?.ifscCode} />
                </div>
              </>
            )}

            <Button type="submit">Save Payout Details</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
