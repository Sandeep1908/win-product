import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { Quiz } from "@/models/quiz"

export async function POST(request: Request) {
  try {
    await connectDB()
    const { raffleId } = await request.json()

    // Check if quiz already exists
    const existingQuiz = await Quiz.findOne({ raffleId })
    if (existingQuiz) {
      return NextResponse.json({ message: "Quiz already exists" })
    }

    // Create sample quiz
    const quiz = await Quiz.create({
      raffleId,
      questions: [
        {
          question: "What is the capital of India?",
          options: ["Mumbai", "New Delhi", "Kolkata", "Chennai"],
          correctAnswer: 1
        },
        {
          question: "Which planet is known as the Red Planet?",
          options: ["Venus", "Mars", "Jupiter", "Saturn"],
          correctAnswer: 1
        },
        {
          question: "What is 2 + 2?",
          options: ["3", "4", "5", "6"],
          correctAnswer: 1
        }
      ],
      passingScore: 70,
      timeLimit: 120,
      attemptsAllowed: 3
    })

    return NextResponse.json({ success: true, quiz })
  } catch (error) {
    console.error("Failed to create quiz:", error)
    return NextResponse.json({ error: "Failed to create quiz" }, { status: 500 })
  }
}