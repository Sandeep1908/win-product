import mongoose, { Schema, Document } from 'mongoose';

export interface ITransaction extends Document {
  userId: mongoose.Types.ObjectId;
  raffleId: mongoose.Types.ObjectId;
  amount: number;
  gstAmount: number;
  ticketCount: number;
  status: 'pending' | 'completed' | 'failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}

const TransactionSchema = new Schema<ITransaction>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  raffleId: { type: Schema.Types.ObjectId, ref: 'Raffle', required: true },
  amount: { type: Number, required: true },
  gstAmount: { type: Number, required: true },
  ticketCount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String }
}, { timestamps: true });

// Indexes
TransactionSchema.index({ userId: 1, createdAt: -1 });
TransactionSchema.index({ raffleId: 1, status: 1 });

export default mongoose.model<ITransaction>('Transaction', TransactionSchema);
