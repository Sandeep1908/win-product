import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IAffiliate extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  referralCode: string
  totalReferrals: number
  totalEarnings: number
  pendingEarnings: number
  commissionRate: number
  status: "active" | "inactive" | "suspended"
  payoutDetails?: {
    accountType: "bank" | "upi"
    accountNumber?: string
    ifscCode?: string
    upiId?: string
  }
  createdAt: Date
  updatedAt: Date
}

const AffiliateSchema = new Schema<IAffiliate>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    referralCode: { type: String, required: true, unique: true },
    totalReferrals: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    pendingEarnings: { type: Number, default: 0 },
    commissionRate: { type: Number, default: 10 },
    status: { type: String, enum: ["active", "inactive", "suspended"], default: "active" },
    payoutDetails: {
      accountType: { type: String, enum: ["bank", "upi"] },
      accountNumber: String,
      ifscCode: String,
      upiId: String,
    },
  },
  { timestamps: true },
)

export const Affiliate: Model<IAffiliate> =
  mongoose.models.Affiliate || mongoose.model<IAffiliate>("Affiliate", AffiliateSchema)
