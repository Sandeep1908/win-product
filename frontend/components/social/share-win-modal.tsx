"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Share2, Twitter, Facebook, Copy, Check } from "lucide-react"

interface ShareWinModalProps {
  open: boolean
  onClose: () => void
  win: {
    raffleName: string
    prize: string
    winDate: string
  }
}

export function ShareWinModal({ open, onClose, win }: ShareWinModalProps) {
  const [message, setMessage] = useState(`🎉 I just won ${win.prize} in the ${win.raffleName} raffle on WinSphere! Join me for your chance to win amazing prizes! #WinSphere #Winner`)
  const [copied, setCopied] = useState(false)

  const shareUrl = `${window.location.origin}/raffles`
  
  const handleCopy = async () => {
    await navigator.clipboard.writeText(`${message} ${shareUrl}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleTwitterShare = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(shareUrl)}`
    window.open(url, '_blank')
  }

  const handleFacebookShare = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Your Win!
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-center p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
            <div className="text-4xl mb-2">🏆</div>
            <h3 className="font-bold text-lg">{win.prize}</h3>
            <p className="text-sm text-muted-foreground">{win.raffleName}</p>
            <p className="text-xs text-muted-foreground">{new Date(win.winDate).toLocaleDateString()}</p>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Customize your message:</label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            <Button onClick={handleTwitterShare} variant="outline" size="sm">
              <Twitter className="h-4 w-4 mr-2" />
              Twitter
            </Button>
            <Button onClick={handleFacebookShare} variant="outline" size="sm">
              <Facebook className="h-4 w-4 mr-2" />
              Facebook
            </Button>
            <Button onClick={handleCopy} variant="outline" size="sm">
              {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
          
          <Button onClick={onClose} className="w-full">
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}