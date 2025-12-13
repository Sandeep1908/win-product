"use client"

import { Button } from "@/components/ui/button"
import { Share2, Twitter, Facebook, MessageCircle, Copy } from "lucide-react"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

interface SocialShareProps {
  raffleId: string
  title: string
  prize: string
}

export function SocialShare({ raffleId, title, prize }: SocialShareProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { toast } = useToast()
  
  const shareUrl = `${window.location.origin}/raffles/${raffleId}`
  const shareText = `🎉 Check out this amazing raffle: ${title} - Win ${prize}! Enter now on WinSphere`

  const handleShare = (platform: string) => {
    let url = ""
    
    switch (platform) {
      case "twitter":
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`
        break
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
        break
      case "whatsapp":
        url = `https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`
        break
      case "copy":
        navigator.clipboard.writeText(shareUrl)
        toast({ title: "Link copied!", description: "Share link copied to clipboard" })
        return
    }
    
    if (url) {
      window.open(url, "_blank", "width=600,height=400")
    }
  }

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-2"
      >
        <Share2 className="h-4 w-4" />
        Share
      </Button>
      
      {isOpen && (
        <div className="absolute top-full mt-2 right-0 bg-background border rounded-lg shadow-lg p-2 z-10">
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleShare("twitter")}
              className="gap-2"
            >
              <Twitter className="h-4 w-4" />
              Twitter
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleShare("facebook")}
              className="gap-2"
            >
              <Facebook className="h-4 w-4" />
              Facebook
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleShare("whatsapp")}
              className="gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleShare("copy")}
              className="gap-2"
            >
              <Copy className="h-4 w-4" />
              Copy
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}