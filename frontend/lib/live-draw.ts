export function generateDrawSeed(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export function selectWinnerFromSeed(seed: string, totalTickets: number): number {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash) % totalTickets + 1
}

export function formatViewerCount(count: number): string {
  if (count < 1000) return count.toString()
  if (count < 1000000) return `${(count / 1000).toFixed(1)}K`
  return `${(count / 1000000).toFixed(1)}M`
}

export function getDrawStatus(scheduledTime: Date, status: string): {
  label: string
  color: string
  isLive: boolean
} {
  const now = new Date()
  const scheduled = new Date(scheduledTime)
  
  if (status === 'live') {
    return { label: 'LIVE NOW', color: 'text-red-600', isLive: true }
  }
  
  if (status === 'completed') {
    return { label: 'Completed', color: 'text-green-600', isLive: false }
  }
  
  if (status === 'cancelled') {
    return { label: 'Cancelled', color: 'text-gray-600', isLive: false }
  }
  
  if (now < scheduled) {
    const diff = scheduled.getTime() - now.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    
    if (hours > 0) {
      return { label: `Starts in ${hours}h ${minutes}m`, color: 'text-blue-600', isLive: false }
    } else {
      return { label: `Starts in ${minutes}m`, color: 'text-blue-600', isLive: false }
    }
  }
  
  return { label: 'Scheduled', color: 'text-blue-600', isLive: false }
}