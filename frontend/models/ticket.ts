import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface ITicket extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  raffleId: mongoose.Types.ObjectId
  ticketNumber: string
  quizAttemptId?: mongoose.Types.ObjectId
  entryMethod: "quiz" | "alternative" | "premium"
  purchasedAt: Date
  isWinner: boolean
  referredBy?: mongoose.Types.ObjectId
}

const TicketSchema = new Schema<ITicket>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    raffleId: { type: Schema.Types.ObjectId, ref: "Raffle", required: true },
    ticketNumber: { type: String, required: true },
    quizAttemptId: { type: Schema.Types.ObjectId, ref: "QuizAttempt" },
    entryMethod: { type: String, enum: ["quiz", "alternative", "premium"], default: "quiz" },
    purchasedAt: { type: Date, default: Date.now },
    isWinner: { type: Boolean, default: false },
    referredBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
)

TicketSchema.index({ raffleId: 1, ticketNumber: 1 }, { unique: true })

export const Ticket: Model<ITicket> = mongoose.models.Ticket || mongoose.model<ITicket>("Ticket", TicketSchema)
