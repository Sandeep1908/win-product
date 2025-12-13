"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Clock, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Question {
  question: string
  options: string[]
}

interface Quiz {
  _id: string
  title: string
  category: string
  difficulty: string
  timeLimit: number
  questions: Question[]
}

export default function TakeQuizPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<{ questionIndex: number; selectedAnswer: number }[]>([])
  const [timeLeft, setTimeLeft] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [startTime] = useState(Date.now())

  useEffect(() => {
    fetchQuiz()
  }, [])

  useEffect(() => {
    if (timeLeft <= 0) return

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  const fetchQuiz = async () => {
    try {
      const res = await fetch(`/api/quiz/${params.id}`)
      if (res.ok) {
        const data = await res.json()
        setQuiz(data.quiz)
        setTimeLeft(data.quiz.timeLimit)
      } else {
        toast({
          title: "Error",
          description: "Failed to load quiz",
          variant: "destructive"
        })
        router.push('/quizzes')
      }
    } catch (error) {
      console.error('Failed to fetch quiz:', error)
      router.push('/quizzes')
    } finally {
      setLoading(false)
    }
  }

  const selectAnswer = (answerIndex: number) => {
    const existing = answers.findIndex(a => a.questionIndex === currentQuestion)
    if (existing >= 0) {
      const updated = [...answers]
      updated[existing] = { questionIndex: currentQuestion, selectedAnswer: answerIndex }
      setAnswers(updated)
    } else {
      setAnswers([...answers, { questionIndex: currentQuestion, selectedAnswer: answerIndex }])
    }
  }

  const handleSubmit = async () => {
    if (submitting) return
    setSubmitting(true)

    const timeSpent = Math.floor((Date.now() - startTime) / 1000)

    try {
      const res = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId: quiz?._id,
          answers,
          timeSpent
        })
      })

      const data = await res.json()

      if (res.ok) {
        router.push(`/quizzes/${quiz?._id}/result?score=${data.score}&passed=${data.passed}&ticket=${data.ticket?.ticketNumber || ''}`)
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit quiz",
        variant: "destructive"
      })
      setSubmitting(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const progress = quiz ? ((currentQuestion + 1) / quiz.questions.length) * 100 : 0
  const currentAnswer = answers.find(a => a.questionIndex === currentQuestion)

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading quiz...</div>
  }

  if (!quiz) {
    return <div className="text-center py-12">Quiz not found</div>
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{quiz.title}</h1>
          <p className="text-muted-foreground">
            Question {currentQuestion + 1} of {quiz.questions.length}
          </p>
        </div>
        <div className={`flex items-center gap-2 text-lg font-bold ${timeLeft < 30 ? 'text-red-600 animate-pulse' : ''}`}>
          <Clock className="h-5 w-5" />
          {formatTime(timeLeft)}
        </div>
      </div>

      <Progress value={progress} className="h-2" />

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            {quiz.questions[currentQuestion].question}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {quiz.questions[currentQuestion].options.map((option, index) => (
            <button
              key={index}
              onClick={() => selectAnswer(index)}
              className={`w-full p-4 text-left border-2 rounded-lg transition-all ${
                currentAnswer?.selectedAnswer === index
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  currentAnswer?.selectedAnswer === index
                    ? 'border-primary bg-primary text-white'
                    : 'border-border'
                }`}>
                  {currentAnswer?.selectedAnswer === index && '✓'}
                </div>
                <span>{option}</span>
              </div>
            </button>
          ))}
        </CardContent>
      </Card>

      {timeLeft < 30 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="flex items-center gap-3 p-4">
            <AlertCircle className="h-5 w-5 text-orange-600" />
            <p className="text-sm text-orange-900">Less than 30 seconds remaining!</p>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
          disabled={currentQuestion === 0}
        >
          Previous
        </Button>

        {currentQuestion === quiz.questions.length - 1 ? (
          <Button
            onClick={handleSubmit}
            disabled={submitting || answers.length < quiz.questions.length}
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        ) : (
          <Button
            onClick={() => setCurrentQuestion(prev => Math.min(quiz.questions.length - 1, prev + 1))}
          >
            Next
          </Button>
        )}
      </div>

      <div className="text-center text-sm text-muted-foreground">
        {answers.length} of {quiz.questions.length} questions answered
      </div>
    </div>
  )
}
