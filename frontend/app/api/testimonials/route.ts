import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Testimonial } from '@/models/social'
import { User } from '@/models/user'
import { getSession } from '@/lib/auth'
import { createAdminNotification } from '@/lib/admin-notifications'

export async function GET() {
  try {
    await connectDB()
    const testimonials = await Testimonial.find({ isApproved: true, isPublic: true })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .limit(20)
    return NextResponse.json({ testimonials })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch testimonials' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { content, rating } = await request.json()
    
    if (!content || !rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    await connectDB()
    
    const testimonial = await Testimonial.create({
      userId: session.id,
      content,
      rating,
      isApproved: false
    })

    // Notify admin
    try {
      const user = await User.findById(session.id)
      if (user) {
        await createAdminNotification(
          'testimonial',
          'New Testimonial Submitted',
          `${user.name} submitted a ${rating}-star testimonial`,
          '/admin/testimonials',
          { userId: session.id, testimonialId: testimonial._id, rating }
        )
      }
    } catch (error) {
      console.error('Failed to create admin notification:', error)
    }

    return NextResponse.json({ testimonial, message: 'Testimonial submitted for review' })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to submit testimonial' }, { status: 500 })
  }
}
