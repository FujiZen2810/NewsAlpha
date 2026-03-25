export interface MarketData {
  symbol: string
  price: number
  changePercent: number
  volume: number
  timestamp: number
  high?: number
  low?: number
  open?: number
}

export interface NewsItem {
  id: string
  headline: string
  summary: string
  source: string
  timestamp: number
  url: string
  category: string
  impact: 'high' | 'medium' | 'low'
  impactScore: number
  relatedSymbols: string[]
  sentiment: 'positive' | 'negative' | 'neutral'
  priceImpact?: {
    symbol: string
    change: number
  }
}

export interface WatchlistItem {
  id: string
  userId: string
  symbols: string[]
  name: string
  createdAt: Date
  updatedAt: Date
}

export interface Alert {
  id: string
  userId: string
  symbol: string
  condition: 'above' | 'below'
  value: number
  active: boolean
  createdAt: Date
  triggeredAt?: Date
}