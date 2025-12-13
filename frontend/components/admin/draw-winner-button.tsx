"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Trophy, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface DrawWinnerButtonProps {
  raffleId: string
  raffleName: string
  onWinnerDrawn?: () => void
}

export function DrawWinnerButton({ raffleId, raffleName, onWinnerDrawn }: DrawWinnerButtonProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const drawWinner = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/raffles/${raffleId}/draw-winner`, {
        method: "POST"
      })
      
      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Winner Selected!",
          description: `Ticket ${data.winner.ticketNumber} is the winner!`
        })
        onWinnerDrawn?.()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to draw winner",
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to draw winner",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className="gap-2" disabled={loading}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trophy className="h-4 w-4" />
          )}
          Draw Winner
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Draw Winner for {raffleName}?</AlertDialogTitle>
          <AlertDialogDescription>
            This will randomly select a winner from all ticket holders. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={drawWinner} disabled={loading}>
            {loading ? "Drawing..." : "Draw Winner"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}