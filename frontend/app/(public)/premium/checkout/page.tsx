"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { loadRazorpay, createRazorpayOrder } from "@/lib/razorpay"

const planDetails: Record<string, any> = {
  basic: {
    name: "Basic",
    price: 99,
    duration: "month",
    features: ["5 extra entries per contest", "Skip quiz option (2 per month)", "Entry to premium-only contests"],
  },
  pro: {
    name: "Pro",
    price: 249,
    duration: "month",
    features: [
      "15 extra entries per contest",
      "Unlimited quiz skips",
      "Entry to all premium contests",
      "Early access to new contests",
    ],
  },
  elite: {
    name: "Elite",
    price: 499,
    duration: "month",
    features: ["Unlimited extra entries", "Instant contest entry", "Exclusive high-value contests"],
  },
}

export default function CheckoutPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const planType = searchParams.get("plan") || "basic"
  const plan = planDetails[planType]

  const handleCheckout = async () => {
    setLoading(true)

    try {
      const razorpayLoaded = await loadRazorpay()
      if (!razorpayLoaded) {
        alert("Failed to load payment gateway")
        return
      }

      const orderData = await createRazorpayOrder(plan.price, `${plan.name} Membership`)

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "WinSphere Premium",
        description: `${plan.name} Membership - Monthly`,
        order_id: orderData.id,
        handler: async (response: any) => {
          const verifyResponse = await fetch("/api/premium/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              tier: planType,
            }),
          })

          if (verifyResponse.ok) {
            router.push("/dashboard?premium=success")
          }
        },
        prefill: {
          name: "",
          email: "",
        },
        theme: {
          color: "#10b981",
        },
      }

      const razorpay = new (window as any).Razorpay(options)
      razorpay.open()
    } catch (error) {
      console.error("[v0] Checkout error:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!plan) {
    return <div>Plan not found</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      <div className="container py-12">
        <div className="max-w-2xl mx-auto space-y-6">
          <Button variant="outline" asChild>
            <Link href="/premium">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Plans
            </Link>
          </Button>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-3xl">{plan.name} Membership</CardTitle>
                  <CardDescription>Monthly subscription - Cancel anytime</CardDescription>
                </div>
                <Badge className="text-2xl px-4 py-2">₹{plan.price}/mo</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3">What's Included:</h3>
                <ul className="space-y-2">
                  {plan.features.map((feature: string, index: number) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t pt-6">
                <div className="flex justify-between mb-4">
                  <span>Subtotal</span>
                  <span>₹{plan.price}</span>
                </div>
                <div className="flex justify-between mb-4">
                  <span>GST (18%)</span>
                  <span>₹{Math.round(plan.price * 0.18)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-4">
                  <span>Total</span>
                  <span>₹{Math.round(plan.price * 1.18)}</span>
                </div>
              </div>

              <Button className="w-full" size="lg" onClick={handleCheckout} disabled={loading}>
                {loading ? "Processing..." : "Proceed to Payment"}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                By subscribing, you agree to our Terms of Service and Privacy Policy. Your membership will auto-renew
                monthly. No purchase necessary to win contests - premium features are optional convenience additions.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
