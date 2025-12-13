import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Quiz } from "@/models/quiz"

export async function GET(request: Request, { params }: { params: Promise<{ raffleId: string }> }) {
  try {
    await connectDB()
    const { raffleId } = await params
    const quiz = await Quiz.findOne({ raffleId })

    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 })
    }

    return NextResponse.json({
      questions: quiz.questions,
      passingScore: quiz.passingScore,
      timeLimit: quiz.timeLimit,
      attemptsAllowed: quiz.attemptsAllowed,
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch quiz" }, { status: 500 })
  }
}
