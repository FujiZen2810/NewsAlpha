'use client'

import { useCallback } from 'react'
import { 
  fetchMarketData, 
  fetchAllNews, 
  fetchPolygonAggregates,
  fetchTickerDetails,
  fetchTechnicalIndicators 
} from '@/lib/api'
import { MarketData, NewsItem } from '@/types/market'

export function useMarketData() {
  /**
   * Fetch real-time market data from Polygon (primary) + Finnhub (fallback)
   */
  const getMarketData = useCallback(async (symbols: string[]): Promise<MarketData[]> => {
    return fetchMarketData(symbols)
  }, [])

  /**
   * Fetch aggregated OHLCV data from Polygon
   */
  const getAggregates = useCallback(
    async (symbol: string, timeframe: 'minute' | 'hour' | 'day' = 'day') => {
      return fetchPolygonAggregates(symbol, timeframe)
    },
    []
  )

  /**
   * Fetch news from all sources (Finnhub, Polygon, NewsAPI)
   */
  const getNews = useCallback(async (symbols: string[]): Promise<NewsItem[]> => {
    return fetchAllNews(symbols)
  }, [])

  /**
   * Get detailed ticker information from Polygon
   */
  const getTickerInfo = useCallback(async (symbol: string) => {
    return fetchTickerDetails(symbol)
  }, [])

  /**
   * Get technical indicators (SMA, EMA, etc) from Polygon
   */
  const getTechnicalIndicators = useCallback(
    async (symbol: string, timespan: string = 'day', adjusted: boolean = true) => {
      return fetchTechnicalIndicators(symbol, timespan, adjusted)
    },
    []
  )

  return {
    getMarketData,
    getAggregates,
    getNews,
    getTickerInfo,
    getTechnicalIndicators
  }
}
