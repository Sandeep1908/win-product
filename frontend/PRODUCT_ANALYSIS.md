# WinSphere - Complete Product Analysis

## 📋 Executive Summary

**WinSphere** is an online raffle/lottery platform built for the Indian market, allowing users to purchase tickets for a chance to win premium prizes (gadgets, electronics, experiences). The platform combines traditional raffle mechanics with modern gamification, quiz-based entry, and social features.

**Tech Stack:**
- Frontend & Backend: Next.js 16 (React 19)
- Database: MongoDB with Mongoose
- Payments: Razorpay (UPI, Cards, Net Banking)
- Authentication: JWT with HTTP-only cookies
- UI: Tailwind CSS + Radix UI components
- Email: Resend

---

## 🎯 Core Business Model

### Revenue Streams
1. **Ticket Sales** - Primary revenue (₹99+ per ticket)
2. **Premium Memberships** - Subscription tiers (Basic/Pro/Elite)
3. **Affiliate Commissions** - Referral program earnings

### User Journey
```
Register → Verify Email → Browse Raffles → Take Quiz/Pay → Get Ticket → Wait for Draw → Win Prize
```

---

## 🏗️ System Architecture

### Application Structure
```
Next.js App Router (Full-stack)
├── Frontend (React Components)
├── Backend (API Routes)
├── Database (MongoDB)
└── External Services (Razorpay, Email)
```

### Key Design Decisions
- **Monolithic Architecture**: Single Next.js app handles both frontend and backend
- **Server-Side Rendering**: Pages rendered on server for SEO and performance
- **API Routes**: RESTful endpoints within Next.js
- **Session Management**: Cookie-based authentication

---

## 🎮 Core Features Breakdown

### 1. **Raffle System**
**How it works:**
- Admin creates raffles with prize details, ticket price, total tickets, and draw date
- Raffles have statuses: `draft`, `active`, `completed`, `cancelled`
- Users can browse active raffles and filter by featured/status
- Each raffle can be marked as "featured" for homepage display

**Database Model (Raffle):**
```typescript
{
  title: string
  description: string
  prize: string
  prizeImage: string
  ticketPrice: number (₹99 default)
  totalTickets: number
  soldTickets: number
  drawDate: Date
  winnerId?: ObjectId
  winningTicketNumber?: string
  status: "draft" | "active" | "completed" | "cancelled"
  featured: boolean
  requiresQuiz: boolean
  affiliateCommissionEnabled: boolean
}
```

**Key Files:**
- Model: `/models/raffle.ts`
- API: `/app/api/raffles/route.ts`
- Component: `/components/raffles/raffle-card.tsx`

---

### 2. **Ticket Purchase System**
**How it works:**
- User selects raffle and quantity (1-10 tickets)
- System checks availability and creates Razorpay order
- User completes payment via Razorpay (UPI/Cards/Net Banking)
- On successful payment, tickets are generated with unique numbers
- Transaction is recorded with GST calculation

**Ticket Number Format:**
```
[RAFFLE_ID]-[TIMESTAMP]-[RANDOM]-[INDEX]
Example: A1B2-K7M9P3-4F2A-001
```

**Database Model (Ticket):**
```typescript
{
  userId: ObjectId
  raffleId: ObjectId
  ticketNumber: string (unique)
  quizAttemptId?: ObjectId
  entryMethod: "quiz" | "alternative" | "premium"
  purchasedAt: Date
  status: "active" | "won" | "lost"
  isWinner: boolean
  referredBy?: ObjectId
  prizeStatus?: "pending" | "contacted" | "shipped" | "delivered"
}
```

**Payment Flow:**
```
1. User clicks "Buy Ticket"
2. POST /api/tickets/purchase → Creates Razorpay order
3. Frontend opens Razorpay checkout
4. User completes payment
5. Razorpay webhook/callback verifies payment
6. Tickets generated and assigned to user
7. Raffle soldTickets count updated
```

**Key Files:**
- Model: `/models/ticket.ts`
- API: `/app/api/tickets/purchase/route.ts`
- Payment: `/lib/razorpay.ts`
- Component: `/components/raffles/buy-ticket-modal.tsx`

---

### 3. **Quiz System** (Unique Feature)
**How it works:**
- Each raffle can have an associated quiz
- Users must pass quiz to earn ticket entry (alternative to direct purchase)
- Quiz has multiple-choice questions with time limit
- Passing score required (default 70%)
- Limited attempts allowed (default 3)

**Database Model (Quiz):**
```typescript
{
  raffleId?: ObjectId
  title: string
  category: "general" | "sports" | "entertainment" | "science" | etc.
  difficulty: "easy" | "medium" | "hard"
  questions: [
    {
      question: string
      options: string[]
      correctAnswer: number (index)
      explanation?: string
    }
  ]
  passingScore: number (70%)
  timeLimit: number (60 seconds)
  attemptsAllowed: number (3)
  isActive: boolean
  isTemplate: boolean
}
```

**Quiz Flow:**
```
1. User clicks "Take Quiz" on raffle
2. Quiz modal opens with questions
3. Timer starts (60 seconds default)
4. User answers questions
5. Score calculated
6. If passed → Free ticket entry
7. If failed → Can retry (up to 3 attempts) or pay
```

**Key Files:**
- Model: `/models/quiz.ts`
- Model: `/models/quiz-attempt.ts`
- Component: `/components/raffles/quiz-modal.tsx`

---

### 4. **Winner Selection & Live Draw**
**How it works:**
- Admin triggers draw when raffle ends
- System uses cryptographically secure random selection
- Winner selected from all active tickets
- Winner notified via email
- Live draw can be streamed for transparency

**Winner Selection Algorithm:**
```typescript
// Cryptographically secure random selection
const randomBytes = crypto.randomBytes(4)
const randomValue = randomBytes.readUInt32BE(0)
const winnerIndex = randomValue % totalTickets
```

**Live Draw Features:**
- Real-time viewer count
- Draw status (Scheduled, Live, Completed)
- Seed-based winner selection for verifiability
- WebSocket support for live updates

**Key Files:**
- API: `/app/api/admin/raffles/[id]/draw-winner/route.ts`
- Library: `/lib/live-draw.ts`
- Component: `/components/live-draw/live-draw-viewer.tsx`

---

### 5. **Gamification System**
**How it works:**
- Users earn XP for various actions
- XP accumulates to increase user level
- Achievements unlock for milestones
- Daily login streaks tracked
- Leaderboard shows top users

**XP Sources:**
- First ticket purchase: 50 XP
- Quiz completion: 100 XP
- Winning raffle: 500 XP
- 7-day login streak: 200 XP
- 50 tickets purchased: 300 XP
- 5 referrals: 250 XP

**Level Calculation:**
```typescript
level = Math.floor(xp / 100) + 1
// 0-99 XP = Level 1
// 100-199 XP = Level 2
// 200-299 XP = Level 3, etc.
```

**Achievements:**
```typescript
{
  FIRST_TICKET: { xp: 50, badge: '🎫' }
  QUIZ_MASTER: { xp: 100, badge: '🧠' }
  LUCKY_WINNER: { xp: 500, badge: '🏆' }
  STREAK_7: { xp: 200, badge: '🔥' }
  BIG_SPENDER: { xp: 300, badge: '💰' }
  SOCIAL_BUTTERFLY: { xp: 250, badge: '🦋' }
}
```

**Key Files:**
- Library: `/lib/gamification.ts`
- Model: `/models/user-achievement.ts`
- Component: `/components/gamification/achievements-grid.tsx`
- Component: `/components/gamification/level-badge.tsx`

---

### 6. **User Authentication**
**How it works:**
- Email/password registration with bcrypt hashing
- Email verification required
- JWT tokens stored in HTTP-only cookies
- Password reset via email token
- Session persists for 7 days

**Auth Flow:**
```
Register → Email Verification → Login → Session Cookie → Access Protected Routes
```

**Session Storage:**
- Cookie name: `user-session`
- Format: Base64 encoded JSON
- Contains: { id, email, name, role }
- HTTP-only, Secure (production), SameSite: Lax

**Key Files:**
- Library: `/lib/auth.ts`
- Model: `/models/user.ts`
- API: `/app/api/auth/register/route.ts`
- API: `/app/api/auth/login/route.ts`

---

### 7. **Payment Integration (Razorpay)**
**How it works:**
- Razorpay for Indian payment methods
- Supports UPI, Cards, Net Banking, Wallets
- GST calculation (18% on services)
- Payment verification with signature
- Transaction tracking

**Payment Flow:**
```
1. Create Razorpay order (server-side)
2. Open Razorpay checkout (client-side)
3. User completes payment
4. Razorpay returns payment details
5. Verify signature (server-side)
6. Update transaction status
7. Generate tickets
```

**GST Calculation:**
```typescript
// 18% GST on ticket price
baseAmount = ticketPrice * quantity
gstAmount = baseAmount * 0.18
totalAmount = baseAmount + gstAmount
```

**Key Files:**
- Library: `/lib/razorpay.ts`
- API: `/app/api/payments/create-order/route.ts`
- API: `/app/api/payments/verify/route.ts`
- Component: `/components/payments/upi-payment.tsx`

---

### 8. **Referral System**
**How it works:**
- Each user gets unique referral code
- Share code with friends
- Referrer earns commission on referee's purchases
- Affiliate tracking on tickets

**Database Fields (User):**
```typescript
{
  referredBy?: ObjectId
  referralCode?: string (unique)
  referralCount: number
  referralEarnings: number
}
```

**Key Files:**
- API: `/app/api/referral/route.ts`

---

### 9. **Social Features**
**How it works:**
- Share wins on social media
- Leaderboard rankings
- Social share buttons (WhatsApp, Twitter, Facebook)
- Winner announcements

**Key Files:**
- Component: `/components/social/leaderboard.tsx`
- Component: `/components/social/share-buttons.tsx`
- Component: `/components/social/share-win-modal.tsx`

---

### 10. **Admin Dashboard**
**How it works:**
- Separate admin authentication
- Create/edit/delete raffles
- Draw winners manually
- View transactions and users
- Manage quizzes
- Track analytics

**Admin Features:**
- Raffle management (CRUD)
- Winner selection
- User management
- Transaction monitoring
- Live draw scheduling
- Quiz template creation

**Key Files:**
- Layout: `/app/admin/(dashboard)/layout.tsx`
- Component: `/components/admin/draw-winner-button.tsx`
- API: `/app/api/admin/*`

---

## 📊 Database Schema

### Collections Overview
```
users (authentication, profile, referrals)
raffles (raffle details, prizes, status)
tickets (user entries, winners)
transactions (payments, GST)
quizzes (questions, settings)
quiz_attempts (user quiz history)
user_achievements (gamification)
user_levels (XP, levels, streaks)
live_draws (scheduled draws)
audit_logs (admin actions)
```

### Key Relationships
```
User → Tickets (one-to-many)
User → Transactions (one-to-many)
User → QuizAttempts (one-to-many)
Raffle → Tickets (one-to-many)
Raffle → Quiz (one-to-one)
Raffle → Winner (User)
Ticket → QuizAttempt (one-to-one)
```

---

## 🔐 Security Features

### Implemented
✅ Password hashing (bcrypt, 12 rounds)
✅ HTTP-only cookies for sessions
✅ Email verification
✅ Payment signature verification
✅ Cryptographically secure random winner selection
✅ Input validation (basic)

### Missing/Needs Improvement
⚠️ Rate limiting (mentioned in architecture doc but not fully implemented)
⚠️ CSRF protection
⚠️ Input sanitization (XSS prevention)
⚠️ API request validation with Zod schemas
⚠️ Helmet.js for security headers
⚠️ Environment variable validation

---

## 🇮🇳 Indian Market Compliance

### Implemented
✅ Razorpay integration (Indian payment gateway)
✅ GST calculation (18%)
✅ INR currency
✅ Indian company details (GSTIN, PAN)

### Required for Legal Compliance
⚠️ KYC verification (PAN/Aadhaar)
⚠️ Age verification (18+)
⚠️ State eligibility checks (some states ban lotteries)
⚠️ Terms & Conditions
⚠️ Privacy Policy
⚠️ Refund Policy
⚠️ Winner tax deduction (TDS)

---

## 🚀 User Flows

### New User Registration
```
1. Visit homepage
2. Click "Create Free Account"
3. Fill registration form (name, email, password)
4. Submit → Account created
5. Receive verification email
6. Click verification link
7. Account verified → Can purchase tickets
```

### Buying a Ticket (Quiz Method)
```
1. Browse raffles
2. Select raffle
3. Click "Take Quiz"
4. Answer questions within time limit
5. Pass quiz (70%+)
6. Receive free ticket entry
7. View ticket in dashboard
```

### Buying a Ticket (Payment Method)
```
1. Browse raffles
2. Select raffle
3. Click "Buy Ticket"
4. Select quantity (1-10)
5. Click "Proceed to Payment"
6. Razorpay checkout opens
7. Complete payment (UPI/Card/Net Banking)
8. Payment verified
9. Tickets generated
10. View tickets in dashboard
```

### Winning a Prize
```
1. Draw date arrives
2. Admin triggers draw
3. Random winner selected
4. Winner notified via email
5. Winner sees notification in dashboard
6. Admin contacts winner for prize delivery
7. Winner provides shipping address
8. Prize shipped with tracking
9. Winner receives prize
```

---

## 📱 User Interface

### Public Pages
- **Homepage** (`/`) - Hero, featured raffles, features, CTA
- **Raffles** (`/raffles`) - Browse all active raffles with filters
- **About** (`/about`) - How it works, transparency info
- **Winners** (`/winners`) - Past winners showcase
- **Live Draw** (`/live-draw`) - Watch live winner selection
- **Contact** (`/contact`) - Support form

### Auth Pages
- **Login** (`/login`)
- **Register** (`/register`)
- **Verify Email** (`/verify-email`)
- **Forgot Password** (`/forgot-password`)
- **Reset Password** (`/reset-password`)

### User Dashboard
- **Dashboard** (`/dashboard`) - Overview, stats, recent tickets
- **Achievements** (`/achievements`) - Gamification progress
- **Social** (`/social`) - Leaderboard, share features

### Admin Dashboard
- **Admin Login** (`/admin/login`)
- **Admin Dashboard** (`/admin/dashboard`) - Analytics, management

---

## 🎨 Design System

### UI Components (Radix UI + Tailwind)
- Buttons, Cards, Dialogs, Dropdowns
- Forms (Input, Select, Checkbox, Radio)
- Toasts, Alerts, Badges
- Progress bars, Tabs, Sheets
- Theme support (Light/Dark mode)

### Color Scheme
- Primary: Brand color
- Secondary: Accent color
- Muted: Subtle backgrounds
- Destructive: Error states

---

## 🔧 Technical Improvements Needed

### High Priority
1. **Rate Limiting** - Prevent API abuse
2. **Input Validation** - Zod schemas for all API routes
3. **Error Handling** - Consistent error responses
4. **Logging** - Structured logging system
5. **Testing** - Unit and integration tests

### Medium Priority
6. **Caching** - Redis for sessions and rate limiting
7. **Email Queue** - Background job processing
8. **Image Optimization** - CDN for prize images
9. **Database Indexes** - Optimize queries
10. **API Documentation** - OpenAPI/Swagger

### Low Priority
11. **Mobile App** - React Native version
12. **Push Notifications** - Web push for winners
13. **Analytics** - User behavior tracking
14. **A/B Testing** - Optimize conversion
15. **Internationalization** - Multi-language support

---

## 💰 Monetization Strategy

### Current Revenue Model
1. **Ticket Sales** - ₹99 per ticket (adjustable per raffle)
2. **Premium Memberships** - Monthly/yearly subscriptions
3. **Affiliate Commissions** - Referral earnings

### Potential Additional Revenue
- Sponsored raffles (brands provide prizes)
- Featured raffle placements
- Premium quiz bypasses
- Bulk ticket discounts
- Corporate raffle packages

---

## 📈 Scalability Considerations

### Current Capacity
- **Users**: 0-10k (MVP stage)
- **Concurrent Requests**: 100-500
- **Database**: MongoDB Atlas (shared cluster)
- **Hosting**: Vercel (serverless)

### Scaling Path
1. **10k-50k users**: Add Redis, optimize queries
2. **50k-100k users**: Separate backend, load balancing
3. **100k+ users**: Microservices, CDN, multiple regions

---

## 🐛 Known Issues & Limitations

### Technical Debt
1. No comprehensive error handling
2. Missing rate limiting implementation
3. No automated testing
4. Inconsistent API response formats
5. No proper logging system

### Feature Gaps
1. No mobile app
2. No push notifications
3. No real-time chat support
4. No advanced analytics dashboard
5. No automated winner notification system

### Legal/Compliance
1. Missing KYC verification
2. No state-based restrictions
3. Missing legal documents (T&C, Privacy Policy)
4. No TDS calculation for winners

---

## 🎯 Recommended Next Steps

### Phase 1: Stabilization (1-2 weeks)
1. Add rate limiting to all API routes
2. Implement Zod validation
3. Add proper error handling
4. Set up logging system
5. Write basic tests

### Phase 2: Compliance (2-3 weeks)
1. Add KYC verification
2. Implement state restrictions
3. Create legal documents
4. Add TDS calculation
5. Set up audit logging

### Phase 3: Growth (1-2 months)
1. Optimize database queries
2. Add Redis caching
3. Implement email queue
4. Set up monitoring (Sentry)
5. Create admin analytics dashboard

### Phase 4: Scale (2-3 months)
1. Build mobile app
2. Add push notifications
3. Implement advanced gamification
4. Create affiliate dashboard
5. Add live chat support

---

## 📝 Conclusion

**WinSphere** is a well-structured raffle platform with unique features (quiz-based entry, gamification) that differentiate it from competitors. The Next.js monolithic architecture is appropriate for the current MVP stage and can handle initial growth.

**Strengths:**
- Clean code structure
- Modern tech stack
- Unique quiz feature
- Gamification system
- Indian market focus

**Areas for Improvement:**
- Security hardening
- Legal compliance
- Testing coverage
- Performance optimization
- Documentation

**Overall Assessment:** The product has a solid foundation and is ready for MVP launch with some security and compliance improvements. Focus on user acquisition and iterate based on feedback.
