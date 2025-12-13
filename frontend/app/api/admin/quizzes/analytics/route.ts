import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Quiz } from '@/models/quiz'
import { QuizAttempt } from '@/models/quiz-attempt'

export async function GET() {
  try {
    await connectDB()
    
    const totalQuizzes = await Quiz.countDocuments({ isTemplate: true })
    const activeQuizzes = await Quiz.countDocuments({ isTemplate: true, isActive: true })
    const totalAttempts = await QuizAttempt.countDocuments()
    const passedAttempts = await QuizAttempt.countDocuments({ passed: true })
    
    const categoryStats = await Quiz.aggregate([
      { $match: { isTemplate: true, isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
    
    const difficultyStats = await Quiz.aggregate([
      { $match: { isTemplate: true, isActive: true } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
    
    const recentAttempts = await QuizAttempt.find()
      .populate('quizId', 'title category difficulty')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(10)
    
    const averageScores = await QuizAttempt.aggregate([
      { $group: { 
        _id: '$quizId',
        avgScore: { $avg: '$score' },
        totalAttempts: { $sum: 1 },
        passRate: { $avg: { $cond: ['$passed', 1, 0] } }
      }},
      { $lookup: {
        from: 'quizzes',
        localField: '_id',
        foreignField: '_id',
        as: 'quiz'
      }},
      { $unwind: '$quiz' },
      { $project: {
        title: '$quiz.title',
        category: '$quiz.category',
        difficulty: '$quiz.difficulty',
        avgScore: { $round: ['$avgScore', 1] },
        totalAttempts: 1,
        passRate: { $round: [{ $multiply: ['$passRate', 100] }, 1] }
      }},
      { $sort: { totalAttempts: -1 } },
      { $limit: 10 }
    ])
    
    return NextResponse.json({
      overview: {
        totalQuizzes,
        activeQuizzes,
        totalAttempts,
        passRate: totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0
      },
      categoryStats,
      difficultyStats,
      recentAttempts,
      averageScores
    })
  } catch (error) {
    console.error('Quiz analytics error:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}