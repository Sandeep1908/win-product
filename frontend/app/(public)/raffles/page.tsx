"use client"

import { useState, useEffect } from "react"
import { RaffleCard } from "@/components/raffles/raffle-card"
import { RaffleFilters } from "@/components/raffles/raffle-filters"
import { Button } from "@/components/ui/button"

export default function RafflesPage() {
  const [raffles, setRaffles] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: "",
    status: "active",
    priceRange: "all",
    sortBy: "newest"
  })

  useEffect(() => {
    fetchRaffles()
  }, [filters])

  const fetchRaffles = async () => {
    try {
      const params = new URLSearchParams()
      if (filters.status !== "all") params.append("status", filters.status)
      if (filters.search) params.append("search", filters.search)
      
      const response = await fetch(`/api/raffles?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setRaffles(data.raffles || [])
      }
    } catch (error) {
      console.error("Failed to fetch raffles:", error)
    } finally {
      setLoading(false)
    }
  }



  return (
    <div className="py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-8">
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-foreground lg:text-4xl">Active Raffles</h1>
            <p className="mt-2 text-muted-foreground">
              Browse all active raffles and enter for a chance to win amazing prizes
            </p>
          </div>
          
          <RaffleFilters onFiltersChange={setFilters} />
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1,2,3].map(i => (
              <div key={i} className="h-96 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : raffles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {raffles.map((raffle: any) => (
              <RaffleCard key={raffle._id} raffle={raffle} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">No active raffles at the moment. Check back soon for exciting prizes!</p>
          </div>
        )}
      </div>
    </div>
  )
}