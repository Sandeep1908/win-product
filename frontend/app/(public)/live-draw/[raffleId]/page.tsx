"use client"

import { use } from "react"
import { LiveDrawViewer } from "@/components/live-draw/live-draw-viewer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Share2 } from "lucide-react"
import Link from "next/link"

interface LiveDrawPageProps {
  params: Promise<{ raffleId: string }>
}

export default function LiveDrawPage({ params }: LiveDrawPageProps) {
  const { raffleId } = use(params)
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/raffles">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Raffles
                </Link>
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Live Draw</h1>
                <p className="text-sm text-muted-foreground">Watch the winner selection live</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <LiveDrawViewer raffleId={raffleId} />
          
          {/* Additional Info */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How It Works</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center font-semibold">1</div>
                  <div>
                    <p className="font-medium">Fair Selection</p>
                    <p className="text-sm text-muted-foreground">Winners are selected using a provably fair algorithm</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center font-semibold">2</div>
                  <div>
                    <p className="font-medium">Live Transparency</p>
                    <p className="text-sm text-muted-foreground">Watch the entire process in real-time</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center font-semibold">3</div>
                  <div>
                    <p className="font-medium">Instant Results</p>
                    <p className="text-sm text-muted-foreground">Winners are announced immediately</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Live Draw Rules</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">• All ticket holders are eligible to win</p>
                  <p className="text-sm text-muted-foreground">• One winner per raffle draw</p>
                  <p className="text-sm text-muted-foreground">• Results are final and cannot be changed</p>
                  <p className="text-sm text-muted-foreground">• Winners will be contacted within 24 hours</p>
                </div>
                <div className="pt-3 border-t">
                  <Badge variant="secondary" className="text-xs">
                    🔒 Secure & Verified Process
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}