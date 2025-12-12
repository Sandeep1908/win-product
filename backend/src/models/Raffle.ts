import mongoose, { Schema, Document } from 'mongoose';

export interface IRaffle extends Document {
  title: string;
  description: string;
  prize: string;
  prizeImage: string;
  ticketPrice: number;
  totalTickets: number;
  soldTickets: number;
  drawDate: Date;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  featured: boolean;
  winnerId?: mongoose.Types.ObjectId;
  winningTicketNumber?: string;
}

const RaffleSchema = new Schema<IRaffle>({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  prize: { type: String, required: true },
  prizeImage: { type: String, required: true },
  ticketPrice: { type: Number, required: true, min: 1 },
  totalTickets: { type: Number, required: true, min: 10 },
  soldTickets: { type: Number, default: 0 },
  drawDate: { type: Date, required: true },
  status: { type: String, enum: ['draft', 'active', 'completed', 'cancelled'], default: 'draft' },
  featured: { type: Boolean, default: false },
  winnerId: { type: Schema.Types.ObjectId, ref: 'User' },
  winningTicketNumber: { type: String }
}, { timestamps: true });

// Indexes for performance
RaffleSchema.index({ status: 1, drawDate: 1 });
RaffleSchema.index({ featured: 1, status: 1 });

export default mongoose.model<IRaffle>('Raffle', RaffleSchema);
