import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Quiz } from "@/models/quiz"
import { getAdminSession } from "@/lib/admin-auth"

export async function POST(request: Request) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const data = await request.json()

    // Validate questions
    if (!data.questions || data.questions.length < 3) {
      return NextResponse.json({ error: 'At least 3 questions required' }, { status: 400 })
    }

    // Create quiz
    const quiz = await Quiz.create({
      title: data.title,
      category: data.category,
      difficulty: data.difficulty,
      questions: data.questions,
      passingScore: data.passingScore,
      timeLimit: data.timeLimit,
      attemptsAllowed: data.attemptsAllowed,
      isActive: true,
      isTemplate: !data.raffleId,
      raffleId: data.raffleId,
      createdBy: session.id
    })

    return NextResponse.json({ success: true, quiz })
  } catch (error) {
    console.error("Failed to create quiz:", error)
    return NextResponse.json({ error: "Failed to create quiz" }, { status: 500 })
  }
}