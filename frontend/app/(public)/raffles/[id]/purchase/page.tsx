"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Minus, Plus, CreditCard, Smartphone, User, CheckCircle, AlertCircle } from "lucide-react"
import { UPIPayment } from "@/components/payments/upi-payment"
import { loadRazorpay } from "@/lib/razorpay"
import { addGST } from "@/lib/gst-utils"
import { useUser } from "@/contexts/user-context"
import Link from "next/link"

export default function PurchasePage() {
  const params = useParams()
  const router = useRouter()
  const { user, loading: userLoading } = useUser()
  const [raffle, setRaffle] = useState<any>(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(false)
  const [upiOpen, setUpiOpen] = useState(false)
  const [paymentStep, setPaymentStep] = useState<'select' | 'processing' | 'success' | 'error'>('select')
  const [errorMessage, setErrorMessage] = useState('')
  const [priceInfo, setPriceInfo] = useState<any>(null)

  useEffect(() => {
    fetchRaffle()
  }, [params.id])

  const fetchRaffle = async () => {
    try {
      const response = await fetch(`/api/raffles/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setRaffle(data.raffle)
        // Fetch pricing info with premium discount
        fetchPriceInfo(data.raffle._id)
      }
    } catch (error) {
      console.error("Failed to fetch raffle:", error)
    }
  }

  const fetchPriceInfo = async (raffleId: string) => {
    try {
      const response = await fetch('/api/tickets/price-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ raffleId, quantity })
      })
      if (response.ok) {
        const data = await response.json()
        setPriceInfo(data)
      }
    } catch (error) {
      console.error('Failed to fetch price info:', error)
    }
  }

  const handleRazorpayPayment = async () => {
    setLoading(true)
    try {
      const razorpayLoaded = await loadRazorpay()
      if (!razorpayLoaded) {
        alert("Failed to load payment gateway")
        return
      }

      // Create transaction and order
      const orderResponse = await fetch("/api/tickets/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          raffleId: raffle._id, 
          quantity 
        }),
      })
      
      if (!orderResponse.ok) {
        const error = await orderResponse.json()
        alert(error.error || "Failed to create order")
        return
      }
      
      const orderData = await orderResponse.json()

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "WinSphere",
        description: `${quantity} tickets for ${raffle.title}`,
        order_id: orderData.orderId,
        handler: async (response: any) => {
          setPaymentStep('processing')
          try {
            // Verify payment
            const verifyResponse = await fetch("/api/tickets/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: orderData.orderId,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                transactionId: orderData.transactionId
              })
            })
            
            if (verifyResponse.ok) {
              const result = await verifyResponse.json()
              setPaymentStep('success')
              setTimeout(() => {
                router.push('/dashboard/tickets')
              }, 2000)
            } else {
              const error = await verifyResponse.json()
              setErrorMessage(error.error || 'Payment verification failed')
              setPaymentStep('error')
            }
          } catch (error) {
            setErrorMessage('Payment verification failed. Please contact support.')
            setPaymentStep('error')
          }
        },
        theme: { color: "#10b981" },
      }

      const razorpay = new (window as any).Razorpay(options)
      razorpay.open()
    } catch (error) {
      console.error("Payment error:", error)
      setErrorMessage('Payment failed. Please try again.')
      setPaymentStep('error')
    } finally {
      setLoading(false)
    }
  }

  if (userLoading || !raffle) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
        <div className="container py-12">
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader className="text-center">
                <User className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <CardTitle>Login Required</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <p className="text-muted-foreground">
                  You need to be logged in to purchase tickets for this raffle.
                </p>
                <div className="space-y-2">
                  <Button asChild className="w-full">
                    <Link href={`/login?redirect=${encodeURIComponent(window.location.pathname)}`}>
                      Login to Continue
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="w-full">
                    <Link href="/register">
                      Create New Account
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (paymentStep === 'processing') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
        <div className="container py-12">
          <div className="max-w-md mx-auto">
            <Card>
              <CardContent className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <h3 className="text-lg font-medium mb-2">Processing Payment</h3>
                <p className="text-muted-foreground">
                  Please wait while we verify your payment and create your tickets...
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (paymentStep === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
        <div className="container py-12">
          <div className="max-w-md mx-auto">
            <Card>
              <CardContent className="text-center py-12">
                <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
                <h3 className="text-lg font-medium mb-2">Payment Successful!</h3>
                <p className="text-muted-foreground mb-4">
                  Your {quantity} ticket{quantity > 1 ? 's' : ''} for {raffle.title} {quantity > 1 ? 'have' : 'has'} been added to your account.
                </p>
                <p className="text-sm text-muted-foreground">
                  Redirecting to your tickets...
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (paymentStep === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
        <div className="container py-12">
          <div className="max-w-md mx-auto">
            <Card>
              <CardContent className="text-center py-12">
                <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
                <h3 className="text-lg font-medium mb-2">Payment Failed</h3>
                <p className="text-muted-foreground mb-4">
                  {errorMessage}
                </p>
                <div className="space-y-2">
                  <Button onClick={() => setPaymentStep('select')} className="w-full">
                    Try Again
                  </Button>
                  <Button variant="outline" asChild className="w-full">
                    <Link href="/dashboard">
                      Go to Dashboard
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // Use price info from API if available, otherwise fallback to original calculation
  const baseAmount = priceInfo ? priceInfo.baseAmount : raffle.ticketPrice * quantity
  const gstDetails = priceInfo ? {
    baseAmount: priceInfo.baseAmount,
    gstAmount: priceInfo.gstAmount,
    totalAmount: priceInfo.totalAmount
  } : addGST(baseAmount)
  const totalWithGST = gstDetails.totalAmount
  const hasDiscount = priceInfo?.discount && priceInfo.discount.percent > 0

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      <div className="container py-12">
        <div className="max-w-2xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{raffle.title}</CardTitle>
              <p className="text-muted-foreground">{raffle.prize}</p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* User Info */}
              <Alert>
                <User className="h-4 w-4" />
                <AlertDescription>
                  Purchasing as <strong>{user.name}</strong> ({user.email})
                </AlertDescription>
              </Alert>
              <div className="flex items-center justify-between">
                <Label>Number of Tickets</Label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      const newQuantity = Math.max(1, quantity - 1)
                      setQuantity(newQuantity)
                      if (raffle) fetchPriceInfo(raffle._id)
                    }}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    type="number"
                    value={quantity}
                    onChange={(e) => {
                      const newQuantity = Math.max(1, parseInt(e.target.value) || 1)
                      setQuantity(newQuantity)
                      if (raffle) fetchPriceInfo(raffle._id)
                    }}
                    className="w-20 text-center"
                    min="1"
                    max="10"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      const newQuantity = Math.min(10, quantity + 1)
                      setQuantity(newQuantity)
                      if (raffle) fetchPriceInfo(raffle._id)
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2 p-4 bg-muted rounded-lg">
                {hasDiscount && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span>Original Amount ({quantity} tickets)</span>
                      <span className="line-through text-muted-foreground">₹{priceInfo.discount.originalAmount}</span>
                    </div>
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Premium Discount ({priceInfo.discount.percent}%)</span>
                      <span>-₹{priceInfo.discount.amount}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between">
                  <span>Base Amount ({quantity} tickets)</span>
                  <span>₹{gstDetails.baseAmount}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>GST (18%)</span>
                  <span>₹{gstDetails.gstAmount}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total</span>
                  <span>₹{totalWithGST}</span>
                </div>
                {hasDiscount && (
                  <div className="text-center">
                    <Badge className="bg-green-100 text-green-800">
                      You saved ₹{priceInfo.discount.amount} with Premium!
                    </Badge>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={handleRazorpayPayment}
                  disabled={loading}
                  className="gap-2"
                  size="lg"
                >
                  <CreditCard className="h-4 w-4" />
                  {loading ? "Processing..." : "Pay with Card"}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => setUpiOpen(true)}
                  className="gap-2"
                  size="lg"
                >
                  <Smartphone className="h-4 w-4" />
                  Pay with UPI
                </Button>
              </div>

              <div className="text-center">
                <Badge variant="secondary">
                  {raffle.totalTickets - raffle.soldTickets} tickets remaining
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <UPIPayment
        open={upiOpen}
        onClose={() => setUpiOpen(false)}
        amount={totalWithGST}
        raffleId={raffle._id}
      />
    </div>
  )
}