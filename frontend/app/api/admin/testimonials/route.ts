import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Testimonial } from '@/models/social'
import { getAdminSession } from '@/lib/admin-auth'

export async function GET() {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const testimonials = await Testimonial.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
    
    return NextResponse.json({ testimonials })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch testimonials' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id, isApproved, isPublic } = await request.json()
    
    if (!id) {
      return NextResponse.json({ error: 'Testimonial ID required' }, { status: 400 })
    }

    await connectDB()
    
    const updateData: any = {}
    if (typeof isApproved === 'boolean') updateData.isApproved = isApproved
    if (typeof isPublic === 'boolean') updateData.isPublic = isPublic

    const testimonial = await Testimonial.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('userId', 'name email')

    if (!testimonial) {
      return NextResponse.json({ error: 'Testimonial not found' }, { status: 404 })
    }

    return NextResponse.json({ testimonial, message: 'Testimonial updated' })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update testimonial' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await getAdminSession()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json({ error: 'Testimonial ID required' }, { status: 400 })
    }

    await connectDB()
    await Testimonial.findByIdAndDelete(id)

    return NextResponse.json({ message: 'Testimonial deleted' })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete testimonial' }, { status: 500 })
  }
}
