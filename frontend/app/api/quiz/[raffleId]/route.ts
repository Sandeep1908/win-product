import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/db"
import { Quiz } from "@/models/quiz"

export async function GET(request: Request, { params }: { params: { raffleId: string } }) {
  try {
    await dbConnect()
    const quiz = await Quiz.findOne({ raffleId: params.raffleId })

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
