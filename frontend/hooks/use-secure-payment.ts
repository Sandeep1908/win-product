"use client"

import { useState } from "react"
import { toast } from "sonner"

interface PaymentData {
  raffleId: string
  quantity: number
  amount: number
}

export function useSecurePayment() {
  const [isProcessing, setIsProcessing] = useState(false)

  const createSecureOrder = async (data: PaymentData) => {
    setIsProcessing(true)
    try {
      const response = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      const result = await response.json()

      if (!response.ok) {
        if (result.kycRequired) {
          toast.error('KYC verification required for high-value transactions')
          return { requiresKYC: true }
        }
        throw new Error(result.error)
      }

      return { success: true, order: result }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Payment failed')
      return { success: false }
    } finally {
      setIsProcessing(false)
    }
  }

  const checkKYCStatus = async () => {
    try {
      const response = await fetch('/api/kyc/status')
      const result = await response.json()
      return result.status === 'verified'
    } catch (error) {
      return false
    }
  }

  return {
    createSecureOrder,
    checkKYCStatus,
    isProcessing
  }
}