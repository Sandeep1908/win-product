# WinSphere Backend API

Backend API for WinSphere - Indian Raffle Platform built with Express.js, TypeScript, and MongoDB.

## 🚀 Features

- ✅ User Authentication (JWT)
- ✅ Raffle Management (CRUD)
- ✅ Ticket Purchase System
- ✅ Indian Payment Integration (Razorpay ready)
- ✅ GST Calculation (18%)
- ✅ Indian Phone Validation
- ✅ Rate Limiting
- ✅ Security (Helmet, CORS)
- ✅ Input Validation (Zod)

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (running locally on port 27017)
- npm or yarn

## 🛠️ Installation

### 1. Install Dependencies

```bash
cd win-sphere-backend
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=4000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/winsphere
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:3000
```

### 3. Start MongoDB

Make sure MongoDB is running locally:

```bash
# macOS (if installed via Homebrew)
brew services start mongodb-community

# Or start manually
mongod --dbpath /path/to/data/db
```

### 4. Run Development Server

```bash
npm run dev
```

Server will start on: **http://localhost:4000**

## 📚 API Documentation

### Base URL
```
http://localhost:4000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "phone": "9876543210",
  "state": "Maharashtra"
}

Response:
{
  "message": "Registration successful",
  "token": "jwt_token_here",
  "user": { ... }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123"
}

Response:
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": { ... }
}
```

#### Get Profile
```http
GET /api/auth/me
Authorization: Bearer <token>

Response:
{
  "user": { ... }
}
```

### Raffle Endpoints

#### Get All Raffles
```http
GET /api/raffles?status=active&featured=true

Response:
{
  "raffles": [ ... ]
}
```

#### Get Single Raffle
```http
GET /api/raffles/:id

Response:
{
  "raffle": { ... }
}
```

#### Create Raffle (Admin Only)
```http
POST /api/raffles
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "title": "iPhone 15 Pro Max",
  "description": "Win the latest iPhone",
  "prize": "iPhone 15 Pro Max 256GB",
  "prizeImage": "https://example.com/image.jpg",
  "ticketPrice": 99,
  "totalTickets": 1000,
  "drawDate": "2024-12-31T18:00:00Z",
  "featured": true
}
```

### Ticket Endpoints

#### Purchase Tickets
```http
POST /api/tickets/purchase
Authorization: Bearer <token>
Content-Type: application/json

{
  "raffleId": "raffle_id_here",
  "quantity": 5
}

Response:
{
  "message": "Order created successfully",
  "orderId": "order_123",
  "amount": 59100,
  "currency": "INR",
  "breakdown": {
    "baseAmount": 495,
    "gst": 89.1,
    "total": 584.1
  }
}
```

#### Verify Payment
```http
POST /api/tickets/verify-payment
Authorization: Bearer <token>
Content-Type: application/json

{
  "transactionId": "transaction_id",
  "paymentId": "razorpay_payment_id"
}

Response:
{
  "message": "Payment verified and tickets created",
  "tickets": [ ... ]
}
```

#### Get My Tickets
```http
GET /api/tickets/my-tickets
Authorization: Bearer <token>

Response:
{
  "tickets": [ ... ]
}
```

## 🏗️ Project Structure

```
win-sphere-backend/
├── src/
│   ├── config/
│   │   └── database.ts          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.ts    # Auth logic
│   │   ├── raffleController.ts  # Raffle logic
│   │   └── ticketController.ts  # Ticket logic
│   ├── middleware/
│   │   ├── auth.ts              # JWT authentication
│   │   └── validator.ts         # Zod validation
│   ├── models/
│   │   ├── User.ts              # User schema
│   │   ├── Raffle.ts            # Raffle schema
│   │   ├── Ticket.ts            # Ticket schema
│   │   └── Transaction.ts       # Transaction schema
│   ├── routes/
│   │   ├── authRoutes.ts        # Auth routes
│   │   ├── raffleRoutes.ts      # Raffle routes
│   │   └── ticketRoutes.ts      # Ticket routes
│   ├── utils/
│   │   ├── indianUtils.ts       # Indian utilities
│   │   └── jwt.ts               # JWT utilities
│   └── server.ts                # Main server file
├── .env                         # Environment variables
├── .env.example                 # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

## 🔒 Security Features

1. **Helmet.js** - Security headers
2. **CORS** - Cross-origin protection
3. **Rate Limiting** - 100 requests per 15 minutes
4. **JWT Authentication** - Secure token-based auth
5. **Password Hashing** - bcrypt with salt rounds
6. **Input Validation** - Zod schemas
7. **Indian Phone Validation** - Regex pattern

## 🇮🇳 Indian Market Features

1. **GST Calculation** - Automatic 18% GST
2. **Indian Phone Validation** - 10-digit starting with 6-9
3. **INR Currency** - Rupee formatting
4. **Razorpay Integration** - Ready for Indian payments
5. **State-based Eligibility** - Legal compliance

## 🧪 Testing

### Test with cURL

```bash
# Register
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"Test@123","phone":"9876543210"}'

# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test@123"}'

# Get Raffles
curl http://localhost:4000/api/raffles
```

## 📦 Database Models

### User
- name, email, password, phone
- role (user/admin)
- verified, isPremium
- state (for legal compliance)

### Raffle
- title, description, prize, prizeImage
- ticketPrice, totalTickets, soldTickets
- drawDate, status, featured
- winnerId, winningTicketNumber

### Ticket
- userId, raffleId, ticketNumber
- isWinner, purchasedAt

### Transaction
- userId, raffleId, amount, gstAmount
- ticketCount, status
- razorpayOrderId, razorpayPaymentId

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables (Production)

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/winsphere
JWT_SECRET=strong-random-secret
RAZORPAY_KEY_ID=rzp_live_xxx
RAZORPAY_KEY_SECRET=xxx
FRONTEND_URL=https://yourdomain.com
```

## 📝 Notes

- Default admin credentials in `.env`
- MongoDB must be running before starting server
- JWT tokens expire in 7 days
- Rate limit: 100 requests per 15 minutes per IP
- GST rate: 18% (configurable)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License
