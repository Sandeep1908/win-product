import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { UserProfile } from '@/models/social'
import { UserLevel } from '@/models/user-achievement'
import { getSession } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    await connectDB()
    
    let profile = await UserProfile.findOne({ userId: session.id })
    if (!profile) {
      profile = await UserProfile.create({
        userId: session.id,
        displayName: session.name || 'User'
      })
    } else {
      // Update lastActive on profile view
      profile.lastActive = new Date()
      await profile.save()
    }
    
    // Get gamification stats from UserLevel
    const userLevel = await UserLevel.findOne({ userId: session.id })
    
    return NextResponse.json({ 
      profile,
      stats: {
        level: userLevel?.level || 1,
        totalWins: userLevel?.totalWins || 0,
        totalTickets: userLevel?.totalTicketsPurchased || 0,
        achievements: userLevel?.badges || []
      }
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { displayName, bio, isPublic } = await request.json()
    await connectDB()
    
    const profile = await UserProfile.findOneAndUpdate(
      { userId: session.id },
      { displayName, bio, isPublic, lastActive: new Date() },
      { new: true, upsert: true }
    )
    
    return NextResponse.json({ profile })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}