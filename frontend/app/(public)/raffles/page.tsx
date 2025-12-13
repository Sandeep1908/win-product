"use client"

import { useState, useEffect } from "react"
import { RaffleCard } from "@/components/raffles/raffle-card"
import { RaffleFilters } from "@/components/raffles/raffle-filters"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { Trophy, RefreshCw } from "lucide-react"
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh"

export default function RafflesPage() {
  const [raffles, setRaffles] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  const handleRefresh = async () => {
    setRaffles([])
    setPage(1)
    setHasMore(true)
    await fetchRaffles(true)
  }

  const { pullDistance, isRefreshing } = usePullToRefresh(handleRefresh)
  const [filters, setFilters] = useState({
    search: "",
    status: "active",
    priceRange: "all",
    sortBy: "newest"
  })

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500 && !loading && hasMore) {
        setPage(prev => prev + 1)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [loading, hasMore])

  useEffect(() => {
    setRaffles([])
    setPage(1)
    setHasMore(true)
    fetchRaffles(true)
  }, [filters])

  useEffect(() => {
    if (page > 1) {
      fetchRaffles(false)
    }
  }, [page])

  const fetchRaffles = async (reset = false) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.status !== "all") params.append("status", filters.status)
      if (filters.search) params.append("search", filters.search)
      params.append("page", page.toString())
      params.append("limit", "9")
      
      const response = await fetch(`/api/raffles?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        const newRaffles = data.raffles || []
        setRaffles(prev => reset ? newRaffles : [...prev, ...newRaffles])
        setHasMore(newRaffles.length === 9)
      }
    } catch (error) {
      console.error("Failed to fetch raffles:", error)
    } finally {
      setLoading(false)
    }
  }



  return (
    <div className="py-12 lg:py-16">
      {pullDistance > 0 && (
        <div 
          className="fixed top-0 left-0 right-0 flex justify-center pt-4 z-40 transition-opacity"
          style={{ opacity: Math.min(pullDistance / 80, 1) }}
        >
          <div className="bg-primary text-primary-foreground px-4 py-2 rounded-full flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="text-sm font-medium">
              {isRefreshing ? 'Refreshing...' : 'Pull to refresh'}
            </span>
          </div>
        </div>
      )}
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
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {raffles.map((raffle: any) => (
                <RaffleCard key={raffle._id} raffle={raffle} />
              ))}
            </div>
            {loading && hasMore && (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon={Trophy}
            title="No Raffles Found"
            description="No active raffles at the moment. Check back soon for exciting prizes!"
            actionLabel="View All Raffles"
            actionHref="/raffles"
          />
        )}
      </div>
    </div>
  )
}