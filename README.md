# WinSphere - Transparent Raffle Platform

[![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)](https://github.com/yourusername/winsphere)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

> A transparent, skill-based raffle platform designed for the Indian market.

## 🚀 Features

- **Quiz-based Free Entry**: Skill-based qualification system
- **Multiple Payment Methods**: UPI, cards, wallets via Razorpay
- **Transparent Draws**: Cryptographically secure winner selection
- **Premium Subscriptions**: Enhanced features for paying users
- **Admin Dashboard**: Complete raffle and user management
- **Indian Compliance**: GST calculation, legal compliance

## 🏗️ Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Payments**: Razorpay
- **Authentication**: JWT

## 📦 Project Structure

```
winsphere/
├── frontend/          # Next.js application
│   ├── app/          # App router pages
│   ├── components/   # Reusable components
│   ├── lib/          # Utilities and configurations
│   └── models/       # Database models
└── backend/          # Express.js API (optional)
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB
- Git

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/winsphere.git
cd winsphere

# Install frontend dependencies
cd frontend
npm install

# Setup environment
cp .env.example .env.local
# Edit .env.local with your configurations

# Start development server
npm run dev
```

## 🔧 Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
MONGODB_URI=mongodb://localhost:27017/winsphere
JWT_SECRET=your-secret-key
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_KEY_SECRET=your-razorpay-secret
```

## 📝 Version History

See [CHANGELOG.md](CHANGELOG.md) for detailed version history.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file.