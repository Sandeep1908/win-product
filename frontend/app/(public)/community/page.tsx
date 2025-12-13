"use client"

import { Leaderboard } from "@/components/social/leaderboard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Trophy, Star, MessageCircle } from "lucide-react"

export default function CommunityPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">WinSphere Community</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Connect with fellow winners, share your success stories, and climb the leaderboards
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="text-center">
              <Users className="h-12 w-12 text-blue-500 mx-auto mb-2" />
              <CardTitle>Active Members</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-3xl font-bold text-blue-500">2,847</div>
              <p className="text-sm text-muted-foreground">Registered users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <Trophy className="h-12 w-12 text-yellow-500 mx-auto mb-2" />
              <CardTitle>Total Wins</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-3xl font-bold text-yellow-500">1,234</div>
              <p className="text-sm text-muted-foreground">Prizes awarded</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <Star className="h-12 w-12 text-purple-500 mx-auto mb-2" />
              <CardTitle>Success Stories</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-3xl font-bold text-purple-500">567</div>
              <p className="text-sm text-muted-foreground">Shared experiences</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Leaderboard type="level" limit={10} />
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Recent Success Stories
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                {
                  user: "Priya S.",
                  story: "Won the iPhone 15 Pro Max! Still can't believe it. Thank you WinSphere!",
                  prize: "iPhone 15 Pro Max",
                  date: "2 days ago"
                },
                {
                  user: "Rahul M.",
                  story: "My first win after 3 months of trying. The MacBook Pro will help with my studies!",
                  prize: "MacBook Pro",
                  date: "1 week ago"
                },
                {
                  user: "Anita K.",
                  story: "Won the PlayStation 5 for my son's birthday. He's over the moon!",
                  prize: "PlayStation 5",
                  date: "2 weeks ago"
                }
              ].map((story, index) => (
                <div key={index} className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                      <Trophy className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{story.user}</span>
                        <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                          Won {story.prize}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{story.story}</p>
                      <div className="text-xs text-muted-foreground">{story.date}</div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}