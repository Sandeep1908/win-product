import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface ILead extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  source: "quiz" | "newsletter" | "contest_entry" | "referral" | "organic"
  metadata?: {
    quizScore?: number
    interests?: string[]
    contestsEntered?: number
  }
  convertedToUser: boolean
  engagementScore: number
  lastActivity: Date
  createdAt: Date
  updatedAt: Date
}

const LeadSchema = new Schema<ILead>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    source: { type: String, enum: ["quiz", "newsletter", "contest_entry", "referral", "organic"], required: true },
    metadata: {
      quizScore: Number,
      interests: [String],
      contestsEntered: Number,
    },
    convertedToUser: { type: Boolean, default: true },
    engagementScore: { type: Number, default: 0 },
    lastActivity: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

export const Lead: Model<ILead> = mongoose.models.Lead || mongoose.model<ILead>("Lead", LeadSchema)
