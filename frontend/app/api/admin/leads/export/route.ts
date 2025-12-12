import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/db"
import { Lead } from "@/models/lead"
import { verifyAdminToken } from "@/lib/admin-auth"

export async function GET(request: Request) {
  try {
    const admin = await verifyAdminToken(request)
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const leads = await Lead.find().populate("userId", "name email phone createdAt").lean()

    const csvRows = [
      ["Name", "Email", "Phone", "Source", "Engagement Score", "Contests Entered", "Registered At"].join(","),
    ]

    for (const lead of leads) {
      const user = lead.userId as any
      csvRows.push(
        [
          user?.name || "N/A",
          user?.email || "N/A",
          user?.phone || "N/A",
          lead.source,
          lead.engagementScore,
          lead.metadata?.contestsEntered || 0,
          user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A",
        ].join(","),
      )
    }

    const csv = csvRows.join("\n")

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error("[v0] Lead export error:", error)
    return NextResponse.json({ error: "Failed to export leads" }, { status: 500 })
  }
}
