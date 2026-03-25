'use client'

import { NewsItem } from '@/types/market'
import { Calendar, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'
import { TimeAgo } from '@/components/shared/TimeAgo'

interface NewsFeedProps {
  newsItems: NewsItem[]
}

export function NewsFeed({ newsItems }: NewsFeedProps) {
  const getImpactColor = (impact: string) => {
    switch(impact) {
      case 'high': return 'text-red-400 bg-red-500/10'
      case 'medium': return 'text-orange-400 bg-orange-500/10'
      default: return 'text-yellow-400 bg-yellow-500/10'
    }
  }

  return (
    <div className="bg-[--color-card-bg] border border-[--color-border-color] rounded-lg p-6">
      <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
        <span className="w-1 h-6 bg-green-500 rounded-full"></span>
        Latest News
      </h2>
      
      <div className="space-y-4 max-h-[600px] overflow-y-auto">
        {newsItems.map((news) => (
          <div
            key={news.id}
            className="p-4 bg-[--color-dark-bg] rounded-lg cursor-pointer hover:bg-[--color-border-color]/30 transition-colors"
            onClick={() => window.open(news.url, '_blank')}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-sm leading-tight flex-1">
                {news.headline}
              </h3>
              <span className={`px-2 py-0.5 rounded-full text-xs ${getImpactColor(news.impact)}`}>
                {news.impact.toUpperCase()}
              </span>
            </div>
            
            <p className="text-xs text-gray-400 mb-2 line-clamp-2">
              {news.summary}
            </p>
            
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <span>{news.source}</span>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <TimeAgo timestamp={news.timestamp} />
                </div>
              </div>
              
              {news.sentiment && (
                <div className="flex items-center gap-1">
                  {news.sentiment === 'positive' ? (
                    <TrendingUp className="w-3 h-3 text-[--color-market-up]" />
                  ) : news.sentiment === 'negative' ? (
                    <TrendingDown className="w-3 h-3 text-[--color-market-down]" />
                  ) : (
                    <AlertTriangle className="w-3 h-3 text-[--color-market-neutral]" />
                  )}
                  <span className="capitalize">{news.sentiment}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}