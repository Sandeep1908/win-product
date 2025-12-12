import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserPlus, Target, Activity } from "lucide-react"

async function getAnalytics() {
  // Mock data - replace with actual API calls
  return {
    totalLeads: 1250,
    convertedLeads: 845,
    conversionRate: 67.6,
    leadsBySource: {
      quiz: 450,
      newsletter: 320,
      contest_entry: 280,
      referral: 150,
      organic: 50,
    },
    topPerformers: [
      { metric: "Highest Engagement", value: "Quiz Completions", score: 89 },
      { metric: "Best Source", value: "Referrals", score: 85 },
      { metric: "Top Interest", value: "Tech Gadgets", score: 92 },
    ],
    weeklyGrowth: 12.5,
  }
}

export default async function AnalyticsPage() {
  const analytics = await getAnalytics()

  const sourceColors: Record<string, string> = {
    quiz: "bg-blue-500",
    newsletter: "bg-green-500",
    contest_entry: "bg-purple-500",
    referral: "bg-orange-500",
    organic: "bg-pink-500",
  }

  const maxLeads = Math.max(...Object.values(analytics.leadsBySource))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics & Insights</h1>
        <p className="text-muted-foreground">Track lead generation and user engagement metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="w-4 h-4" />
              Total Leads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalLeads.toLocaleString()}</div>
            <p className="text-xs text-green-600 mt-1">+{analytics.weeklyGrowth}% this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              Converted Leads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.convertedLeads.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Registered users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Target className="w-4 h-4" />
              Conversion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.conversionRate}%</div>
            <p className="text-xs text-green-600 mt-1">Above industry avg</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Engagement Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8.4/10</div>
            <p className="text-xs text-muted-foreground mt-1">Average user score</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Leads by Source</CardTitle>
            <CardDescription>Where your leads are coming from</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(analytics.leadsBySource).map(([source, count]) => (
              <div key={source} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="capitalize font-medium">{source.replace("_", " ")}</span>
                  <span className="text-muted-foreground">{count} leads</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className={`h-full ${sourceColors[source]} transition-all`}
                    style={{ width: `${(count / maxLeads) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Performing Metrics</CardTitle>
            <CardDescription>Your best performing areas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {analytics.topPerformers.map((performer, index) => (
              <div key={index} className="flex items-center gap-4 p-3 border rounded-lg">
                <div className="flex-1">
                  <p className="text-sm font-medium">{performer.metric}</p>
                  <p className="text-xs text-muted-foreground">{performer.value}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">{performer.score}</div>
                  <p className="text-xs text-muted-foreground">Score</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lead Generation Funnel</CardTitle>
          <CardDescription>Track the user journey from lead to conversion</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { stage: "Visitors", count: 5000, percentage: 100 },
              { stage: "Quiz Takers", count: 1250, percentage: 25 },
              { stage: "Registered Users", count: 845, percentage: 16.9 },
              { stage: "Premium Members", count: 125, percentage: 2.5 },
            ].map((stage, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{stage.stage}</span>
                  <span className="text-muted-foreground">
                    {stage.count.toLocaleString()} ({stage.percentage}%)
                  </span>
                </div>
                <div className="h-8 bg-secondary rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-primary/60 flex items-center px-3 text-xs font-medium text-primary-foreground transition-all"
                    style={{ width: `${stage.percentage}%` }}
                  >
                    {stage.percentage >= 10 && `${stage.percentage}%`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Export Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">Download lead data for email marketing campaigns</p>
            <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 text-sm font-medium">
              Export to CSV
            </button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Marketing Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">View detailed campaign performance metrics</p>
            <button className="w-full px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg text-sm font-medium">
              View Report
            </button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">A/B Testing</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">Test and optimize conversion strategies</p>
            <button className="w-full px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg text-sm font-medium">
              Create Test
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
