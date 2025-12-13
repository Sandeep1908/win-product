"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, Crown, Zap, Star, Gift, TrendingUp } from "lucide-react"
import { useRouter } from "next/navigation"
import { useUser } from "@/contexts/user-context"
import { useToast } from "@/hooks/use-toast"

const plans = [
  {
    id: "basic",
    name: "Basic",
    price: 299,
    duration: "month",
    icon: Zap,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    features: [
      "5 free tickets per month",
      "Early access to new raffles",
      "Priority customer support",
      "Exclusive member badge",
      "10% discount on ticket purchases"
    ]
  },
  {
    id: "pro",
    name: "Pro",
    price: 799,
    duration: "month",
    icon: Star,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    popular: true,
    features: [
      "15 free tickets per month",
      "Early access to new raffles",
      "Priority customer support",
      "Exclusive member badge",
      "20% discount on ticket purchases",
      "Double XP on quizzes",
      "Access to premium-only raffles"
    ]
  },
  {
    id: "elite",
    name: "Elite",
    price: 1999,
    duration: "month",
    icon: Crown,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    features: [
      "50 free tickets per month",
      "Early access to new raffles",
      "Priority customer support",
      "Exclusive member badge",
      "30% discount on ticket purchases",
      "Triple XP on quizzes",
      "Access to premium-only raffles",
      "Guaranteed entry in monthly mega draw",
      "Personal account manager"
    ]
  }
]

const benefits = [
  {
    icon: Gift,
    title: "Free Monthly Tickets",
    description: "Get free tickets every month to enter your favorite raffles"
  },
  {
    icon: TrendingUp,
    title: "Better Odds",
    description: "Access exclusive premium raffles with better winning chances"
  },
  {
    icon: Zap,
    title: "Early Access",
    description: "Be the first to know about new raffles before anyone else"
  },
  {
    icon: Crown,
    title: "VIP Treatment",
    description: "Priority support and exclusive member benefits"
  }
]

export default function PremiumPage() {
  const [loading, setLoading] = useState<string | null>(null)
  const [userPremium, setUserPremium] = useState<any>(null)
  const router = useRouter()
  const { user } = useUser()
  const { toast } = useToast()

  useEffect(() => {
    if (user && !userPremium) {
      fetch('/api/auth/me')
        .then(res => res.json())
        .then(data => setUserPremium(data.user))
        .catch(err => console.error('Failed to fetch user:', err))
    }
  }, [user, userPremium])

  const getCurrentTierIndex = () => {
    if (!premiumData?.isPremium) return -1
    const tiers = ['basic', 'pro', 'elite']
    return tiers.indexOf(premiumData.premiumTier)
  }

  const canUpgrade = (planId: string) => {
    const currentIndex = getCurrentTierIndex()
    const tiers = ['basic', 'pro', 'elite']
    const planIndex = tiers.indexOf(planId)
    return currentIndex < planIndex
  }

  const isCurrentPlan = (planId: string) => {
    return premiumData?.isPremium && premiumData.premiumTier === planId
  }

  const handleSubscribe = async (planId: string, price: number) => {
    if (!user) {
      router.push("/login")
      return
    }

    if (isCurrentPlan(planId)) {
      toast({
        title: "Already Subscribed",
        description: "You are already on this plan"
      })
      return
    }

    if (!canUpgrade(planId) && premiumData?.isPremium) {
      toast({
        title: "Cannot Downgrade",
        description: "Please contact support to change your plan",
        variant: "destructive"
      })
      return
    }

    setLoading(planId)
    try {
      const response = await fetch("/api/premium/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, amount: price })
      })

      const data = await response.json()

      if (response.ok && data.orderId) {
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: price * 100,
          currency: "INR",
          name: "WinSphere Premium",
          description: `${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan Subscription`,
          order_id: data.orderId,
          handler: async (response: any) => {
            const verifyResponse = await fetch("/api/premium/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                planId
              })
            })

            if (verifyResponse.ok) {
              toast({
                title: "Success!",
                description: "Premium subscription activated successfully"
              })
              window.location.href = "/dashboard"
            } else {
              toast({
                title: "Error",
                description: "Payment verification failed",
                variant: "destructive"
              })
            }
          },
          prefill: {
            name: user.name,
            email: user.email
          },
          theme: {
            color: "#10b981"
          }
        }

        const razorpay = new (window as any).Razorpay(options)
        razorpay.open()
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to create subscription",
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong",
        variant: "destructive"
      })
    } finally {
      setLoading(null)
    }
  }

  const isExpired = userPremium?.premiumExpiresAt && new Date(userPremium.premiumExpiresAt) < new Date()
  const isActive = userPremium?.isPremium && !isExpired

  // Use user context data if available
  const premiumData = userPremium || user

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-16 text-center">
        <Badge className="mb-4 bg-primary/10 text-primary">Premium Membership</Badge>
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          {isActive ? "Manage Your Premium" : "Unlock Premium Benefits"}
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          {isActive 
            ? `You're on the ${premiumData.premiumTier.charAt(0).toUpperCase() + premiumData.premiumTier.slice(1)} plan`
            : "Get more tickets, better odds, and exclusive access to premium raffles"}
        </p>
      </div>

      {isActive && (
        <div className="container mx-auto px-4 pb-8">
          <Card className="max-w-2xl mx-auto border-primary">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Crown className="h-5 w-5 text-amber-500" />
                    Current Plan: {premiumData.premiumTier.charAt(0).toUpperCase() + premiumData.premiumTier.slice(1)}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Expires on {new Date(premiumData.premiumExpiresAt).toLocaleDateString()}
                  </p>
                </div>
                <Badge className="bg-green-100 text-green-800">Active</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="container mx-auto px-4 pb-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {benefits.map((benefit) => (
            <Card key={benefit.title}>
              <CardContent className="pt-6">
                <benefit.icon className="h-10 w-10 text-primary mb-4" />
                <h3 className="font-semibold mb-2">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative ${plan.popular ? "border-primary shadow-lg scale-105" : ""}`}
            >
              {plan.popular && !isCurrentPlan(plan.id) && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary">
                  Most Popular
                </Badge>
              )}
              {isCurrentPlan(plan.id) && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600">
                  Current Plan
                </Badge>
              )}
              <CardHeader>
                <div className={`w-12 h-12 rounded-full ${plan.bgColor} flex items-center justify-center mb-4`}>
                  <plan.icon className={`h-6 w-6 ${plan.color}`} />
                </div>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>
                  <span className="text-3xl font-bold text-foreground">₹{plan.price}</span>
                  <span className="text-muted-foreground">/{plan.duration}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  onClick={() => handleSubscribe(plan.id, plan.price)}
                  disabled={loading === plan.id || isCurrentPlan(plan.id) || (!canUpgrade(plan.id) && isActive)}
                >
                  {loading === plan.id ? "Processing..." : 
                   isCurrentPlan(plan.id) ? "Current Plan" :
                   !canUpgrade(plan.id) && isActive ? "Contact Support" :
                   isActive ? "Upgrade" : "Subscribe Now"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 border-t">
        <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        <div className="max-w-3xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Can I cancel anytime?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Yes, you can cancel your subscription at any time. Your benefits will remain active until the end of your billing period.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">What happens to my free tickets?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Free tickets are credited to your account at the start of each billing cycle and expire at the end of the month if unused.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Can I upgrade my plan?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Yes, you can upgrade to a higher tier at any time. The price difference will be prorated for the remaining period.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
