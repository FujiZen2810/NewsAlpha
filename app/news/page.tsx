'use client'

import { useState } from 'react'
import { useMarketStore } from '@/store/marketStore'
import { NewsItem } from '@/types/market'
import { Filter, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'

import { TimeAgo } from '@/components/shared/TimeAgo'

export default function NewsPage() {
  const { newsItems } = useMarketStore()
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedImpact, setSelectedImpact] = useState('all')

  const categories = ['all', 'macro', 'geopolitics', 'politics', 'earnings']
  const impacts = ['all', 'high', 'medium', 'low']

  const filteredNews = newsItems.filter(news => {
    if (selectedCategory !== 'all' && news.category !== selectedCategory) return false
    if (selectedImpact !== 'all' && news.impact !== selectedImpact) return false
    return true
  })

  const getImpactBadge = (impact: string) => {
    const colors = {
      high: 'bg-red-500/20 text-red-400',
      medium: 'bg-orange-500/20 text-orange-400',
      low: 'bg-yellow-500/20 text-yellow-400'
    }
    return colors[impact as keyof typeof colors] || colors.low
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filters Sidebar */}
        <div className="lg:w-80 space-y-6">
          <div className="bg-card-bg border border-border-color rounded-lg p-4">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-4 h-4" />
              <h3 className="font-bold">Filters</h3>
            </div>
            
            <div className="mb-4">
              <h4 className="text-sm text-gray-400 mb-2">Category</h4>
              <div className="space-y-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-3 py-2 rounded transition-colors capitalize ${
                      selectedCategory === cat
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'hover:bg-border-color/50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="text-sm text-gray-400 mb-2">Impact</h4>
              <div className="space-y-2">
                {impacts.map(imp => (
                  <button
                    key={imp}
                    onClick={() => setSelectedImpact(imp)}
                    className={`w-full text-left px-3 py-2 rounded transition-colors capitalize ${
                      selectedImpact === imp
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'hover:bg-border-color/50'
                    }`}
                  >
                    {imp}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* News Feed */}
        <div className="flex-1 space-y-4">
          <div className="bg-card-bg border border-border-color rounded-lg p-4">
            <p className="text-sm text-gray-400">
              Showing {filteredNews.length} articles
            </p>
          </div>
          
          {filteredNews.map((news: NewsItem) => (
            <div
              key={news.id}
              className="bg-card-bg border border-border-color rounded-lg p-6 cursor-pointer hover:border-blue-500/50 hover:bg-card-bg/80 transition-all"
              onClick={() => {
                if (news.url && news.url !== '#' && news.url.startsWith('http')) {
                  window.open(news.url, '_blank')
                }
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && news.url && news.url !== '#' && news.url.startsWith('http')) {
                  window.open(news.url, '_blank')
                }
              }}
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-gray-400">
                        <TimeAgo timestamp={news.timestamp} />
                    </span>
                    <span>•</span>
                    <span className="text-xs text-gray-400">
                      {<TimeAgo timestamp={news.timestamp} />}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${getImpactBadge(news.impact)}`}>
                      {news.impact.toUpperCase()} IMPACT
                    </span>
                  </div>
                  <h2 className="text-xl font-bold mb-2">{news.headline}</h2>
                  <p className="text-gray-300 mb-3">{news.summary}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      {news.sentiment === 'positive' ? (
                        <TrendingUp className="w-4 h-4 text-market-up" />
                      ) : news.sentiment === 'negative' ? (
                        <TrendingDown className="w-4 h-4 text-market-down" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-market-neutral" />
                      )}
                      <span className="capitalize">Sentiment: {news.sentiment}</span>
                    </div>
                    {news.relatedSymbols && news.relatedSymbols.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span>Related:</span>
                        {news.relatedSymbols.map(sym => (
                          <span key={sym} className="px-2 py-1 bg-border-color rounded text-xs">
                            {sym}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}