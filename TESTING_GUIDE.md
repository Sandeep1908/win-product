# 🧪 WinSphere Testing Guide

## 🚀 Quick Start Testing

### 1. **Setup & Seed Data**
```bash
# Start the app
cd frontend
npm run dev

# Visit: http://localhost:3000
# Click "Add Sample Data" button on raffles page
# OR manually seed: curl -X POST http://localhost:3000/api/admin/raffles/seed
```

### 2. **Test User Features**

#### **Browse Raffles with Filters**
- Go to `/raffles`
- Use search, status, price filters
- See real-time data from database

#### **Quiz System**
- Click "Enter Now" on any raffle
- Take the skill quiz (answers: New Delhi, Mars, 40)
- Get free entry on passing

#### **Social Sharing**
- Open any raffle detail page
- Click "Share" button
- Test Twitter, Facebook, WhatsApp sharing

#### **User Dashboard**
- Register/Login at `/register` or `/login`
- Visit `/dashboard` to see:
  - Ticket statistics
  - Recent entries
  - Win history

### 3. **Test Admin Features**

#### **Admin Login**
- Go to `/admin/login`
- Use any credentials (auth disabled for testing)

#### **Winner Selection**
- Go to `/admin/raffles`
- Click "Draw Winner" on active raffles
- See cryptographically secure winner selection

#### **Raffle Management**
- View all raffles with stats
- See ticket progress bars
- Revenue tracking

### 4. **Test Payment Features**

#### **Razorpay Integration**
- Try premium subscription at `/premium`
- Use test card: 4111 1111 1111 1111
- See GST calculations (18%)

#### **UPI Payment** (UI Ready)
- UPI component created
- QR code generation
- Direct UPI app integration

## 🔍 **API Endpoints to Test**

### **Core APIs**
```bash
# Get raffles with filters
GET /api/raffles?status=active&featured=true

# Get quiz questions
GET /api/quiz/[raffleId]

# Submit quiz answers
POST /api/quiz/[raffleId]/submit
```

### **Admin APIs**
```bash
# Seed sample data
POST /api/admin/raffles/seed

# Draw winner
POST /api/admin/raffles/[id]/draw-winner

# Get dashboard stats
GET /api/dashboard/stats
```

### **Payment APIs**
```bash
# Create Razorpay order
POST /api/payments/create-order

# UPI payment
POST /api/payments/upi

# Verify payment
POST /api/tickets/verify-payment
```

### **Real-time Features**
```bash
# Server-sent events for live updates
GET /api/live/raffle-updates
```

## 🎯 **Feature Testing Checklist**

### ✅ **Working Features**
- [x] Dynamic raffle loading
- [x] Search and filters
- [x] Quiz system with real questions
- [x] Social sharing (Twitter, Facebook, WhatsApp)
- [x] Admin winner selection
- [x] Payment integration (Razorpay)
- [x] User dashboard with stats
- [x] Real-time updates (SSE)

### 🔧 **Features to Test**
- [ ] UPI payment flow
- [ ] GST invoice generation
- [ ] Email notifications (disabled)
- [ ] Mobile responsiveness
- [ ] Performance with large datasets

## 🐛 **Common Issues & Solutions**

### **No Raffles Showing**
- Click "Add Sample Data" button
- Or run: `curl -X POST http://localhost:3000/api/admin/raffles/seed`

### **Quiz Not Working**
- Check MongoDB connection
- Ensure quiz data exists for raffle

### **Payment Errors**
- Verify Razorpay credentials in .env.local
- Use test mode credentials only

### **Admin Features Not Visible**
- Go to `/admin/login` first
- Admin auth is simplified for testing

## 📱 **Mobile Testing**
- Test on mobile devices
- Check responsive design
- Verify touch interactions
- Test UPI deep links

## 🚀 **Performance Testing**
- Create multiple raffles
- Test with many tickets
- Check real-time updates
- Monitor database queries

## 🔐 **Security Testing**
- Test input validation
- Check authentication flows
- Verify payment security
- Test rate limiting

## 📊 **Analytics Testing**
- Check dashboard stats
- Verify ticket counting
- Test revenue calculations
- Monitor user engagement

---

## 🎉 **Success Indicators**

You'll know everything is working when:
1. ✅ Raffles load dynamically from database
2. ✅ Filters work and update results
3. ✅ Quiz system awards free tickets
4. ✅ Social sharing opens correct apps
5. ✅ Admin can draw winners
6. ✅ Payments process successfully
7. ✅ Dashboard shows real user data
8. ✅ Real-time updates work

**Happy Testing! 🎯**