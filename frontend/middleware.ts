import { NextRequest, NextResponse } from 'next/server'
import { apiRateLimit, loginRateLimit, paymentRateLimit } from '@/lib/rate-limit'

export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  
  // Security headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  // Allow Razorpay iframe
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  
  // CSP for XSS protection - Allow Razorpay
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://*.razorpay.com va.vercel-scripts.com",
    "style-src 'self' 'unsafe-inline' fonts.googleapis.com https://checkout.razorpay.com",
    "font-src 'self' fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https://api.razorpay.com https://*.razorpay.com va.vercel-scripts.com",
    "frame-src https://api.razorpay.com https://checkout.razorpay.com",
    "child-src https://api.razorpay.com https://checkout.razorpay.com blob:",
    "worker-src 'self' blob:"
  ].join('; ')
  
  response.headers.set('Content-Security-Policy', csp)

  // Rate limiting for API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    let rateLimitResult
    
    if (request.nextUrl.pathname.includes('/auth/login')) {
      rateLimitResult = loginRateLimit(request)
    } else if (request.nextUrl.pathname.includes('/payments/')) {
      rateLimitResult = paymentRateLimit(request)
    } else {
      rateLimitResult = apiRateLimit(request)
    }
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: 'Too many requests', retryAfter: rateLimitResult.resetTime },
        { status: 429 }
      )
    }
    
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString())
  }

  return response
}

export const config = {
  matcher: [
    '/api/:path*',
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}