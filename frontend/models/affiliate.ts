import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IAffiliate extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  totalReferrals: number
  totalEarnings: number
  pendingEarnings: number
  paidEarnings: number
  commissionRate: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const AffiliateSchema = new Schema<IAffiliate>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    totalReferrals: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    pendingEarnings: { type: Number, default: 0 },
    paidEarnings: { type: Number, default: 0 },
    commissionRate: { type: Number, default: 0.1 }, // 10% commission
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
)

AffiliateSchema.index({ userId: 1 })

export const Affiliate: Model<IAffiliate> = 
  mongoose.models.Affiliate || mongoose.model<IAffiliate>("Affiliate", AffiliateSchema)
