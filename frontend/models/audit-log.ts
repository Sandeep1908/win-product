import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IAuditLog extends Document {
  _id: mongoose.Types.ObjectId
  action: string
  userId?: mongoose.Types.ObjectId
  details: string
  ipAddress?: string
  timestamp: Date
  createdAt: Date
  updatedAt: Date
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    action: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    details: { type: String, required: true },
    ipAddress: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

export const AuditLog: Model<IAuditLog> = mongoose.models.AuditLog || mongoose.model<IAuditLog>("AuditLog", AuditLogSchema)