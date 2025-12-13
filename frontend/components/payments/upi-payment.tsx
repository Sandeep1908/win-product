"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { QrCode, Smartphone } from "lucide-react"
import Image from "next/image"

interface UPIPaymentProps {
  open: boolean
  onClose: () => void
  amount: number
  raffleId: string
}

export function UPIPayment({ open, onClose, amount, raffleId }: UPIPaymentProps) {
  const [upiId, setUpiId] = useState("")
  const [loading, setLoading] = useState(false)
  const [qrCode, setQrCode] = useState("")
  const [upiLink, setUpiLink] = useState("")

  const handleUPIPayment = async () => {
    if (!upiId) return
    
    setLoading(true)
    try {
      const response = await fetch("/api/payments/upi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, raffleId, upiId })
      })
      
      if (response.ok) {
        const data = await response.json()
        setQrCode(data.qrCode)
        setUpiLink(data.upiLink)
      }
    } catch (error) {
      console.error("UPI payment error:", error)
    } finally {
      setLoading(false)
    }
  }

  const openUPIApp = () => {
    if (upiLink) {
      window.location.href = upiLink
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            UPI Payment - ₹{amount}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {!qrCode ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="upiId">Your UPI ID</Label>
                <Input
                  id="upiId"
                  placeholder="yourname@paytm"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                />
              </div>
              
              <Button 
                onClick={handleUPIPayment} 
                disabled={!upiId || loading}
                className="w-full"
              >
                {loading ? "Generating..." : "Generate UPI Payment"}
              </Button>
            </>
          ) : (
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <Image 
                  src={qrCode} 
                  alt="UPI QR Code" 
                  width={200} 
                  height={200}
                  className="border rounded-lg"
                />
              </div>
              
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Scan QR code with any UPI app or click below
                </p>
                
                <Button onClick={openUPIApp} className="w-full gap-2">
                  <QrCode className="h-4 w-4" />
                  Open UPI App
                </Button>
                
                <p className="text-xs text-muted-foreground">
                  After payment, your tickets will be automatically added to your account
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}