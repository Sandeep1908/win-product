import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/db"
import { Lead } from "@/models/lead"
import { verifyAdminToken } from "@/lib/admin-auth"

export async function GET(request: Request) {
  try {
    const user = await verifyAdminToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const totalLeads = await Lead.countDocuments()
    const convertedLeads = await Lead.countDocuments({ convertedToUser: true })

    const leadsBySource = await Lead.aggregate([
      {
        $group: {
          _id: "$source",
          count: { $sum: 1 },
        },
      },
    ])

    const avgEngagementScore = await Lead.aggregate([
      {
        $group: {
          _id: null,
          avgScore: { $avg: "$engagementScore" },
        },
      },
    ])

    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    const recentLeads = await Lead.countDocuments({ createdAt: { $gte: weekAgo } })
    const previousWeekStart = new Date(weekAgo)
    previousWeekStart.setDate(previousWeekStart.getDate() - 7)
    const previousWeekLeads = await Lead.countDocuments({
      createdAt: { $gte: previousWeekStart, $lt: weekAgo },
    })

    const weeklyGrowth = previousWeekLeads > 0 ? ((recentLeads - previousWeekLeads) / previousWeekLeads) * 100 : 0

    return NextResponse.json({
      totalLeads,
      convertedLeads,
      conversionRate: totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0,
      leadsBySource: leadsBySource.reduce(
        (acc, item) => {
          acc[item._id] = item.count
          return acc
        },
        {} as Record<string, number>,
      ),
      avgEngagementScore: avgEngagementScore[0]?.avgScore || 0,
      weeklyGrowth: Math.round(weeklyGrowth * 10) / 10,
    })
  } catch (error) {
    console.error("[v0] Analytics fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}
