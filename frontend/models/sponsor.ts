import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface ISponsor extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  email: string
  companyName: string
  logo?: string
  website?: string
  description?: string
  status: "pending" | "active" | "inactive"
  tier: "bronze" | "silver" | "gold" | "platinum"
  totalSponsored: number
  createdAt: Date
  updatedAt: Date
}

const SponsorSchema = new Schema<ISponsor>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    companyName: { type: String, required: true },
    logo: { type: String },
    website: { type: String },
    description: { type: String },
    status: { type: String, enum: ["pending", "active", "inactive"], default: "pending" },
    tier: { type: String, enum: ["bronze", "silver", "gold", "platinum"], default: "bronze" },
    totalSponsored: { type: Number, default: 0 },
  },
  { timestamps: true },
)

export const Sponsor: Model<ISponsor> = mongoose.models.Sponsor || mongoose.model<ISponsor>("Sponsor", SponsorSchema)
