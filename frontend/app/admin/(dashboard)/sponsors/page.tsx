import { Building2, Mail, Globe, TrendingUp, Crown } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"

async function getSponsors() {
  // This will be replaced with actual API call
  return []
}

export default async function SponsorsPage() {
  const sponsors = await getSponsors()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Sponsors</h1>
          <p className="text-muted-foreground">Manage brand partnerships and contest sponsors</p>
        </div>
        <Button asChild>
          <Link href="/admin/sponsors/create">Add Sponsor</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Sponsors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sponsors.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Sponsored</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹0</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Sponsors</CardTitle>
          <CardDescription>View and manage your sponsor partnerships</CardDescription>
        </CardHeader>
        <CardContent>
          {sponsors.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No sponsors yet</p>
              <Button asChild>
                <Link href="/admin/sponsors/create">Add Your First Sponsor</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {sponsors.map((sponsor: any) => (
                <SponsorCard key={sponsor._id} sponsor={sponsor} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function SponsorCard({ sponsor }: { sponsor: any }) {
  const tierColors = {
    bronze: "bg-orange-100 text-orange-700",
    silver: "bg-gray-100 text-gray-700",
    gold: "bg-yellow-100 text-yellow-700",
    platinum: "bg-purple-100 text-purple-700",
  }

  const statusColors = {
    active: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    inactive: "bg-gray-100 text-gray-700",
  }

  return (
    <div className="flex items-center gap-4 p-4 border rounded-lg hover:bg-accent">
      <Avatar className="h-16 w-16">
        <AvatarImage src={sponsor.logo || "/placeholder.svg"} alt={sponsor.companyName} />
        <AvatarFallback>
          <Building2 className="w-6 h-6" />
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">{sponsor.companyName}</h3>
          <Badge className={tierColors[sponsor.tier as keyof typeof tierColors]}>
            <Crown className="w-3 h-3 mr-1" />
            {sponsor.tier}
          </Badge>
          <Badge className={statusColors[sponsor.status as keyof typeof statusColors]}>{sponsor.status}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">{sponsor.name}</p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Mail className="w-3 h-3" />
            {sponsor.email}
          </span>
          {sponsor.website && (
            <span className="flex items-center gap-1">
              <Globe className="w-3 h-3" />
              {sponsor.website}
            </span>
          )}
          <span className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />₹{sponsor.totalSponsored.toLocaleString()}
          </span>
        </div>
      </div>
      <Button asChild variant="outline">
        <Link href={`/admin/sponsors/${sponsor._id}`}>View Details</Link>
      </Button>
    </div>
  )
}
