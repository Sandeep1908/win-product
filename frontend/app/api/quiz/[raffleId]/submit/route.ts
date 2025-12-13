import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Quiz } from "@/models/quiz"
import { QuizAttempt } from "@/models/quiz-attempt"
import { Ticket } from "@/models/ticket"
import { Raffle } from "@/models/raffle"
import { Lead } from "@/models/lead"
import { getSession } from "@/lib/auth"

export async function POST(request: Request, { params }: { params: Promise<{ raffleId: string }> }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Please login to take the quiz" }, { status: 401 })
    }

    const { answers } = await request.json()
    await connectDB()
    const { raffleId } = await params

    const quiz = await Quiz.findOne({ raffleId })
    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 })
    }

    const raffle = await Raffle.findById(raffleId)
    if (!raffle) {
      return NextResponse.json({ error: "Raffle not found" }, { status: 404 })
    }

    // Calculate score
    let correctAnswers = 0
    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correctAnswers++
      }
    })

    const score = Math.round((correctAnswers / quiz.questions.length) * 100)
    const passed = score >= quiz.passingScore

    // Create quiz attempt
    const attempt = await QuizAttempt.create({
      userId: session.id,
      quizId: quiz._id,
      raffleId,
      answers,
      score,
      passed,
    })

    // If passed, create free ticket entry
    if (passed) {
      const ticketNumber = `${raffle.soldTickets + 1}`.padStart(6, "0")

      await Ticket.create({
        userId: session.id,
        raffleId,
        ticketNumber,
        quizAttemptId: attempt._id,
        entryMethod: "quiz",
        status: "active"
      })

      await Raffle.findByIdAndUpdate(raffleId, {
        $inc: { soldTickets: 1 },
      })

      // Track as lead
      await Lead.findOneAndUpdate(
        { userId: session.id },
        {
          $set: {
            lastActivity: new Date(),
          },
          $inc: {
            engagementScore: 10,
            "metadata.contestsEntered": 1,
          },
        },
        { upsert: true },
      )
    }

    return NextResponse.json({ score, passed, ticketNumber: passed ? raffle.soldTickets + 1 : null })
  } catch (error) {
    console.error("[v0] Quiz submission error:", error)
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 })
  }
}
