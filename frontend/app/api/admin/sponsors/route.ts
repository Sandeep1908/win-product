import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/db"
import { Sponsor } from "@/models/sponsor"
import { verifyAdminToken } from "@/lib/admin-auth"

export async function GET(request: Request) {
  try {
    const user = await verifyAdminToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()
    const sponsors = await Sponsor.find().sort({ createdAt: -1 })

    return NextResponse.json(sponsors)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch sponsors" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await verifyAdminToken(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    await dbConnect()

    const sponsor = await Sponsor.create(body)
    return NextResponse.json(sponsor, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create sponsor" }, { status: 500 })
  }
}
