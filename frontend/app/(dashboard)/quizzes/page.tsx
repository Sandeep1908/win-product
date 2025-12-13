"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Brain, Clock, Trophy, CheckCircle, XCircle } from "lucide-react"
import Link from "next/link"

interface Quiz {
  _id: string
  title: string
  raffleId: { _id: string; title: string; prize: string }
  category: string
  difficulty: string
  passingScore: number
  timeLimit: number
  attemptsAllowed: number
  attemptsUsed: number
  hasPassed: boolean
  canAttempt: boolean
}

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQuizzes()
  }, [])

  const fetchQuizzes = async () => {
    try {
      const res = await fetch('/api/quiz/available')
      if (res.ok) {
        const data = await res.json()
        setQuizzes(data.quizzes || [])
      }
    } catch (error) {
      console.error('Failed to fetch quizzes:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Free Entry Quizzes</h1>
        <p className="text-muted-foreground">Pass quizzes to earn free raffle tickets!</p>
      </div>

      {quizzes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Brain className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Quizzes Available</h3>
            <p className="text-muted-foreground">Check back later for new quizzes!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {quizzes.map((quiz) => (
            <Card key={quiz._id} className={quiz.hasPassed ? 'border-green-200 bg-green-50/50' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="h-5 w-5" />
                      {quiz.title}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      🎁 Win: {quiz.raffleId?.prize || 'Prize'}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline">{quiz.category}</Badge>
                      <Badge className={getDifficultyColor(quiz.difficulty)}>
                        {quiz.difficulty}
                      </Badge>
                    </div>
                  </div>
                  {quiz.hasPassed && (
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{quiz.timeLimit}s time limit</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-muted-foreground" />
                    <span>{quiz.passingScore}% to pass</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Attempts: {quiz.attemptsUsed} / {quiz.attemptsAllowed}
                  </span>
                  {quiz.hasPassed && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      ✓ Passed
                    </Badge>
                  )}
                </div>

                {quiz.hasPassed ? (
                  <Button disabled className="w-full">
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Already Passed
                  </Button>
                ) : quiz.canAttempt ? (
                  <Button asChild className="w-full">
                    <Link href={`/quizzes/${quiz._id}`}>
                      Start Quiz
                    </Link>
                  </Button>
                ) : (
                  <Button disabled className="w-full">
                    <XCircle className="mr-2 h-4 w-4" />
                    No Attempts Left
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
