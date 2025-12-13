# 🎯 Admin Winner Selection System

## Overview
Complete system for conducting raffle draws and selecting winners fairly.

## Features Implemented

### 1. **Provably Fair Winner Selection**
- Uses Node.js `crypto.randomBytes()` for cryptographically secure randomness
- Algorithm: Generate 32 random bytes → Convert to number → Modulo by ticket count
- Cannot be manipulated or predicted

### 2. **Conduct Draw API**
**Endpoint:** `POST /api/admin/raffles/[id]/conduct-draw`

**Process:**
1. Verify admin authentication
2. Check raffle status (must be active)
3. Fetch all active tickets
4. Select random winner using crypto
5. Update winning ticket status to "won"
6. Update all other tickets to "lost"
7. Update raffle status to "completed"
8. Create winner notification
9. Create notifications for all participants
10. Return winner details

**Response:**
```json
{
  "success": true,
  "winner": {
    "name": "John Doe",
    "email": "john@example.com",
    "ticketNumber": "TKT-123456",
    "userId": "..."
  },
  "totalParticipants": 150,
  "raffleName": "iPhone 15 Pro Raffle"
}
```

### 3. **Admin UI Components**

#### Draw Winner Button
- Located on admin raffles page
- Shows "Conduct Draw" button for active raffles
- Confirmation dialog before conducting draw
- Shows winner details in modal with confetti animation
- Auto-refreshes page after 3 seconds

#### Raffle Details Page
**URL:** `/admin/raffles/[id]`

**Shows:**
- Raffle status and basic info
- Tickets sold / Total tickets
- Unique participants count
- Total revenue
- Winner details (if completed)
- Full list of all tickets with:
  - Ticket number
  - User name and email
  - Entry method (quiz/alternative/premium)
  - Status (active/won/lost)
  - Purchase date

### 4. **Notifications**
- Winner receives: "🎉 Congratulations! You Won!"
- All participants receive: "Draw Completed" notification
- Notifications appear in notification bell
- Winner announcement shows on dashboard (if within 5 minutes)

## How to Use

### For Admins:

1. **Go to Admin Raffles Page**
   - Navigate to `/admin/raffles`
   - See all raffles with status

2. **View Raffle Details**
   - Click "View Details" on any raffle
   - See all participants and tickets
   - Check revenue and stats

3. **Conduct Draw**
   - Click "Conduct Draw" button on active raffle
   - Confirm the action
   - System selects winner randomly
   - Winner details displayed in modal
   - All users notified automatically

4. **After Draw**
   - Raffle status changes to "completed"
   - Winner marked in database
   - Winner can see prize in "My Winnings"
   - Admin can contact winner using displayed email

## Database Changes

### Raffle Model
- `winnerId`: Reference to User who won
- `winningTicketNumber`: The winning ticket number
- `status`: Updated to "completed" after draw

### Ticket Model
- `status`: Updated to "won" for winner, "lost" for others
- `isWinner`: Boolean flag for quick filtering

### Notification Model
- Type "winner" for winner notification
- Type "draw" for participant notifications

## Security Features

1. **Admin-Only Access**: Only admins can conduct draws
2. **One-Time Draw**: Cannot conduct draw twice on same raffle
3. **Validation**: Checks for sold tickets before drawing
4. **Audit Trail**: All actions logged in database
5. **Cryptographic Randomness**: Uses crypto module for fairness

## Testing

### Test the System:

1. **Create a test raffle** (as admin)
2. **Buy some tickets** (as regular users)
3. **Go to admin raffles page**
4. **Click "Conduct Draw"**
5. **Verify winner notification appears**
6. **Check winner's dashboard** - should see prize in "My Winnings"

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/admin/raffles/[id]/conduct-draw` | POST | Conduct draw and select winner |
| `/api/admin/raffles/[id]` | GET | Get raffle details with winner |
| `/api/admin/raffles/[id]/tickets` | GET | Get all tickets for raffle |

## Files Created/Modified

### New Files:
- `app/api/admin/raffles/[id]/conduct-draw/route.ts`
- `app/api/admin/raffles/[id]/tickets/route.ts`
- `components/admin/draw-winner-button.tsx`
- `app/admin/(dashboard)/raffles/[id]/page.tsx`

### Modified Files:
- `app/api/admin/raffles/[id]/route.ts` (added winner population)

## Next Steps

Consider adding:
1. **Email notifications** to winner
2. **Prize delivery tracking** system
3. **Draw history** and audit logs
4. **Scheduled draws** (automatic at draw date)
5. **Multiple winners** support
6. **Runner-up selection** if winner doesn't claim
