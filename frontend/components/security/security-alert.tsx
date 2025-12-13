"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, AlertTriangle, Info } from "lucide-react"

interface SecurityAlertProps {
  type: 'kyc-required' | 'age-verification' | 'state-restriction' | 'rate-limit'
  message?: string
}

export function SecurityAlert({ type, message }: SecurityAlertProps) {
  const getAlertConfig = () => {
    switch (type) {
      case 'kyc-required':
        return {
          icon: <Shield className="h-4 w-4" />,
          title: 'KYC Verification Required',
          description: message || 'Complete KYC verification to participate in high-value raffles (>₹10,000)',
          variant: 'default' as const
        }
      case 'age-verification':
        return {
          icon: <AlertTriangle className="h-4 w-4" />,
          title: 'Age Verification Required',
          description: message || 'You must be 18 or older to participate in raffles',
          variant: 'destructive' as const
        }
      case 'state-restriction':
        return {
          icon: <AlertTriangle className="h-4 w-4" />,
          title: 'State Restriction',
          description: message || 'Lottery participation is not allowed in your state',
          variant: 'destructive' as const
        }
      case 'rate-limit':
        return {
          icon: <Info className="h-4 w-4" />,
          title: 'Too Many Requests',
          description: message || 'Please wait before making another request',
          variant: 'default' as const
        }
      default:
        return {
          icon: <Info className="h-4 w-4" />,
          title: 'Security Notice',
          description: message || 'Security verification required',
          variant: 'default' as const
        }
    }
  }

  const config = getAlertConfig()

  return (
    <Alert variant={config.variant}>
      {config.icon}
      <AlertDescription>
        <strong>{config.title}:</strong> {config.description}
      </AlertDescription>
    </Alert>
  )
}