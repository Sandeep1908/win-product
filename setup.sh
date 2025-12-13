#!/bin/bash

echo "🎯 Setting up WinSphere - Enhanced Raffle Platform"
echo "=================================================="

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "❌ MongoDB is not running. Please start MongoDB first."
    echo "Run: brew services start mongodb-community@7.0"
    exit 1
fi

echo "✅ MongoDB is running"

# Navigate to frontend directory
cd frontend

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Seed sample data
echo "🌱 Seeding sample data..."
curl -X POST http://localhost:3000/api/admin/raffles/seed 2>/dev/null || echo "⚠️  Seed API not available yet"

echo ""
echo "🚀 WinSphere Setup Complete!"
echo ""
echo "New Features Added:"
echo "✅ Winner Selection System"
echo "✅ Complete Payment Verification"
echo "✅ Search & Filter System"
echo "✅ Enhanced User Dashboard"
echo "✅ UPI Payment Integration"
echo "✅ GST Compliance System"
echo "✅ Real-time Updates (SSE)"
echo "✅ Social Sharing"
echo ""
echo "🎯 Quick Start:"
echo "1. npm run dev"
echo "2. Visit http://localhost:3000"
echo "3. Register/Login to test features"
echo "4. Use seed API: curl -X POST http://localhost:3000/api/admin/raffles/seed"
echo ""
echo "📊 Admin Features:"
echo "- Winner Selection: /api/admin/raffles/[id]/draw-winner"
echo "- Real-time Updates: /api/live/raffle-updates"
echo "- Dashboard Stats: /api/dashboard/stats"
echo ""
echo "💳 Payment Options:"
echo "- Razorpay (Cards, Net Banking, Wallets)"
echo "- UPI Integration (/api/payments/upi)"
echo "- GST Compliant Invoicing"
echo ""
echo "🇮🇳 Indian Market Ready:"
echo "- GST Calculations (18%)"
echo "- State Validation"
echo "- PAN/GSTIN Validation"
echo "- UPI QR Codes"
echo ""