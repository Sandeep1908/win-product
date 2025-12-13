import mongoose from "mongoose"

const ContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ["new", "replied", "closed"], default: "new" },
  createdAt: { type: Date, default: Date.now }
})

export const Contact = mongoose.models.Contact || mongoose.model("Contact", ContactSchema)
