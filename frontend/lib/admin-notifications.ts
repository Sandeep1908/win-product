import { AdminNotification } from "@/models/admin-notification"

export async function createAdminNotification(
  type: "payout" | "kyc" | "testimonial" | "ticket_purchase" | "new_user" | "system",
  title: string,
  message: string,
  link?: string,
  metadata?: any
) {
  try {
    await AdminNotification.create({
      type,
      title,
      message,
      link,
      metadata,
      read: false
    })
  } catch (error) {
    console.error("Failed to create admin notification:", error)
  }
}
