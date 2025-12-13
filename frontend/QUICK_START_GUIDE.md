# WinSphere - Quick Start Guide

## 🚀 Your App is Now Fixed and Ready!

All critical bugs have been resolved. Here's how to get started:

---

## ✅ What Was Fixed

1. **Registration Crash** - Created missing Affiliate and Lead models
2. **GST Calculation** - Added 18% GST to all ticket purchases
3. **Email Service** - Works in development, ready for production

---

## 🏃 Quick Start (Development)

### 1. Start MongoDB
```bash
# Make sure MongoDB is running
mongod
```

### 2. Start Development Server
```bash
cd frontend
npm run dev
```

### 3. Test the App
Open http://localhost:3000

---

## 🧪 Test These Flows

### ✅ Registration (Now Working!)
1. Go to `/register`
2. Fill in details
3. Optionally add referral code
4. Submit
5. Check console for verification email

### ✅ Ticket Purchase (GST Now Calculated!)
1. Login
2. Browse raffles
3. Click "Buy Ticket"
4. Select quantity
5. See GST breakdown in payment
6. Complete purchase

### ✅ Quiz Entry (Already Working!)
1. Login
2. Click "Take Quiz" on raffle
3. Answer questions
4. Pass to get free ticket

---

## 📧 Email Configuration (Optional for Dev)

### Development Mode (Current)
- Emails log to console
- No configuration needed
- Perfect for testing

### Production Mode (When Ready)

**Option 1: Resend (Recommended)**
```bash
# Sign up at https://resend.com (Free: 3,000 emails/month)
# Add to .env.local:
RESEND_API_KEY=re_xxxxxxxxxxxx
FROM_EMAIL=WinSphere <noreply@winsphere.com>
```

**Option 2: Gmail SMTP**
```bash
# Add to .env.local:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@winsphere.com
```

---

## 💰 GST Calculation Example

```
Ticket Price: ₹99
Quantity: 2

Base Amount: ₹198.00
GST (18%):    ₹35.64
─────────────────────
Total:        ₹233.64
```

This is automatically calculated and stored in the database.

---

## 🎯 What to Test

### Priority 1: Core Flows
- [ ] Register new user
- [ ] Register with referral code
- [ ] Login
- [ ] Browse raffles
- [ ] Take quiz
- [ ] Buy tickets
- [ ] Check GST in transaction

### Priority 2: Admin Functions
- [ ] Admin login
- [ ] Create raffle
- [ ] Create quiz
- [ ] Draw winner

### Priority 3: Features
- [ ] Daily rewards
- [ ] Leaderboard
- [ ] Achievements
- [ ] Referral code generation

---

## 📁 New Files Created

```
models/
  ├── affiliate.ts      ✨ NEW - Referral tracking
  └── lead.ts          ✨ NEW - User acquisition tracking

lib/
  └── email-verification.ts  ✨ NEW - Email helper
```

---

## 🔧 Modified Files

```
app/api/
  ├── tickets/purchase/route.ts     🔧 Added GST calculation
  └── auth/register/route.ts        🔧 Updated import

lib/
  └── email.ts                      🔧 Smart email system

.env.local                          🔧 Added email config options
```

---

## 🐛 Known Issues (Non-Critical)

These don't block development but should be addressed:

1. **Payment Webhook Missing** - Payments work but no webhook handler
2. **Referral Commission Not Calculated** - Tracking works, earnings don't
3. **No Legal Pages** - Need T&C, Privacy Policy
4. **No KYC System** - Required for prizes >₹10,000

See `FEATURE_AUDIT_REPORT.md` for full details.

---

## 📚 Documentation

- `PRODUCT_ANALYSIS.md` - Complete product overview
- `FEATURE_AUDIT_REPORT.md` - Detailed feature audit
- `CRITICAL_BUGS_FIXED.md` - What was fixed and how
- `BACKEND_ARCHITECTURE.md` - Architecture decisions

---

## 🆘 Troubleshooting

### Registration fails
- Check MongoDB is running
- Check console for errors
- Verify .env.local has MONGODB_URI

### Emails not showing
- Check console logs (development mode)
- Emails are logged, not sent in dev

### GST not calculated
- Clear browser cache
- Restart dev server
- Check transaction in database

### Payment fails
- Verify Razorpay test keys in .env.local
- Check Razorpay dashboard
- Look for errors in console

---

## 🎉 You're Ready!

Your app now has:
- ✅ Working registration (with referral support)
- ✅ Proper GST calculation (18%)
- ✅ Email system (dev mode ready, production configurable)
- ✅ All core features functional

**Next Steps:**
1. Test all flows
2. Configure production email (when ready)
3. Add payment webhook (recommended)
4. Implement remaining features (KYC, legal pages)

---

## 💬 Need Help?

Check the documentation files or review the code comments for detailed explanations.

**Happy Building! 🚀**
