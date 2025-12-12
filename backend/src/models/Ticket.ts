import mongoose, { Schema, Document } from 'mongoose';

export interface ITicket extends Document {
  userId: mongoose.Types.ObjectId;
  raffleId: mongoose.Types.ObjectId;
  ticketNumber: string;
  isWinner: boolean;
  purchasedAt: Date;
}

const TicketSchema = new Schema<ITicket>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  raffleId: { type: Schema.Types.ObjectId, ref: 'Raffle', required: true },
  ticketNumber: { type: String, required: true },
  isWinner: { type: Boolean, default: false },
  purchasedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Indexes
TicketSchema.index({ userId: 1, raffleId: 1 });
TicketSchema.index({ raffleId: 1, ticketNumber: 1 }, { unique: true });

export default mongoose.model<ITicket>('Ticket', TicketSchema);
