# Premium Subscription Testing Guide

## Razorpay Test Mode Setup

### Test Credentials
- **Key ID**: Already in your `.env` as `RAZORPAY_KEY_ID`
- **Key Secret**: Already in your `.env` as `RAZORPAY_KEY_SECRET`

### Test Card Details
Use these test cards in Razorpay checkout:

#### Successful Payment
- **Card Number**: `4111 1111 1111 1111`
- **CVV**: Any 3 digits (e.g., `123`)
- **Expiry**: Any future date (e.g., `12/25`)
- **Name**: Any name

#### Failed Payment
- **Card Number**: `4000 0000 0000 0002`
- **CVV**: Any 3 digits
- **Expiry**: Any future date

#### Other Test Cards
- **Mastercard**: `5555 5555 5555 4444`
- **Amex**: `3782 822463 10005`

### Test UPI
- **UPI ID**: `success@razorpay`
- **Status**: Will show success immediately

## Testing Flow

### 1. Navigate to Premium Page
```
http://localhost:3000/premium
```

### 2. Select a Plan
- Basic: ₹299/month
- Pro: ₹799/month (Most Popular)
- Elite: ₹1999/month

### 3. Click "Subscribe Now"
- If not logged in → Redirects to login
- If logged in → Razorpay modal opens

### 4. Complete Payment
- Select payment method (Card/UPI/NetBanking)
- Enter test credentials
- Click Pay

### 5. Verify Success
- Success toast appears
- Redirects to dashboard
- Premium badge shows in header
- Premium indicator in sidebar

## What Gets Updated

### User Document
```javascript
{
  isPremium: true,
  premiumTier: "basic" | "pro" | "elite",
  premiumExpiresAt: Date (30 days from now)
}
```

### Transaction Record
```javascript
{
  userId: ObjectId,
  type: "premium_subscription",
  amount: 299 | 799 | 1999,
  status: "completed",
  razorpayOrderId: "order_xxx",
  razorpayPaymentId: "pay_xxx",
  metadata: {
    planId: "basic" | "pro" | "elite",
    expiresAt: Date
  }
}
```

## Premium Benefits

### Basic Plan (₹299/month)
- 5 free tickets per month
- Early access to new raffles
- Priority customer support
- Exclusive member badge
- 10% discount on ticket purchases

### Pro Plan (₹799/month)
- 15 free tickets per month
- Early access to new raffles
- Priority customer support
- Exclusive member badge
- 20% discount on ticket purchases
- Double XP on quizzes
- Access to premium-only raffles

### Elite Plan (₹1999/month)
- 50 free tickets per month
- Early access to new raffles
- Priority customer support
- Exclusive member badge
- 30% discount on ticket purchases
- Triple XP on quizzes
- Access to premium-only raffles
- Guaranteed entry in monthly mega draw
- Personal account manager

## Troubleshooting

### Razorpay Modal Not Opening
1. Check browser console for errors
2. Verify Razorpay script is loaded (check Network tab)
3. Ensure `NEXT_PUBLIC_RAZORPAY_KEY_ID` is set in `.env`

### Payment Verification Failed
1. Check Razorpay webhook signature
2. Verify `RAZORPAY_KEY_SECRET` is correct
3. Check server logs for errors

### Premium Status Not Showing
1. Log out and log back in
2. Check MongoDB user document
3. Verify session includes `isPremium` field

## API Endpoints

### Subscribe
```
POST /api/premium/subscribe
Body: { planId: string, amount: number }
Response: { orderId: string }
```

### Verify Payment
```
POST /api/premium/verify
Body: {
  orderId: string,
  paymentId: string,
  signature: string,
  planId: string
}
Response: { success: boolean }
```

## Database Queries

### Check Premium Status
```javascript
db.users.findOne({ email: "user@example.com" }, {
  isPremium: 1,
  premiumTier: 1,
  premiumExpiresAt: 1
})
```

### View Premium Transactions
```javascript
db.transactions.find({
  type: "premium_subscription",
  status: "completed"
}).sort({ createdAt: -1 })
```
