import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface ILiveDraw extends Document {
  _id: mongoose.Types.ObjectId
  raffleId: mongoose.Types.ObjectId
  status: 'scheduled' | 'live' | 'completed' | 'cancelled'
  scheduledTime: Date
  startedAt?: Date
  completedAt?: Date
  viewerCount: number
  winnerId?: mongoose.Types.ObjectId
  winnerTicket?: string
  drawSeed: string
  chatEnabled: boolean
  createdAt: Date
  updatedAt: Date
}

const LiveDrawSchema = new Schema<ILiveDraw>(
  {
    raffleId: { type: Schema.Types.ObjectId, ref: "Raffle", required: true, unique: true },
    status: { 
      type: String, 
      enum: ['scheduled', 'live', 'completed', 'cancelled'],
      default: 'scheduled'
    },
    scheduledTime: { type: Date, required: true },
    startedAt: Date,
    completedAt: Date,
    viewerCount: { type: Number, default: 0 },
    winnerId: { type: Schema.Types.ObjectId, ref: "User" },
    winnerTicket: String,
    drawSeed: { type: String, required: true },
    chatEnabled: { type: Boolean, default: true }
  },
  { timestamps: true }
)

LiveDrawSchema.index({ raffleId: 1 })
LiveDrawSchema.index({ status: 1, scheduledTime: 1 })

export const LiveDraw: Model<ILiveDraw> = 
  mongoose.models.LiveDraw || mongoose.model<ILiveDraw>("LiveDraw", LiveDrawSchema)