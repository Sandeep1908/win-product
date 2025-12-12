"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Zap, Trophy, Gift } from "lucide-react"
import { QuizModal } from "./quiz-modal"

interface BuyTicketModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  raffle: {
    _id: string
    title: string
    totalTickets: number
    soldTickets: number
    requiresQuiz: boolean
  }
  user?: {
    name: string
    email: string
  } | null
}

export function BuyTicketModal({ open, onOpenChange, raffle, user }: BuyTicketModalProps) {
  const [quizOpen, setQuizOpen] = useState(false)

  const handleFreeEntry = () => {
    if (!user) {
      window.location.href = "/login?redirect=" + encodeURIComponent(window.location.pathname)
      return
    }

    onOpenChange(false)
    setQuizOpen(true)
  }

  const handleQuizSuccess = () => {
    setQuizOpen(false)
    window.location.reload()
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enter Contest</DialogTitle>
            <DialogDescription>{raffle.title}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="text-center space-y-2">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-2">
                <Gift className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Free Entry Available!</h3>
              <p className="text-sm text-muted-foreground">
                Complete a quick skill quiz to earn your free entry. No purchase necessary.
              </p>
            </div>

            <div className="grid gap-3">
              <div className="flex items-center gap-3 p-4 border rounded-lg bg-primary/5">
                <Zap className="w-5 h-5 text-primary shrink-0" />
                <div className="flex-1 text-sm">
                  <p className="font-medium">Free Quiz Entry</p>
                  <p className="text-muted-foreground">Answer questions to enter</p>
                </div>
                <Trophy className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>

            <div className="space-y-3">
              <Button className="w-full" size="lg" onClick={handleFreeEntry}>
                <Zap className="mr-2 h-5 w-5" />
                Start Quiz - Free Entry
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                No purchase necessary. Quiz required for free entry to comply with skill-based contest regulations.
              </p>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Entries Remaining</span>
                <span className="font-medium">
                  {raffle.totalTickets - raffle.soldTickets} / {raffle.totalTickets}
                </span>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <QuizModal
        open={quizOpen}
        onClose={() => setQuizOpen(false)}
        raffleId={raffle._id}
        raffleTitle={raffle.title}
        onSuccess={handleQuizSuccess}
      />
    </>
  )
}
