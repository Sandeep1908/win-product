"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2, XCircle, Clock } from "lucide-react"

interface QuizQuestion {
  question: string
  options: string[]
  correctAnswer: number
}

interface QuizModalProps {
  open: boolean
  onClose: () => void
  raffleId: string
  raffleTitle: string
  onSuccess: () => void
}

export function QuizModal({ open, onClose, raffleId, raffleTitle, onSuccess }: QuizModalProps) {
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [timeLeft, setTimeLeft] = useState(60)
  const [quizComplete, setQuizComplete] = useState(false)
  const [result, setResult] = useState<{ passed: boolean; score: number } | null>(null)
  const [passingScore, setPassingScore] = useState(70)

  useEffect(() => {
    if (open && raffleId) {
      fetchQuiz()
    }
  }, [open, raffleId])

  useEffect(() => {
    if (open && !quizComplete && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSubmit()
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [open, quizComplete, timeLeft])

  const fetchQuiz = async () => {
    try {
      const response = await fetch(`/api/quiz/${raffleId}`)
      if (response.ok) {
        const data = await response.json()
        setQuestions(data.questions)
        setPassingScore(data.passingScore)
        setTimeLeft(data.timeLimit)
        setAnswers(new Array(data.questions.length).fill(-1))
      }
    } catch (error) {
      console.error("[v0] Failed to fetch quiz:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerChange = (value: string) => {
    const newAnswers = [...answers]
    newAnswers[currentQuestion] = Number.parseInt(value)
    setAnswers(newAnswers)
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const response = await fetch(`/api/quiz/${raffleId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      })

      if (response.ok) {
        const data = await response.json()
        setResult({ passed: data.passed, score: data.score })
        setQuizComplete(true)
        if (data.passed) {
          setTimeout(() => {
            onSuccess()
            onClose()
          }, 3000)
        }
      }
    } catch (error) {
      console.error("[v0] Failed to submit quiz:", error)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (quizComplete && result) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quiz Complete!</DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            {result.passed ? (
              <>
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-green-600 mb-2">Congratulations!</h3>
                <p className="text-muted-foreground mb-4">You scored {result.score}% and passed the quiz!</p>
                <p className="text-sm text-muted-foreground">Your free entry is being processed...</p>
              </>
            ) : (
              <>
                <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-red-600 mb-2">Not Quite There</h3>
                <p className="text-muted-foreground mb-4">
                  You scored {result.score}%. You need {passingScore}% to pass.
                </p>
                <Button onClick={() => window.location.reload()}>Try Again</Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  const progress = ((currentQuestion + 1) / questions.length) * 100

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Skill Quiz - {raffleTitle}</DialogTitle>
          <DialogDescription>
            Answer {questions.length} questions to get your free entry. You need {passingScore}% to pass.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </div>
          </div>

          <Progress value={progress} className="h-2" />

          <div className="py-6">
            <h3 className="text-lg font-semibold mb-4">{questions[currentQuestion]?.question}</h3>
            <RadioGroup value={answers[currentQuestion]?.toString() ?? ""} onValueChange={handleAnswerChange}>
              {questions[currentQuestion]?.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="flex justify-between">
            <Button variant="outline" onClick={handlePrevious} disabled={currentQuestion === 0}>
              Previous
            </Button>
            {currentQuestion < questions.length - 1 ? (
              <Button onClick={handleNext} disabled={answers[currentQuestion] === -1}>
                Next
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={answers.some((a) => a === -1) || submitting}>
                {submitting ? "Submitting..." : "Submit Quiz"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
