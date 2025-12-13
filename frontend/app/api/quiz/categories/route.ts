import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Quiz } from '@/models/quiz'

export async function GET() {
  try {
    await connectDB()
    
    const categories = await Quiz.aggregate([
      { $match: { isActive: true, isTemplate: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
    
    const difficulties = await Quiz.aggregate([
      { $match: { isActive: true, isTemplate: true } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
    
    return NextResponse.json({ 
      categories: categories.map(c => ({ name: c._id, count: c.count })),
      difficulties: difficulties.map(d => ({ name: d._id, count: d.count }))
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 })
  }
}