import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Quiz } from '@/models/quiz'
import { QuizAttempt } from '@/models/quiz-attempt'
import { Ticket } from '@/models/ticket'
import { Raffle } from '@/models/raffle'
import { getSession } from '@/lib/auth'
import { addXP, checkAchievement } from '@/lib/gamification'
import { UserLevel } from '@/models/user-achievement'

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const { quizId, answers, timeSpent } = await request.json()

    // Get quiz
    const quiz = await Quiz.findById(quizId)
    if (!quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
    }

    // Check attempts
    const attemptCount = await QuizAttempt.countDocuments({
      userId: session.id,
      quizId
    })

    if (attemptCount >= quiz.attemptsAllowed) {
      return NextResponse.json({ error: 'No attempts remaining' }, { status: 400 })
    }

    // Calculate score
    let correctAnswers = 0
    answers.forEach((answer: any) => {
      const question = quiz.questions[answer.questionIndex]
      if (question && question.correctAnswer === answer.selectedAnswer) {
        correctAnswers++
      }
    })

    const score = Math.round((correctAnswers / quiz.questions.length) * 100)
    const passed = score >= quiz.passingScore

    // Save attempt
    const attempt = await QuizAttempt.create({
      userId: session.id,
      quizId,
      raffleId: quiz.raffleId,
      answers,
      score,
      passed,
      timeSpent
    })

    // If passed, generate free ticket
    let ticket = null
    if (passed && quiz.raffleId) {
      const raffle = await Raffle.findById(quiz.raffleId)
      if (raffle && raffle.status === 'active') {
        // Generate ticket number
        const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

        ticket = await Ticket.create({
          userId: session.id,
          raffleId,
          ticketNumber,
          entryMethod: 'quiz',
          quizAttemptId: attempt._id,
          status: 'active'
        })

        // Update raffle sold tickets
        raffle.soldTickets += 1
        await raffle.save()

        // Award XP with premium multiplier
        const { User } = await import('@/models/user')
        const user = await User.findById(session.id)
        let xpAmount = 20
        if (user?.isPremium && user.premiumExpiresAt && new Date(user.premiumExpiresAt) > new Date()) {
          const multipliers = { basic: 1, pro: 2, elite: 3 }
          const multiplier = multipliers[user.premiumTier as keyof typeof multipliers] || 1
          xpAmount = 20 * multiplier
        }
        await addXP(session.id, xpAmount, 'Passed quiz')

        // Update quiz stats
        let userLevel = await UserLevel.findOne({ userId: session.id })
        if (!userLevel) {
          userLevel = await UserLevel.create({ userId: session.id })
        }
        userLevel.totalQuizzesPassed += 1
        await userLevel.save()

        // Check achievement
        if (userLevel.totalQuizzesPassed >= 10) {
          await checkAchievement(session.id, 'QUIZ_MASTER')
        }

        // Send email
        try {
          if (user) {
            const { sendEmail, emailTemplates } = await import('@/lib/email')
            await sendEmail(
              user.email,
              'Quiz Passed - Free Ticket Earned!',
              emailTemplates.quizPass(
                user.name,
                quiz.title,
                score,
                ticket.ticketNumber,
                raffle.title
              )
            )
          }
        } catch (emailError) {
          console.error('Failed to send quiz pass email:', emailError)
        }
      }
    }

    return NextResponse.json({
      success: true,
      passed,
      score,
      correctAnswers,
      totalQuestions: quiz.questions.length,
      ticket: ticket ? {
        ticketNumber: ticket.ticketNumber,
        raffleId: ticket.raffleId
      } : null,
      attemptsRemaining: quiz.attemptsAllowed - attemptCount - 1
    })
  } catch (error) {
    console.error('Failed to submit quiz:', error)
    return NextResponse.json({ error: 'Failed to submit quiz' }, { status: 500 })
  }
}
