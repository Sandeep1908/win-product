"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Users, Copy, Check, Gift, TrendingUp, Info } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function ReferralsPage() {
  const [referralCode, setReferralCode] = useState("")
  const [stats, setStats] = useState({
    totalReferrals: 0,
    totalEarnings: 0,
    pendingEarnings: 0
  })
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)
  const [requesting, setRequesting] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchReferralData()
  }, [])

  const fetchReferralData = async () => {
    try {
      const [codeRes, statsRes] = await Promise.all([
        fetch("/api/referral/generate", { method: "POST" }),
        fetch("/api/referral/stats")
      ])

      if (codeRes.ok) {
        const codeData = await codeRes.json()
        setReferralCode(codeData.referralCode)
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      }
    } catch (error) {
      console.error("Failed to fetch referral data:", error)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    const referralLink = `${window.location.origin}/register?ref=${referralCode}`
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    toast({
      title: "Copied!",
      description: "Referral link copied to clipboard"
    })
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePayout = async () => {
    setShowConfirmModal(false)
    setRequesting(true)
    try {
      const res = await fetch("/api/referral/payout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: stats.pendingEarnings })
      })

      const data = await res.json()

      if (res.ok) {
        toast({
          title: "Payout Requested!",
          description: `₹${data.amount} will be transferred to your account within 3-5 business days`
        })
        fetchReferralData()
      } else {
        throw new Error(data.error || "Payout request failed")
      }
    } catch (error) {
      toast({
        title: "Request Failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive"
      })
    } finally {
      setRequesting(false)
    }
  }

  if (loading) {
    return <div className="animate-pulse space-y-4">
      {[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-muted rounded-lg" />)}
    </div>
  }

  const referralLink = `${typeof window !== 'undefined' ? window.location.origin : ''}/register?ref=${referralCode}`

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Referral Program</h1>
        <p className="text-muted-foreground">Invite friends and earn rewards</p>
      </div>

      <Alert className="bg-blue-50 border-blue-200">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-900">
          <strong>Redemption Policy:</strong> You can redeem your earnings once you reach a minimum of ₹100. 
          Payouts are processed within 3-5 business days after approval.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalReferrals}</div>
            <p className="text-xs text-muted-foreground">Friends joined</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.totalEarnings}</div>
            <p className="text-xs text-muted-foreground">Commission earned</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.pendingEarnings}</div>
            <p className="text-xs text-muted-foreground">Awaiting payout</p>
          </CardContent>
        </Card>
      </div>

      {stats.pendingEarnings >= 100 && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-green-900">Ready for Payout</h3>
                <p className="text-sm text-green-700">You have ₹{stats.pendingEarnings} available to withdraw</p>
              </div>
              <Button onClick={() => setShowConfirmModal(true)} disabled={requesting}>
                {requesting ? "Processing..." : "Request Payout"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Your Referral Link</CardTitle>
          <CardDescription>Share this link with friends to earn rewards</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input value={referralLink} readOnly />
            <Button onClick={copyToClipboard} variant="outline">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>

          <div className="p-4 bg-primary/5 rounded-lg">
            <h3 className="font-semibold mb-2">How it works:</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• Share your referral link with friends</li>
              <li>• They sign up using your link</li>
              <li>• You earn commission when they purchase tickets</li>
              <li>• Track your earnings in real-time</li>
            </ul>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Join WinSphere and win amazing prizes! ${referralLink}`)}`)}
              className="flex-1"
            >
              Share on WhatsApp
            </Button>
            <Button 
              onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Join WinSphere and win amazing prizes! ${referralLink}`)}`)}
              variant="outline"
              className="flex-1"
            >
              Share on Twitter
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Payout Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to request a payout of ₹{stats.pendingEarnings}?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2 text-sm">
              <p><strong>Amount:</strong> ₹{stats.pendingEarnings}</p>
              <p><strong>Processing Time:</strong> 3-5 business days</p>
              <p><strong>Status:</strong> Will be pending admin approval</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmModal(false)}>
              Cancel
            </Button>
            <Button onClick={handlePayout} disabled={requesting}>
              {requesting ? "Processing..." : "Confirm Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
