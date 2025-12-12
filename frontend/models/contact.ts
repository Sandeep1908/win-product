import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IContact extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  email: string
  subject: string
  message: string
  status: "new" | "read" | "replied"
  createdAt: Date
}

const ContactSchema = new Schema<IContact>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "read", "replied"], default: "new" },
  },
  { timestamps: true },
)

export const Contact: Model<IContact> = mongoose.models.Contact || mongoose.model<IContact>("Contact", ContactSchema)
