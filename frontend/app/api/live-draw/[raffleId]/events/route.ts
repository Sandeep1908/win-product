import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { LiveDraw } from '@/models/live-draw'
import { Raffle } from '@/models/raffle'

// Track active connections per raffle
const activeConnections = new Map<string, Set<string>>()

function generateConnectionId(): string {
  return Math.random().toString(36).substring(2, 15)
}

function addConnection(raffleId: string, connectionId: string) {
  if (!activeConnections.has(raffleId)) {
    activeConnections.set(raffleId, new Set())
  }
  activeConnections.get(raffleId)!.add(connectionId)
}

function removeConnection(raffleId: string, connectionId: string) {
  const connections = activeConnections.get(raffleId)
  if (connections) {
    connections.delete(connectionId)
    if (connections.size === 0) {
      activeConnections.delete(raffleId)
    }
  }
}

function getViewerCount(raffleId: string): number {
  return activeConnections.get(raffleId)?.size || 0
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ raffleId: string }> }
) {
  const { raffleId } = await params
  const encoder = new TextEncoder()
  const connectionId = generateConnectionId()
  
  // Add this connection
  addConnection(raffleId, connectionId)
  
  const stream = new ReadableStream({
    start(controller) {
      const sendEvent = (data: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
      }

      const checkUpdates = async () => {
        try {
          await connectDB()
          let liveDraw = await LiveDraw.findOne({ raffleId })
            .populate('raffleId', 'title prize')
            .populate('winnerId', 'name')
          
          // Auto-create if doesn't exist
          if (!liveDraw) {
            const raffle = await Raffle.findById(raffleId)
            if (raffle) {
              const scheduledTime = new Date(raffle.drawDate.getTime() - 30 * 60 * 1000)
              
              liveDraw = new LiveDraw({
                raffleId,
                status: 'scheduled',
                scheduledTime,
                viewerCount: 0,
                drawSeed: Math.random().toString(36).substring(2, 15),
                chatEnabled: true
              })
              
              await liveDraw.save()
              liveDraw = await LiveDraw.findById(liveDraw._id)
                .populate('raffleId', 'title prize')
                .populate('winnerId', 'name')
            }
          }
          
          if (liveDraw) {
            const currentViewerCount = getViewerCount(raffleId)
            
            // Update viewer count in database if different
            if (liveDraw.viewerCount !== currentViewerCount) {
              await LiveDraw.findByIdAndUpdate(liveDraw._id, {
                viewerCount: currentViewerCount
              })
            }
            
            sendEvent({
              type: 'update',
              liveDraw: {
                _id: liveDraw._id,
                status: liveDraw.status,
                viewerCount: currentViewerCount,
                winnerId: liveDraw.winnerId,
                winnerTicket: liveDraw.winnerTicket,
                scheduledTime: liveDraw.scheduledTime
              }
            })
          }
        } catch (error) {
          sendEvent({ type: 'error', message: 'Failed to fetch updates' })
        }
      }

      // Send initial data
      checkUpdates()
      
      // Send updates every 2 seconds
      const interval = setInterval(checkUpdates, 2000)
      
      // Send heartbeat every 30 seconds
      const heartbeat = setInterval(() => {
        sendEvent({ type: 'heartbeat', timestamp: Date.now() })
      }, 30000)

      // Cleanup on close
      const cleanup = () => {
        removeConnection(raffleId, connectionId)
        clearInterval(interval)
        clearInterval(heartbeat)
        controller.close()
      }

      request.signal.addEventListener('abort', cleanup)
      
      // Also cleanup on controller close
      controller.enqueue = new Proxy(controller.enqueue, {
        apply(target, thisArg, args) {
          try {
            return target.apply(thisArg, args)
          } catch (error) {
            cleanup()
            throw error
          }
        }
      })
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    }
  })
}