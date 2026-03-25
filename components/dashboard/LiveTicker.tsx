'use client'

import { useEffect, useRef, useState } from 'react'
import { NewsItem } from '@/types/market'
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'

interface LiveTickerProps {
  newsItems: NewsItem[]
}

function formatTimeWithoutLocale(timestamp: number): string {
  const date = new Date(timestamp)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

export function LiveTicker({ newsItems }: LiveTickerProps) {
  const tickerRef = useRef<HTMLDivElement>(null)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  useEffect(() => {
    const ticker = tickerRef.current
    if (!ticker) return

    const scroll = () => {
      if (ticker.scrollLeft >= ticker.scrollWidth / 2) {
        ticker.scrollLeft = 0
      } else {
        ticker.scrollLeft += 1
      }
    }

    const interval = setInterval(scroll, 30)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-card-bg border border-border-color rounded-lg overflow-hidden">
      <div className="flex items-center bg-gradient-to-r from-red-600/20 to-green-600/20 px-4 py-2 border-b border-border-color">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 animate-pulse" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider">
            LIVE NEWS FEED
          </span>
        </div>
      </div>
      <div 
        ref={tickerRef}
        className="flex overflow-x-hidden whitespace-nowrap py-3 scrollbar-hide"
      >
        <div className="flex gap-8 animate-ticker">
          {[...newsItems, ...newsItems].map((news, idx) => (
            <div
              key={`${news.id}-${idx}`}
              className="inline-flex items-center gap-3 px-4 cursor-pointer hover:bg-border-color/50 transition-colors"
              onClick={() => window.open(news.url, '_blank')}
            >
              <span className="text-xs font-mono text-gray-400">
                {isHydrated ? formatTimeWithoutLocale(news.timestamp) : '00:00:00'}
              </span>
              <span className="text-sm font-medium">{news.headline}</span>
              <span className="text-xs text-gray-400">{news.source}</span>
              {news.impact === 'high' && (
                <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full">
                  HIGH IMPACT
                </span>
              )}
              {news.priceImpact && (
                <div className="flex items-center gap-1">
                  {news.priceImpact.change > 0 ? (
                    <TrendingUp className="w-3 h-3 text-market-up" />
                  ) : (
                    <TrendingDown className="w-3 h-3 text-market-down" />
                  )}
                  <span className={`text-xs font-mono ${
                    news.priceImpact.change > 0 ? 'text-market-up' : 'text-market-down'
                  }`}>
                    {news.priceImpact.change > 0 ? '+' : ''}{news.priceImpact.change}%
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}