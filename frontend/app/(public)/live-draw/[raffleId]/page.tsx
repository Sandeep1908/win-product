"use client"

import { useParams } from "next/navigation"
import { LiveDrawViewer } from "@/components/live-draw/live-draw-viewer"

export default function LiveDrawPage() {
  const params = useParams()
  const raffleId = params.raffleId as string

  return (
    <div className="container mx-auto px-4 py-8">
      <LiveDrawViewer raffleId={raffleId} />
    </div>
  )
}