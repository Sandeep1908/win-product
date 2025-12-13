import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IRaffle extends Document {
  _id: mongoose.Types.ObjectId
  title: string
  description: string
  prize: string
  prizeImage: string
  ticketPrice: number
  totalTickets: number
  soldTickets: number
  drawDate: Date
  winnerId?: mongoose.Types.ObjectId
  winningTicketNumber?: string
  status: "draft" | "active" | "completed" | "cancelled"
  featured: boolean
  premiumOnly: boolean
  earlyAccessHours: number
  sponsorId?: mongoose.Types.ObjectId
  requiresQuiz: boolean
  affiliateCommissionEnabled: boolean
  createdAt: Date
  updatedAt: Date
}

const RaffleSchema = new Schema<IRaffle>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    prize: { type: String, required: true },
    prizeImage: { type: String, required: true },
    ticketPrice: { type: Number, required: true, min: 0, default: 99 },
    totalTickets: { type: Number, required: true, min: 1 },
    soldTickets: { type: Number, default: 0 },
    drawDate: { type: Date, required: true },
    winnerId: { type: Schema.Types.ObjectId, ref: "User" },
    winningTicketNumber: { type: String },
    status: { type: String, enum: ["draft", "active", "completed", "cancelled"], default: "draft" },
    featured: { type: Boolean, default: false },
    premiumOnly: { type: Boolean, default: false },
    earlyAccessHours: { type: Number, default: 0 },
    sponsorId: { type: Schema.Types.ObjectId, ref: "Sponsor" },
    requiresQuiz: { type: Boolean, default: true },
    affiliateCommissionEnabled: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export const Raffle: Model<IRaffle> = mongoose.models.Raffle || mongoose.model<IRaffle>("Raffle", RaffleSchema)
