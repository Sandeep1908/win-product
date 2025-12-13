"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle, Ticket, Trophy } from "lucide-react"
import Link from "next/link"
import confetti from "canvas-confetti"

export default function QuizResultPage() {
  const searchParams = useSearchParams()
  const score = parseInt(searchParams.get('score') || '0')
  const passed = searchParams.get('passed') === 'true'
  const ticketNumber = searchParams.get('ticket')

  useEffect(() => {
    if (passed) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      })
    }
  }, [passed])

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className={passed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
        <CardContent className="pt-12 pb-12 text-center">
          {passed ? (
            <>
              <CheckCircle className="mx-auto h-20 w-20 text-green-600 mb-4" />
              <h1 className="text-3xl font-bold text-green-900 mb-2">Congratulations! 🎉</h1>
              <p className="text-lg text-green-700 mb-6">You passed the quiz!</p>
            </>
          ) : (
            <>
              <XCircle className="mx-auto h-20 w-20 text-red-600 mb-4" />
              <h1 className="text-3xl font-bold text-red-900 mb-2">Not Quite There</h1>
              <p className="text-lg text-red-700 mb-6">Keep trying, you'll get it next time!</p>
            </>
          )}

          <div className="inline-block bg-white rounded-lg p-6 mb-6">
            <p className="text-sm text-muted-foreground mb-2">Your Score</p>
            <p className="text-5xl font-bold">{score}%</p>
          </div>

          {passed && ticketNumber && (
            <Card className="bg-white border-2 border-green-300 mb-6">
              <CardContent className="p-6">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <Ticket className="h-6 w-6 text-primary" />
                  <h3 className="text-xl font-bold">Free Ticket Earned!</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-2">Ticket Number</p>
                <p className="text-lg font-mono font-bold text-primary">{ticketNumber}</p>
                <p className="text-sm text-muted-foreground mt-4">
                  Your free ticket has been added to your account
                </p>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild variant="outline">
              <Link href="/quizzes">Back to Quizzes</Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/tickets">
                <Trophy className="mr-2 h-4 w-4" />
                View My Tickets
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {!passed && (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground mb-4">
              Don't give up! You can try again to earn your free ticket.
            </p>
            <Button asChild>
              <Link href="/quizzes">Try Another Quiz</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
