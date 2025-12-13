import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Quiz } from '@/models/quiz'

export async function GET(request: Request) {
  try {
    await connectDB()
    
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const difficulty = searchParams.get('difficulty')
    
    const filter: any = {}
    if (category && category !== 'all') filter.category = category
    if (difficulty && difficulty !== 'all') filter.difficulty = difficulty
    
    const quizzes = await Quiz.find(filter)
      .select('-questions.correctAnswer -questions.explanation')
      .sort({ createdAt: -1 })
    
    return NextResponse.json({ quizzes })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch quizzes' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await connectDB()
    
    const data = await request.json()
    const quiz = new Quiz({
      ...data,
      isTemplate: true,
      isActive: true
    })
    await quiz.save()
    
    return NextResponse.json({ quiz }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create quiz' }, { status: 500 })
  }
}