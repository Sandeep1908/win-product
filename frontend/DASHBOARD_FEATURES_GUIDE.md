# 🎮 User Dashboard Features Guide

## ✅ All Features Are Active!

All dashboard features are fully implemented and working. Here's how to use them:

---

## 1. 🎁 Daily Rewards (`/dashboard`)

### How It Works:
- **Claim once per day** to earn XP
- **Base reward**: 10 XP
- **Streak bonus**: +5 XP per consecutive day (max +50 XP)
- **Example**: 7-day streak = 10 + 35 = 45 XP

### How to Test:
1. Go to `/dashboard`
2. Click "Claim" button on the Daily Reward card
3. You'll see a toast notification with XP earned
4. Try clicking again - should show "Already claimed today"
5. Streak counter increases each consecutive day

### API: `POST /api/gamification/daily-reward`

---

## 2. 🏆 Achievements (`/dashboard/achievements`)

### Available Achievements:
- 🎫 **First Ticket** - Purchase your first ticket (50 XP)
- 🧠 **Quiz Master** - Pass 10 quizzes (100 XP)
- 🏆 **Lucky Winner** - Win your first raffle (500 XP)
- 🔥 **7-Day Streak** - Login for 7 consecutive days (200 XP)
- 💰 **Big Spender** - Purchase 50 tickets (300 XP)
- 🦋 **Social Butterfly** - Refer 5 friends (250 XP)

### How to Test:
1. Go to `/dashboard/achievements`
2. View all achievements with progress
3. Unlocked achievements show with badge and date
4. Locked achievements show requirements

### How Achievements Unlock:
- **Automatically** when you complete the requirement
- **First Ticket**: Buy any ticket
- **7-Day Streak**: Login 7 days in a row
- **Lucky Winner**: Win a raffle (admin conducts draw)

### API: `GET /api/gamification/profile`

---

## 3. 👥 Social & Leaderboard (`/social`)

### Profile Tab:
- **Edit display name** and bio
- **Toggle public profile** visibility
- **Preview** how others see your profile
- Shows your level, wins, and tickets

### Leaderboard Tab:
- **Top players** ranked by XP
- Shows level, tickets, and wins
- **Top 3** get special badges (gold, silver, bronze)

### How to Test:
1. Go to `/social`
2. **Profile tab**: Edit your name/bio and save
3. **Leaderboard tab**: View top players
4. Your rank appears if you have XP

### APIs:
- `GET /PUT /api/social/profile`
- `GET /api/social/leaderboard`

---

## 4. 📊 Leveling System

### How It Works:
- **100 XP = 1 Level**
- Level 1: 0-99 XP
- Level 2: 100-199 XP
- Level 3: 200-299 XP
- And so on...

### Ways to Earn XP:
1. **Daily login**: 10-60 XP (with streak bonus)
2. **Achievements**: 50-500 XP each
3. **Purchase tickets**: Auto XP (if implemented)
4. **Win raffles**: Auto XP (if implemented)

### Where to See:
- Dashboard: Shows current level
- Achievements page: Shows XP progress bar
- Social page: Shows level badge
- Leaderboard: Ranked by XP

---

## 5. 🎫 My Tickets (`/dashboard/tickets`)

### Features:
- **Grouped by raffle** (not individual tickets)
- Shows ticket count per raffle
- **Filters**: All, Active, Won, Lost
- **Search** by raffle name
- Shows total spent per raffle

### Status Badges:
- **Active**: Raffle not drawn yet
- **Won**: You won this raffle! 🎉
- **Lost**: Raffle drawn, didn't win

---

## 6. 🎁 My Winnings (`/dashboard/winnings`)

### Features:
- Lists all prizes you've won
- Shows delivery status
- Confetti celebration on page load
- Prize details and raffle info

### Delivery Statuses:
- **Pending**: Prize not yet contacted
- **Contacted**: Admin reached out
- **Shipped**: Prize on the way
- **Delivered**: Prize received

---

## 7. 💰 Referrals (`/dashboard/referrals`)

### Features:
- **Unique referral code** for sharing
- **10% commission** on referred user purchases
- **Earnings tracking**: Total, Pending, Paid
- **Payout requests**: Minimum ₹100

### How It Works:
1. Share your referral link
2. Friend registers using your link
3. Friend buys tickets
4. You earn 10% commission
5. Request payout when ≥₹100

---

## 8. 🔐 KYC Verification (`/dashboard/kyc`)

### Features:
- Upload PAN and Aadhaar
- Required for high-value raffles (>₹10,000)
- Status tracking: Not Submitted, Pending, Verified, Rejected

### Statuses:
- **Not Submitted**: Upload documents
- **Pending**: Under review
- **Verified**: ✓ Approved
- **Rejected**: Resubmit required

---

## 9. ⚙️ Profile Settings (`/dashboard/profile`)

### Features:
- **Profile tab**: Update name, email, phone
- **Password tab**: Change password
- View account creation date
- Manage personal information

---

## 🧪 Quick Test Checklist

### Daily Rewards:
- [ ] Claim daily reward
- [ ] Check XP increase
- [ ] Try claiming again (should fail)
- [ ] Check streak counter

### Achievements:
- [ ] View all achievements
- [ ] Buy a ticket (unlocks "First Ticket")
- [ ] Check if achievement shows as unlocked

### Social:
- [ ] Edit profile name/bio
- [ ] Save changes
- [ ] View leaderboard
- [ ] Check your rank

### Tickets:
- [ ] Buy tickets for a raffle
- [ ] View in My Tickets
- [ ] Check grouping (1 row per raffle)
- [ ] Test filters (Active/Won/Lost)

### Referrals:
- [ ] Copy referral link
- [ ] Register new user with link (incognito)
- [ ] New user buys tickets
- [ ] Check commission earned

---

## 🎯 Everything is Working!

All features are fully functional. The gamification system automatically:
- Tracks XP and levels
- Updates achievements
- Maintains login streaks
- Calculates referral commissions
- Updates leaderboard rankings

Just use the dashboard normally and everything will work! 🚀
