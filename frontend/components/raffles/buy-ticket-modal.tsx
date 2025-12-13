"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Zap, Trophy, Gift, User, LogIn, Shield } from "lucide-react"
import { QuizModal } from "./quiz-modal"
import { useUser } from "@/contexts/user-context"
import { SecurityAlert } from "@/components/security/security-alert"
import { useSecurePayment } from "@/hooks/use-secure-payment"
import Link from "next/link"

interface BuyTicketModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  raffle: {
    _id: string
    title: string
    ticketPrice: number
    totalTickets: number
    soldTickets: number
    requiresQuiz: boolean
  }
}

export function BuyTicketModal({ open, onOpenChange, raffle }: BuyTicketModalProps) {
  const [quizOpen, setQuizOpen] = useState(false)
  const [kycStatus, setKycStatus] = useState<string>('not_submitted')
  const [showKycAlert, setShowKycAlert] = useState(false)
  const { user } = useUser()
  const router = useRouter()
  const { checkKYCStatus } = useSecurePayment()

  useEffect(() => {
    if (user && raffle.ticketPrice > 10000) {
      checkKYCStatus().then(isVerified => {
        if (!isVerified) {
          setShowKycAlert(true)
        }
      })
    }
  }, [user, raffle.ticketPrice])

  const handleFreeEntry = () => {
    if (!user) {
      onOpenChange(false)
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`)
      return
    }

    onOpenChange(false)
    setQuizOpen(true)
  }

  const handlePurchase = () => {
    if (!user) {
      onOpenChange(false)
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`)
      return
    }
    
    window.open(`/raffles/${raffle._id}/purchase`, '_blank')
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
            {/* Security Alerts */}
            {showKycAlert && raffle.ticketPrice > 10000 && (
              <SecurityAlert 
                type="kyc-required" 
                message={`KYC verification required for raffles above ₹10,000. Current prize value: ₹${raffle.ticketPrice.toLocaleString()}`}
              />
            )}

            {/* User Status */}
            {user ? (
              <Alert>
                <User className="h-4 w-4" />
                <AlertDescription>
                  Welcome back, <strong>{user.name}</strong>! Choose your entry method below.
                  {showKycAlert && (
                    <div className="mt-2">
                      <Link href="/dashboard/kyc" className="text-primary hover:underline font-medium">
                        Complete KYC Verification →
                      </Link>
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            ) : (
              <Alert>
                <LogIn className="h-4 w-4" />
                <AlertDescription>
                  You'll need to <strong>login or create an account</strong> to enter this raffle.
                </AlertDescription>
              </Alert>
            )}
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
                {user ? 'Start Quiz - Free Entry' : 'Login to Start Quiz'}
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                className="w-full" 
                size="lg" 
                onClick={handlePurchase}
                disabled={showKycAlert && raffle.ticketPrice > 10000}
              >
                {showKycAlert && raffle.ticketPrice > 10000 ? (
                  <>
                    <Shield className="mr-2 h-4 w-4" />
                    KYC Required
                  </>
                ) : user?.isPremium ? (
                  <>
                    Buy Tickets - <span className="line-through text-muted-foreground">₹{raffle.ticketPrice}</span>
                    <span className="ml-1 text-green-600">₹{Math.round(raffle.ticketPrice * (1 - (user.premiumTier === 'basic' ? 0.1 : user.premiumTier === 'pro' ? 0.2 : 0.3)))}</span>
                  </>
                ) : user ? (
                  `Buy Tickets - ₹${raffle.ticketPrice}`
                ) : (
                  'Login to Buy Tickets'
                )}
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
