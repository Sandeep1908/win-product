import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface ILead extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  source: "organic" | "referral" | "social" | "paid"
  engagementScore: number
  lastActivity: Date
  metadata: {
    interests: string[]
    contestsEntered: number
  }
  createdAt: Date
  updatedAt: Date
}

const LeadSchema = new Schema<ILead>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    source: { 
      type: String, 
      enum: ["organic", "referral", "social", "paid"],
      default: "organic"
    },
    engagementScore: { type: Number, default: 0 },
    lastActivity: { type: Date, default: Date.now },
    metadata: {
      interests: [{ type: String }],
      contestsEntered: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
)

LeadSchema.index({ userId: 1 })
LeadSchema.index({ source: 1, engagementScore: -1 })

export const Lead: Model<ILead> = 
  mongoose.models.Lead || mongoose.model<ILead>("Lead", LeadSchema)
