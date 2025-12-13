import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Quiz } from '@/models/quiz'
import { QuizAttempt } from '@/models/quiz-attempt'
import { getSession } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    // Get all active quizzes (templates, not raffle-specific)
    const quizzes = await Quiz.find({ isActive: true, isTemplate: true })
      .select('title category difficulty passingScore timeLimit attemptsAllowed')
      .lean()

    // Get user's attempts for each quiz
    const quizzesWithAttempts = await Promise.all(
      quizzes.map(async (quiz) => {
        const attempts = await QuizAttempt.countDocuments({
          userId: session.id,
          quizId: quiz._id
        })

        const passedAttempt = await QuizAttempt.findOne({
          userId: session.id,
          quizId: quiz._id,
          passed: true
        })

        return {
          ...quiz,
          attemptsUsed: attempts,
          hasPassed: !!passedAttempt,
          canAttempt: attempts < quiz.attemptsAllowed && !passedAttempt
        }
      })
    )

    return NextResponse.json({ quizzes: quizzesWithAttempts })
  } catch (error) {
    console.error('Failed to fetch quizzes:', error)
    return NextResponse.json({ error: 'Failed to fetch quizzes' }, { status: 500 })
  }
}
