import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/db"
import { Quiz } from "@/models/quiz"
import { QuizAttempt } from "@/models/quiz-attempt"
import { Ticket } from "@/models/ticket"
import { Raffle } from "@/models/raffle"
import { Lead } from "@/models/lead"
import { verifyToken } from "@/lib/auth"

export async function POST(request: Request, { params }: { params: { raffleId: string } }) {
  try {
    const user = await verifyToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { answers } = await request.json()
    await dbConnect()

    const quiz = await Quiz.findOne({ raffleId: params.raffleId })
    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 })
    }

    const raffle = await Raffle.findById(params.raffleId)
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
      userId: user.userId,
      quizId: quiz._id,
      raffleId: params.raffleId,
      answers,
      score,
      passed,
    })

    // If passed, create free ticket entry
    if (passed) {
      const ticketNumber = `${raffle.soldTickets + 1}`.padStart(6, "0")

      await Ticket.create({
        userId: user.userId,
        raffleId: params.raffleId,
        ticketNumber,
        quizAttemptId: attempt._id,
        entryMethod: "quiz",
      })

      await Raffle.findByIdAndUpdate(params.raffleId, {
        $inc: { soldTickets: 1 },
      })

      // Track as lead
      await Lead.findOneAndUpdate(
        { userId: user.userId },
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
