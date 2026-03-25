'use client'

import { useEffect } from 'react'
import { useMarketStore } from '@/store/marketStore'
import { LiveTicker } from '@/components/dashboard/LiveTicker'
import { MarketMatrix } from '@/components/dashboard/MarketMatrix'
import { NewsFeed } from '@/components/dashboard/NewsFeed'

export default function Dashboard() {
  const { marketData, newsItems, loading, error, fetchMarketData } = useMarketStore()

  useEffect(() => {
    fetchMarketData()
    const interval = setInterval(fetchMarketData, 30000)
    return () => clearInterval(interval)
  }, [fetchMarketData])

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Loading State */}
      {loading && marketData.length === 0 && (
        <div className="bg-blue-500/10 border border-blue-500/50 rounded-lg p-4 mb-6">
          <p className="text-blue-400">🔄 Fetching real market data from APIs...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 mb-6">
          <p className="text-red-400">⚠️ {error}</p>
        </div>
      )}

      {/* Live Ticker */}
      {newsItems.length > 0 && (
        <div className="mb-6">
          <LiveTicker newsItems={newsItems} />
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Market Matrix */}
        <div className="lg:col-span-2">
          {marketData.length > 0 ? (
            <MarketMatrix marketData={marketData} />
          ) : (
            <div className="bg-card-bg border border-border-color rounded-lg p-6 text-center">
              <p className="text-gray-400">Loading market data...</p>
            </div>
          )}
        </div>
        
        {/* News Feed */}
        <div>
          {newsItems.length > 0 ? (
            <NewsFeed newsItems={newsItems} />
          ) : (
            <div className="bg-card-bg border border-border-color rounded-lg p-6 text-center">
              <p className="text-gray-400">Loading news...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}