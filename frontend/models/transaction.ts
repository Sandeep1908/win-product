import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface ITransaction extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  raffleId?: mongoose.Types.ObjectId
  amount: number
  gstAmount?: number
  type: "ticket_purchase" | "premium_membership" | "affiliate_payout"
  ticketCount?: number
  membershipTier?: "basic" | "pro" | "elite"
  membershipDuration?: number
  status: "pending" | "completed" | "failed" | "refunded"
  razorpayOrderId?: string
  razorpayPaymentId?: string
  razorpaySignature?: string
  createdAt: Date
  updatedAt: Date
}

const TransactionSchema = new Schema<ITransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    raffleId: { type: Schema.Types.ObjectId, ref: "Raffle" },
    amount: { type: Number, required: true, min: 0 },
    gstAmount: { type: Number, min: 0 },
    type: {
      type: String,
      enum: ["ticket_purchase", "premium_membership", "affiliate_payout"],
      default: "ticket_purchase",
    },
    ticketCount: { type: Number, min: 1 },
    membershipTier: { type: String, enum: ["basic", "pro", "elite"] },
    membershipDuration: { type: Number },
    status: { type: String, enum: ["pending", "completed", "failed", "refunded"], default: "pending" },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
  },
  { timestamps: true },
)

TransactionSchema.index({ userId: 1, createdAt: -1 })
TransactionSchema.index({ raffleId: 1, status: 1 })

export const Transaction: Model<ITransaction> =
  mongoose.models.Transaction || mongoose.model<ITransaction>("Transaction", TransactionSchema)
