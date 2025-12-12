"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Trophy, Loader2 } from "lucide-react"

interface PickWinnerButtonProps {
  raffleId: string
}

export function PickWinnerButton({ raffleId }: PickWinnerButtonProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handlePickWinner = async () => {
    setLoading(true)

    try {
      const res = await fetch(`/api/admin/raffles/${raffleId}/pick-winner`, {
        method: "POST",
      })

      const data = await res.json()

      if (res.ok) {
        toast({
          title: "Winner Selected!",
          description: `${data.winner.name} has won with ticket ${data.winner.ticketNumber}`,
        })
        setOpen(false)
        window.location.reload()
      } else {
        throw new Error(data.error || "Failed to pick winner")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Trophy className="mr-2 h-4 w-4" />
          Pick Winner
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pick a Winner</DialogTitle>
          <DialogDescription>
            This will randomly select a winner from all tickets sold for this raffle. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handlePickWinner} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Selecting...
              </>
            ) : (
              <>
                <Trophy className="mr-2 h-4 w-4" />
                Pick Winner
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
