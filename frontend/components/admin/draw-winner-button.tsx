"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Trophy, Loader2, AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import confetti from "canvas-confetti"

interface DrawWinnerButtonProps {
  raffleId: string
  raffleName: string
}

export function DrawWinnerButton({ raffleId, raffleName }: DrawWinnerButtonProps) {
  const [loading, setLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [winner, setWinner] = useState<any>(null)
  const { toast } = useToast()

  const conductDraw = async () => {

    setLoading(true)
    try {
      const res = await fetch(`/api/admin/raffles/${raffleId}/conduct-draw`, {
        method: 'POST'
      })
      const data = await res.json()

      if (res.ok) {
        setWinner(data.winner)
        setShowResult(true)
        
        // Trigger confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        })

        toast({
          title: "Draw Completed!",
          description: `Winner: ${data.winner.name}`
        })

        setTimeout(() => window.location.reload(), 3000)
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to conduct draw",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        size="sm"
        onClick={() => setShowConfirm(true)}
        disabled={loading}
      >
        <Trophy className="mr-2 h-4 w-4" />
        Conduct Draw
      </Button>

      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Confirm Draw
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to conduct the draw for <strong>{raffleName}</strong>?
              <br />
              <span className="text-destructive">This action cannot be undone!</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirm(false)} disabled={loading}>
              Cancel
            </Button>
            <Button onClick={() => { setShowConfirm(false); conductDraw(); }} disabled={loading}>
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trophy className="mr-2 h-4 w-4" />
              )}
              Conduct Draw
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showResult} onOpenChange={setShowResult}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-2xl">🎉 Winner Selected!</DialogTitle>
            <DialogDescription>
              The draw has been completed successfully
            </DialogDescription>
          </DialogHeader>
          {winner && (
            <div className="space-y-4 py-4">
              <div className="rounded-lg bg-primary/10 p-4">
                <p className="text-sm text-muted-foreground">Winner</p>
                <p className="text-xl font-bold">{winner.name}</p>
              </div>
              <div className="rounded-lg bg-secondary p-4">
                <p className="text-sm text-muted-foreground">Ticket Number</p>
                <p className="text-lg font-mono font-bold">{winner.ticketNumber}</p>
              </div>
              <div className="rounded-lg bg-secondary p-4">
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="text-sm">{winner.email}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
