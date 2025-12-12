import { Check, Zap, Star, Crown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

const plans = [
  {
    name: "Basic",
    price: 99,
    duration: "month",
    icon: Zap,
    features: [
      "5 extra entries per contest",
      "Skip quiz option (2 per month)",
      "Entry to premium-only contests",
      "Priority customer support",
      "Ad-free experience",
    ],
    popular: false,
  },
  {
    name: "Pro",
    price: 249,
    duration: "month",
    icon: Star,
    features: [
      "15 extra entries per contest",
      "Unlimited quiz skips",
      "Entry to all premium contests",
      "Early access to new contests",
      "Priority winner selection",
      "Dedicated account manager",
      "Advanced analytics dashboard",
    ],
    popular: true,
  },
  {
    name: "Elite",
    price: 499,
    duration: "month",
    icon: Crown,
    features: [
      "Unlimited extra entries",
      "Instant contest entry",
      "Exclusive high-value contests",
      "VIP customer support",
      "Personal contest concierge",
      "Monthly bonus entries",
      "Free affiliate program access",
      "Revenue share opportunities",
    ],
    popular: false,
  },
]

export default function PremiumPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      <div className="container py-12 space-y-12">
        <div className="text-center space-y-4">
          <Badge className="mx-auto">Premium Membership</Badge>
          <h1 className="text-4xl md:text-5xl font-bold">Upgrade Your Winning Potential</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Get more entries, skip quizzes, and access exclusive high-value contests. No purchase necessary to win.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {plans.map((plan) => {
            const Icon = plan.icon
            return (
              <Card key={plan.name} className={plan.popular ? "border-primary border-2 shadow-lg relative" : ""}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>
                    <span className="text-4xl font-bold text-foreground">₹{plan.price}</span>
                    <span className="text-muted-foreground">/{plan.duration}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full" size="lg" variant={plan.popular ? "default" : "outline"} asChild>
                    <Link href={`/premium/checkout?plan=${plan.name.toLowerCase()}`}>
                      {plan.popular ? "Start Pro Trial" : "Get Started"}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          <h2 className="text-3xl font-bold text-center">Why Go Premium?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>More Chances to Win</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Premium members get additional free entries to every contest, increasing your odds without any
                  purchase required.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Time-Saving Features</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Skip quiz requirements and get instant entry to contests. Perfect for busy users who want quick
                  access.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Exclusive Contests</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Access premium-only contests with higher value prizes and better odds. Reserved for members only.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Priority Support</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Get faster responses, dedicated account managers, and VIP treatment throughout your membership.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <h3 className="text-2xl font-bold">Frequently Asked Questions</h3>
          <div className="text-left space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Is purchase necessary to win?</h4>
              <p className="text-muted-foreground text-sm">
                No. All contests have free entry options through quizzes or alternative methods. Premium membership only
                provides additional convenience features and extra entries.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Can I cancel anytime?</h4>
              <p className="text-muted-foreground text-sm">
                Yes. You can cancel your subscription at any time. You'll retain access until the end of your billing
                period.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">What payment methods do you accept?</h4>
              <p className="text-muted-foreground text-sm">
                We accept all major credit/debit cards, UPI, net banking, and wallets through our secure Razorpay
                integration.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
