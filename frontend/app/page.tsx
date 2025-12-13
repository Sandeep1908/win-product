import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { RaffleCard } from "@/components/raffles/raffle-card"
import { Trophy, Shield, Users, Sparkles, ArrowRight } from "lucide-react"
import { getSession } from "@/lib/auth"

async function getFeaturedRaffles() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/raffles?featured=true&limit=3`, {
      cache: 'no-store'
    })
    if (response.ok) {
      const data = await response.json()
      return data.raffles || []
    }
  } catch (error) {
    console.error('Failed to fetch raffles:', error)
  }
  return []
}

const features = [
  {
    icon: Shield,
    title: "Fully Transparent",
    description: "Every draw is verifiable with cryptographically secure random selection.",
  },
  {
    icon: Trophy,
    title: "Amazing Prizes",
    description: "Win premium gadgets, experiences, and exclusive items every week.",
  },
  {
    icon: Users,
    title: "Growing Community",
    description: "Join thousands of winners who trust WinSphere for fair raffles.",
  },
  {
    icon: Sparkles,
    title: "Instant Notifications",
    description: "Get notified immediately when you win via email and dashboard.",
  },
]

export default async function HomePage() {
  const session = await getSession()
  const featuredRaffles = await getFeaturedRaffles()

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={session} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mx-auto max-w-3xl text-center animate-slide-up">
              <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Win Amazing Prizes with <span className="text-primary">WinSphere</span>
              </h1>
              <p className="mt-6 text-pretty text-lg text-muted-foreground">
                The most transparent and fair raffle platform. Enter exciting raffles, track your tickets, and win
                incredible prizes with complete trust.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Button size="lg" asChild>
                  <Link href="/raffles">
                    Browse Raffles
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link href="/about">How It Works</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Raffles */}
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mb-12 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-foreground">Featured Raffles</h2>
                <p className="mt-2 text-muted-foreground">Don't miss out on these exciting opportunities to win</p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/raffles">View All</Link>
              </Button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredRaffles.map((raffle, i) => (
                <div key={raffle._id} style={{ animationDelay: `${i * 0.1}s` }} className="animate-slide-up">
                  <RaffleCard raffle={raffle} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-secondary/30 py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="text-3xl font-bold text-foreground">Why Choose WinSphere?</h2>
              <p className="mt-4 text-muted-foreground">
                We've built the most trusted raffle platform with fairness at its core
              </p>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <div key={feature.title} className="text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                    <feature.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="rounded-2xl bg-primary px-6 py-16 text-center sm:px-12">
              <h2 className="text-3xl font-bold text-primary-foreground">Ready to Win?</h2>
              <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80">
                Join thousands of winners. Sign up today and get started with your first raffle entry.
              </p>
              <Button size="lg" variant="secondary" asChild className="mt-8">
                <Link href="/register">Create Free Account</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
