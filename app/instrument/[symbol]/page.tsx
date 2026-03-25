'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useMarketStore } from '@/store/marketStore'
import { TrendingUp, TrendingDown, Clock, Newspaper } from 'lucide-react'

export default function InstrumentPage() {
  const { symbol } = useParams()
  const { marketData } = useMarketStore()
  const [selectedTimeframe, setSelectedTimeframe] = useState('1D')
  
  const instrumentData = marketData.find(d => d.symbol === symbol)

  useEffect(() => {
    // Scroll to top on load
    window.scrollTo(0, 0)
  }, [])

  if (!instrumentData) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="text-center">Loading instrument data...</div>
      </div>
    )
  }

  const isPositive = instrumentData.changePercent > 0
  const changeColor = isPositive ? 'text-market-up' : 'text-market-down'

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="bg-card-bg border border-border-color rounded-lg p-6 mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">{symbol}</h1>
            <p className="text-gray-400 mt-1">Real-time price & analysis</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">
              {symbol?.toString().includes('USD') ? 
                instrumentData.price.toFixed(4) : 
                instrumentData.price.toFixed(2)}
            </div>
            <div className={`flex items-center gap-1 text-lg ${changeColor}`}>
              {isPositive ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
              <span>{isPositive ? '+' : ''}{instrumentData.changePercent.toFixed(2)}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Timeframe Selector */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {['1D', '1W', '1M', '3M', '1Y'].map((tf) => (
          <button
            key={tf}
            onClick={() => setSelectedTimeframe(tf)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedTimeframe === tf
                ? 'bg-blue-500 text-white'
                : 'bg-card-bg hover:bg-border-color'
            }`}
          >
            {tf}
          </button>
        ))}
      </div>

      {/* Chart Placeholder */}
      <div className="bg-card-bg border border-border-color rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Price Chart</h2>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Clock className="w-4 h-4" />
            <span>Live Updates</span>
          </div>
        </div>
        <div className="h-[400px] flex items-center justify-center bg-dark-bg rounded-lg">
          <p className="text-gray-400">Interactive chart coming soon</p>
        </div>
      </div>

      {/* Related News */}
      <div className="bg-card-bg border border-border-color rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Newspaper className="w-5 h-5" />
          <h2 className="text-lg font-bold">Related News</h2>
        </div>
        <div className="space-y-3">
          <p className="text-gray-400 text-center py-8">
            Loading related news for {symbol}...
          </p>
        </div>
      </div>
    </div>
  )
}