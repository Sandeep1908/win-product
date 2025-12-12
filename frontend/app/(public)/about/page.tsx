import { Card, CardContent } from "@/components/ui/card"
import { Shield, Zap, CheckCircle, Lock } from "lucide-react"

const steps = [
  {
    step: 1,
    title: "Create Account",
    description: "Sign up for free and verify your email to get started.",
  },
  {
    step: 2,
    title: "Browse Raffles",
    description: "Explore our exciting raffles and choose the prizes you want to win.",
  },
  {
    step: 3,
    title: "Buy Tickets",
    description: "Purchase tickets securely via Razorpay. Each ticket is a chance to win!",
  },
  {
    step: 4,
    title: "Win & Celebrate",
    description: "Winners are selected randomly and notified immediately via email.",
  },
]

const features = [
  {
    icon: Shield,
    title: "Cryptographic Randomness",
    description:
      "We use cryptographically secure random number generation to ensure completely fair and unbiased winner selection.",
  },
  {
    icon: CheckCircle,
    title: "Verified Draws",
    description: "Every draw is logged and verifiable. You can trust that the selection process is transparent.",
  },
  {
    icon: Lock,
    title: "Secure Payments",
    description: "All transactions are processed through Razorpay with bank-grade security and encryption.",
  },
  {
    icon: Zap,
    title: "Instant Notifications",
    description: "Winners receive immediate email notifications with instructions to claim their prizes.",
  },
]

export default function AboutPage() {
  return (
    <div className="py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        {/* Hero */}
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <h1 className="text-3xl font-bold text-foreground lg:text-4xl">About WinSphere</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            We're building the most transparent and trustworthy raffle platform. Our mission is to give everyone a fair
            chance to win amazing prizes.
          </p>
        </div>

        {/* How It Works */}
        <section className="mb-20">
          <h2 className="mb-8 text-center text-2xl font-bold">How It Works</h2>
          <div className="grid gap-8 md:grid-cols-4">
            {steps.map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                  {item.step}
                </div>
                <h3 className="mb-2 font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Commitment */}
        <section className="mb-20">
          <h2 className="mb-8 text-center text-2xl font-bold">Our Commitment to Fairness</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.title}>
                <CardContent className="flex gap-4 p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Stats */}
        <section className="rounded-2xl bg-primary px-8 py-12 text-center text-primary-foreground">
          <h2 className="mb-8 text-2xl font-bold">WinSphere by the Numbers</h2>
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <p className="text-4xl font-bold">10,000+</p>
              <p className="text-primary-foreground/80">Happy Users</p>
            </div>
            <div>
              <p className="text-4xl font-bold">500+</p>
              <p className="text-primary-foreground/80">Winners</p>
            </div>
            <div>
              <p className="text-4xl font-bold">₹50L+</p>
              <p className="text-primary-foreground/80">Prizes Awarded</p>
            </div>
            <div>
              <p className="text-4xl font-bold">100%</p>
              <p className="text-primary-foreground/80">Transparent</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
