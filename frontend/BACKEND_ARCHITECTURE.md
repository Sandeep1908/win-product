# Backend Architecture Guide

## Current Setup: Next.js API Routes ✅

**Recommendation: KEEP IT** for your Indian raffle platform MVP.

---

## Why Next.js API Routes Work for You

### ✅ Advantages
1. **Single Deployment** - Deploy frontend + backend together (Vercel/AWS)
2. **No CORS Issues** - Same origin for API and UI
3. **Fast Development** - Build features quickly
4. **Cost Effective** - One server, lower hosting costs
5. **Good for India** - Works well with Indian cloud providers

### ❌ When to Separate Backend
- When you need 100k+ concurrent users
- When building native mobile apps
- When you need microservices
- When backend needs different tech stack

---

## Improved Backend Structure

```
app/api/
├── v1/                          # Versioned APIs
│   ├── raffles/
│   │   ├── route.ts            # GET /api/v1/raffles
│   │   └── [id]/
│   │       ├── route.ts        # GET/PUT/DELETE /api/v1/raffles/:id
│   │       └── purchase/
│   │           └── route.ts    # POST /api/v1/raffles/:id/purchase
│   ├── auth/
│   │   ├── register/route.ts
│   │   ├── login/route.ts
│   │   └── verify/route.ts
│   └── payments/
│       ├── create-order/route.ts
│       └── verify/route.ts
│
lib/
├── middleware.ts               # Auth, rate limiting
├── validators.ts               # Zod schemas
├── indian-utils.ts            # Indian-specific utilities
├── logger.ts                  # Logging
├── db.ts                      # Database connection
└── services/                  # Business logic
    ├── raffle.service.ts
    ├── payment.service.ts
    ├── notification.service.ts
    └── sms.service.ts
```

---

## Key Improvements Made

### 1. **Middleware Layer** (`lib/middleware.ts`)
- ✅ Rate limiting (prevent abuse)
- ✅ Authentication checks
- ✅ Indian phone validation
- ✅ Input sanitization

### 2. **Validation Layer** (`lib/validators.ts`)
- ✅ Zod schemas for all inputs
- ✅ Type-safe validation
- ✅ Indian-specific rules (phone, PAN, Aadhaar)

### 3. **Indian Utilities** (`lib/indian-utils.ts`)
- ✅ Currency formatting (₹)
- ✅ Date formatting (DD/MM/YYYY)
- ✅ GST calculation (18%)
- ✅ State validation
- ✅ Legal compliance helpers

### 4. **Logging** (`lib/logger.ts`)
- ✅ Structured logging
- ✅ Error tracking
- ✅ Production-ready

---

## API Route Best Practices

### ✅ Good Example (New)
```typescript
export async function POST(request: NextRequest) {
  // 1. Rate limiting
  const rateLimitError = await rateLimit(request)
  if (rateLimitError) return rateLimitError

  // 2. Authentication
  const session = await requireAuth(request)
  if (session instanceof NextResponse) return session

  // 3. Validation
  const body = await request.json()
  const validation = schema.safeParse(body)
  if (!validation.success) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  // 4. Business logic
  await connectDB()
  const result = await doSomething(validation.data)

  // 5. Logging
  Logger.info("Action completed", { userId: session.id })

  return NextResponse.json({ result })
}
```

### ❌ Bad Example (Old)
```typescript
export async function POST(request: Request) {
  try {
    const body = await request.json()
    // No validation, no rate limiting, no proper error handling
    const result = await doSomething(body)
    return NextResponse.json({ result })
  } catch (error) {
    console.log(error) // Poor logging
    return NextResponse.json({ error: "Error" }, { status: 500 })
  }
}
```

---

## Database Optimization

### Add Indexes
```typescript
// models/raffle.ts
RaffleSchema.index({ status: 1, drawDate: 1 })
RaffleSchema.index({ featured: 1, status: 1 })

// models/ticket.ts
TicketSchema.index({ userId: 1, raffleId: 1 })
TicketSchema.index({ raffleId: 1, isWinner: 1 })
```

### Connection Pooling
```typescript
// lib/db.ts - Already good, but add:
mongoose.set('maxPoolSize', 10)
mongoose.set('minPoolSize', 2)
```

---

## Security Checklist

- [x] Rate limiting implemented
- [x] Input validation with Zod
- [x] Authentication middleware
- [ ] CSRF protection (add next)
- [ ] Helmet.js for headers
- [ ] SQL injection prevention (using Mongoose ✅)
- [ ] XSS prevention (sanitize inputs)
- [ ] Environment variable validation
- [ ] API versioning

---

## Indian Market Specific

### Payment Integration
```typescript
// Support multiple payment methods
- UPI (PhonePe, Google Pay, Paytm)
- Net Banking
- Cards
- Wallets
```

### Compliance
```typescript
// Add to user model
- KYC verification (PAN/Aadhaar)
- State eligibility check
- Age verification (18+)
- GST invoice generation
```

### Notifications
```typescript
// Priority order for India
1. WhatsApp (highest open rate)
2. SMS (reliable)
3. Email (lowest priority)
4. Push notifications
```

---

## When to Scale

### Current Setup Handles:
- ✅ 0-10k users
- ✅ 100-500 concurrent requests
- ✅ MVP to early growth

### Migrate to Separate Backend When:
- 50k+ active users
- Need mobile apps
- Multiple services (chat, live streaming)
- International expansion

---

## Deployment Options

### Option 1: Vercel (Recommended)
- Easy deployment
- Auto-scaling
- Good for India
- Free tier available

### Option 2: AWS (Scalable)
- EC2 + RDS
- More control
- Better for compliance
- Higher cost

### Option 3: DigitalOcean (Budget)
- Simple setup
- Fixed pricing
- Good for startups
- Indian data centers

---

## Next Steps

1. ✅ Use new middleware in all routes
2. ✅ Add Zod validation everywhere
3. ✅ Implement proper logging
4. ⏳ Add Redis for rate limiting (production)
5. ⏳ Set up monitoring (Sentry)
6. ⏳ Add automated tests
7. ⏳ Create API documentation

---

## Cost Estimate (Monthly)

### MVP (0-1k users)
- Vercel: Free - $20
- MongoDB Atlas: Free - $9
- Total: **₹0 - ₹2,500**

### Growth (1k-10k users)
- Vercel Pro: $20
- MongoDB: $25
- Redis: $10
- Total: **₹4,500 - ₹6,000**

### Scale (10k+ users)
- AWS/Custom: $200+
- Database: $100+
- Redis: $30+
- Total: **₹25,000+**

---

## Conclusion

**Keep Next.js API Routes** for now. Focus on:
1. Adding proper validation
2. Implementing rate limiting
3. Indian-specific features
4. Legal compliance
5. Payment optimization

Scale to separate backend only when you hit 50k+ users.
