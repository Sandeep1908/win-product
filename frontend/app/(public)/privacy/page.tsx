import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

async function getPrivacy() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/legal?type=privacy`, {
      cache: 'no-store'
    })
    if (res.ok) {
      return await res.json()
    }
  } catch (error) {
    console.error('Failed to fetch privacy:', error)
  }
  return null
}

export default async function PrivacyPage() {
  const data = await getPrivacy()

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">{data?.title || 'Privacy Policy'}</CardTitle>
            {data?.lastUpdated && (
              <p className="text-sm text-muted-foreground">
                Last updated: {new Date(data.lastUpdated).toLocaleDateString('en-IN')}
              </p>
            )}
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none dark:prose-invert">
            <div className="whitespace-pre-wrap">{data?.content}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
