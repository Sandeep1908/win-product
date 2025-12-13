import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Quiz } from '@/models/quiz'
import { QuizAttempt } from '@/models/quiz-attempt'
import { getSession } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    await connectDB()

    const quiz = await Quiz.findById(id).select('-questions.correctAnswer -questions.explanation')
    if (!quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
    }

    // Check if user can attempt
    const attemptCount = await QuizAttempt.countDocuments({
      userId: session.id,
      quizId: id
    })

    const passedAttempt = await QuizAttempt.findOne({
      userId: session.id,
      quizId: id,
      passed: true
    })

    if (attemptCount >= quiz.attemptsAllowed || passedAttempt) {
      return NextResponse.json({ error: 'Cannot attempt this quiz' }, { status: 403 })
    }

    return NextResponse.json({ quiz })
  } catch (error) {
    console.error('Failed to fetch quiz:', error)
    return NextResponse.json({ error: 'Failed to fetch quiz' }, { status: 500 })
  }
}
