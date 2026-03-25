import { create } from 'zustand'
import { MarketData, NewsItem } from '@/types/market'

interface MarketStore {
  marketData: MarketData[]
  newsItems: NewsItem[]
  loading: boolean
  error: string | null
  apiStatus: {
    polygon: boolean
    finnhub: boolean
    newsapi: boolean
  }
  fetchMarketData: () => Promise<void>
  addNewsItem: (news: NewsItem) => void
}

export const useMarketStore = create<MarketStore>((set, get) => ({
  marketData: [],
  newsItems: [],
  loading: true,
  error: null,
  apiStatus: {
    polygon: false,
    finnhub: false,
    newsapi: false
  },
  
  fetchMarketData: async () => {
    set({ loading: true })
    try {
      const symbols = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'META', 'NVDA', 'SPY', 'QQQ']
      
      console.log('🔄 Fetching real market data from server API...')
      
      const response = await fetch('/api/market', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbols })
      })
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }
      
      const data = await response.json()
      
      if (data.success && (data.marketData.length > 0 || data.newsData.length > 0)) {
        console.log(`✅ Successfully fetched data: ${data.marketData.length} market items, ${data.newsData.length} news items`)
        set({ 
          marketData: data.marketData,
          newsItems: data.newsData,
          loading: false,
          error: null,
          apiStatus: {
            polygon: true,
            finnhub: true,
            newsapi: true
          }
        })
      } else {
        console.warn('⚠️ API calls returned no data')
        set({ 
          loading: false,
          error: 'Failed to fetch data from APIs. Check your API keys in .env',
          apiStatus: {
            polygon: false,
            finnhub: false,
            newsapi: false
          }
        })
      }
    } catch (error) {
      console.error('❌ Error fetching market data:', error)
      set({ 
        error: `Failed to fetch data: ${error instanceof Error ? error.message : 'Unknown error'}`,
        loading: false 
      })
    }
  },
  
  addNewsItem: (news: NewsItem) => {
    set((state) => ({
      newsItems: [news, ...state.newsItems].slice(0, 50)
    }))
  }
}))