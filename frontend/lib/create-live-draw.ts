import { LiveDraw } from '@/models/live-draw'
import { generateDrawSeed } from './live-draw'

export async function createLiveDrawForRaffle(raffleId: string, drawDate: Date) {
  try {
    // Schedule live draw 30 minutes before raffle draw date
    const scheduledTime = new Date(drawDate.getTime() - 30 * 60 * 1000)
    
    const liveDraw = new LiveDraw({
      raffleId,
      status: 'scheduled',
      scheduledTime,
      viewerCount: 0,
      drawSeed: generateDrawSeed(),
      chatEnabled: true
    })
    
    await liveDraw.save()
    return liveDraw
  } catch (error) {
    console.error('Failed to create live draw:', error)
    throw error
  }
}