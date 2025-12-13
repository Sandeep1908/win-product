import { connectDB } from './db'
import { AuditLog } from '@/models/audit-log'

export interface AuditLogEntry {
  userId?: string
  action: string
  resource: string
  details?: any
  ipAddress?: string
  userAgent?: string
  success: boolean
  errorMessage?: string
}

export async function logAuditEvent(entry: AuditLogEntry): Promise<void> {
  try {
    await connectDB()
    
    const auditLog = new AuditLog({
      userId: entry.userId,
      action: entry.action,
      resource: entry.resource,
      details: entry.details,
      ipAddress: entry.ipAddress,
      userAgent: entry.userAgent,
      success: entry.success,
      errorMessage: entry.errorMessage,
      timestamp: new Date()
    })

    await auditLog.save()
  } catch (error) {
    console.error('Audit logging failed:', error)
    // Don't throw error to avoid breaking main functionality
  }
}

// Predefined audit actions
export const AUDIT_ACTIONS = {
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_REGISTER: 'USER_REGISTER',
  PASSWORD_RESET: 'PASSWORD_RESET',
  KYC_SUBMIT: 'KYC_SUBMIT',
  KYC_VERIFY: 'KYC_VERIFY',
  TICKET_PURCHASE: 'TICKET_PURCHASE',
  PAYMENT_CREATE: 'PAYMENT_CREATE',
  PAYMENT_VERIFY: 'PAYMENT_VERIFY',
  RAFFLE_CREATE: 'RAFFLE_CREATE',
  RAFFLE_DRAW: 'RAFFLE_DRAW',
  PRIZE_CLAIM: 'PRIZE_CLAIM',
  TDS_DEDUCT: 'TDS_DEDUCT',
  ADMIN_LOGIN: 'ADMIN_LOGIN',
  SECURITY_VIOLATION: 'SECURITY_VIOLATION'
} as const

export type AuditAction = typeof AUDIT_ACTIONS[keyof typeof AUDIT_ACTIONS]

// Helper functions for common audit events
export async function logUserLogin(userId: string, ipAddress: string, userAgent: string, success: boolean, errorMessage?: string) {
  await logAuditEvent({
    userId,
    action: AUDIT_ACTIONS.USER_LOGIN,
    resource: 'auth',
    ipAddress,
    userAgent,
    success,
    errorMessage
  })
}

export async function logPaymentEvent(userId: string, action: AuditAction, details: any, success: boolean, errorMessage?: string) {
  await logAuditEvent({
    userId,
    action,
    resource: 'payment',
    details,
    success,
    errorMessage
  })
}

export async function logSecurityViolation(userId: string | undefined, details: any, ipAddress: string, userAgent: string) {
  await logAuditEvent({
    userId,
    action: AUDIT_ACTIONS.SECURITY_VIOLATION,
    resource: 'security',
    details,
    ipAddress,
    userAgent,
    success: false
  })
}