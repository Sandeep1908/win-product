import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IAdminNotification extends Document {
  type: "payout" | "kyc" | "testimonial" | "ticket_purchase" | "new_user" | "system"
  title: string
  message: string
  read: boolean
  link?: string
  metadata?: any
  createdAt: Date
}

const AdminNotificationSchema = new Schema<IAdminNotification>(
  {
    type: { 
      type: String, 
      enum: ["payout", "kyc", "testimonial", "ticket_purchase", "new_user", "system"], 
      required: true 
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    link: { type: String },
    metadata: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
)

AdminNotificationSchema.index({ createdAt: -1 })
AdminNotificationSchema.index({ read: 1 })

export const AdminNotification: Model<IAdminNotification> = 
  mongoose.models.AdminNotification || mongoose.model<IAdminNotification>("AdminNotification", AdminNotificationSchema)
