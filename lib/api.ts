import axios from 'axios'
import { MarketData, NewsItem } from '@/types/market'

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY
const ALPHA_VANTAGE_KEY = process.env.ALPHA_VANTAGE_API_KEY
const POLYGON_API_KEY = process.env.POLYGON_API_KEY
const NEWSAPI_KEY = process.env.NEWSAPI_KEY

// Check if API keys are available
const hasValidKeys = {
  finnhub: !!FINNHUB_API_KEY && FINNHUB_API_KEY !== 'your_finnhub_key_here',
  polygon: !!POLYGON_API_KEY && POLYGON_API_KEY !== 'your_polygon_key_here',
  newsapi: !!NEWSAPI_KEY && NEWSAPI_KEY !== 'your_newsapi_key_here',
  alphaVantage: !!ALPHA_VANTAGE_KEY && ALPHA_VANTAGE_KEY !== 'your_alpha_vantage_key_here'
}

const finnhubClient = axios.create({
  baseURL: 'https://finnhub.io/api/v1',
  params: { token: FINNHUB_API_KEY },
  timeout: 5000
})

const polygonClient = axios.create({
  baseURL: 'https://api.polygon.io',
  params: { apikey: POLYGON_API_KEY },
  timeout: 5000
})

const alphaVantageClient = axios.create({
  baseURL: 'https://www.alphavantage.co',
  params: { apikey: ALPHA_VANTAGE_KEY },
  timeout: 5000
})

const newsApiClient = axios.create({
  baseURL: 'https://newsapi.org/v2',
  params: { apiKey: NEWSAPI_KEY },
  timeout: 5000
})

// Polygon API - Real-time quotes
export const fetchPolygonQuotes = async (symbols: string[]): Promise<MarketData[]> => {
  if (!hasValidKeys.polygon) return []
  try {
    const responses = await Promise.all(
      symbols.map(async (symbol) => {
        try {
          const response = await polygonClient.get(`/v2/snapshot/locale/us/markets/stocks/tickers/${symbol}`)
          if (response.data.status === 'OK' && response.data.results) {
            const quote = response.data.results
            return {
              symbol: quote.ticker,
              price: quote.lastQuote?.ask || quote.lastTrade?.p || 0,
              changePercent: quote.todaysChangePercent || 0,
              volume: quote.lastTrade?.s || 0,
              timestamp: quote.lastTrade?.t || Date.now(),
              high: quote.todaysRange?.high,
              low: quote.todaysRange?.low
            }
          }
          return null
        } catch {
          return null
        }
      })
    )
    return responses.filter((item) => item !== null) as MarketData[]
  } catch (error) {
    console.warn('⚠️ Polygon quotes unavailable')
    return []
  }
}

// Polygon aggregates (OHLCV data)
export const fetchPolygonAggregates = async (
  symbol: string,
  timeframe: 'minute' | 'hour' | 'day' = 'day'
): Promise<any[]> => {
  if (!hasValidKeys.polygon) return []
  try {
    const response = await polygonClient.get(`/v2/aggs/ticker/${symbol}/range/1/${timeframe}`, {
      params: { limit: 120 }
    })
    return response.data.status === 'OK' ? response.data.results || [] : []
  } catch {
    return []
  }
}

// Finnhub quotes - with better error handling
export const fetchFinnhubQuotes = async (symbols?: string[]): Promise<MarketData[]> => {
  if (!hasValidKeys.finnhub) {
    console.warn('⚠️ Finnhub API key not configured')
    return []
  }
  const defaultSymbols = ['ES', 'NQ', 'YM', 'RTY', 'EURUSD', 'GBPUSD', 'USDJPY', 'DXY', 'GC', 'CL', 'SI', 'HG', 'BTCUSD', 'ETHUSD', 'SOLUSD', 'DOGEUSD']
  const targetSymbols = symbols || defaultSymbols
  try {
    const responses = await Promise.all(
      targetSymbols.map(async (symbol) => {
        try {
          const response = await finnhubClient.get('/quote', { params: { symbol } })
          if (response.data && response.data.c) {
            const price = response.data.c
            const change = ((response.data.c - response.data.pc) / response.data.pc) * 100
            if (price > 0) {
              console.log(`✅ Finnhub ${symbol}: $${price.toFixed(2)}`)
              return {
                symbol,
                price,
                changePercent: change,
                volume: response.data.v || 0,
                timestamp: (response.data.t || Date.now()) * 1000,
                high: response.data.h,
                low: response.data.l
              }
            }
          }
          return null
        } catch (err) {
          const error = err as any
          if (error.response?.status === 429) {
            console.warn(`⏱️ Finnhub rate limited for ${symbol}`)
          } else {
            console.warn(`⚠️ Finnhub ${symbol}: ${error.response?.status || error.message}`)
          }
          return null
        }
      })
    )
    const validResponses = responses.filter((r) => r !== null) as MarketData[]
    console.log(`Finnhub batch: ${validResponses.length}/${targetSymbols.length} successful`)
    return validResponses
  } catch (err) {
    console.error('❌ Finnhub batch error:', err)
    return []
  }
}

// Finnhub news
export const fetchFinnhubNews = async (symbol: string, limit: number = 50): Promise<NewsItem[]> => {
  if (!hasValidKeys.finnhub) return []
  try {
    const response = await finnhubClient.get('/company-news', {
      params: {
        symbol,
        min: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        max: new Date().toISOString().split('T')[0]
      }
    })
    return response.data.slice(0, limit).map((item: any, idx: number) => ({
      id: `fn-${symbol}-${idx}`,
      headline: item.headline,
      summary: item.summary,
      source: item.source || 'Finnhub',
      timestamp: item.datetime * 1000,
      url: item.url,
      category: 'company',
      impact: 'medium' as const,
      impactScore: 0.5,
      relatedSymbols: [symbol],
      sentiment: 'neutral' as const
    }))
  } catch {
    return []
  }
}

// Polygon news
export const fetchPolygonNews = async (query?: string, limit: number = 50): Promise<NewsItem[]> => {
  if (!hasValidKeys.polygon) return []
  try {
    const response = await polygonClient.get('/v2/reference/news', {
      params: { limit, sort: '-published_utc' }
    })
    if (response.data.status === 'OK') {
      return response.data.results.map((item: any, idx: number) => ({
        id: `pg-news-${idx}`,
        headline: item.title,
        summary: item.description || item.title,
        source: item.publisher?.name || 'Polygon',
        timestamp: new Date(item.published_utc).getTime(),
        url: item.article_url,
        category: 'macro' as const,
        impact: item.amp_url ? 'high' : 'medium' as const,
        impactScore: 0.6,
        relatedSymbols: item.tickers || [],
        sentiment: 'neutral' as const
      }))
    }
    return []
  } catch {
    return []
  }
}

// NewsAPI financial news
export const fetchFinancialNews = async (query: string = 'forex stocks crypto', limit: number = 50): Promise<NewsItem[]> => {
  if (!hasValidKeys.newsapi) return []
  try {
    const response = await newsApiClient.get('/everything', {
      params: { q: query, sortBy: 'publishedAt', language: 'en', pageSize: limit }
    })
    if (response.data.status === 'ok') {
      return response.data.articles.map((article: any, idx: number) => ({
        id: `na-${idx}`,
        headline: article.title,
        summary: article.description || article.content?.substring(0, 200),
        source: article.source.name,
        timestamp: new Date(article.publishedAt).getTime(),
        url: article.url,
        category: 'macro' as const,
        impact: article.urlToImage ? 'high' : 'medium' as const,
        impactScore: 0.4,
        relatedSymbols: [],
        sentiment: 'neutral' as const
      }))
    }
    return []
  } catch {
    return []
  }
}

// Alpha Vantage forex - with better error handling
export const fetchForexData = async (fromCurrency: string, toCurrency: string = 'USD'): Promise<MarketData | null> => {
  if (!hasValidKeys.alphaVantage) return null
  try {
    const symbol = `${fromCurrency}${toCurrency}`
    const response = await alphaVantageClient.get('/query', {
      params: { function: 'CURRENCY_EXCHANGE_RATE', from_currency: fromCurrency, to_currency: toCurrency }
    })
    
    if (response.data.Note) {
      console.warn(`⏱️ Alpha Vantage rate limited for ${symbol}`)
      return null
    }
    
    const data = response.data['Realtime Currency Exchange Rate']
    if (data && data['5. Exchange Rate']) {
      const price = parseFloat(data['5. Exchange Rate'])
      const changePercent = parseFloat(data['9. Change Percent'] || '0')
      if (price > 0) {
        console.log(`✅ Alpha Vantage ${symbol}: $${price.toFixed(4)}`)
        return {
          symbol,
          price,
          changePercent,
          volume: 0,
          timestamp: Date.now()
        }
      }
    }
    return null
  } catch (error) {
    console.warn(`⚠️ Alpha Vantage forex error ${fromCurrency}/${toCurrency}:`, error)
    return null
  }
}

// Alpha Vantage crypto - with better error handling
export const fetchCryptoData = async (symbol: string): Promise<MarketData | null> => {
  if (!hasValidKeys.alphaVantage) return null
  try {
    const fromSymbol = symbol.replace('USD', '').replace('USDT', '').toUpperCase()
    const response = await alphaVantageClient.get('/query', {
      params: { 
        function: 'CURRENCY_EXCHANGE_RATE',
        from_currency: fromSymbol,
        to_currency: 'USD'
      }
    })
    
    if (response.data.Note) {
      console.warn(`⏱️ Alpha Vantage rate limited for ${symbol}`)
      return null
    }
    
    const data = response.data['Realtime Currency Exchange Rate']
    if (data && data['5. Exchange Rate']) {
      const price = parseFloat(data['5. Exchange Rate'])
      if (price > 0) {
        console.log(`✅ Alpha Vantage ${symbol}: $${price.toFixed(4)}`)
        return {
          symbol,
          price,
          changePercent: 0,
          volume: 0,
          timestamp: Date.now()
        }
      }
    }
    return null
  } catch (error) {
    console.warn(`⚠️ Alpha Vantage crypto error ${symbol}:`, error)
    return null
  }
}

// Combined multi-source market data
export const fetchMarketData = async (symbols: string[]): Promise<MarketData[]> => {
  try {
    let data = await fetchPolygonQuotes(symbols)
    const missingSymbols = symbols.filter(s => !data.find(d => d.symbol.toUpperCase() === s.toUpperCase()))
    if (missingSymbols.length > 0) {
      const finnhubData = await fetchFinnhubQuotes(missingSymbols)
      data = [...data, ...finnhubData]
    }
    return data
  } catch {
    return []
  }
}

// Combined news fetcher
export const fetchAllNews = async (symbols: string[]): Promise<NewsItem[]> => {
  try {
    const newsPromises = [
      ...symbols.map(symbol => fetchFinnhubNews(symbol, 20)),
      fetchPolygonNews(undefined, 30),
      fetchFinancialNews('forex stocks cryptocurrency earnings', 30)
    ]
    const results = await Promise.all(newsPromises)
    const allNews = results.flat()
    return Array.from(
      new Map(
        allNews
          .sort((a, b) => b.timestamp - a.timestamp)
          .map(news => [news.headline.toLowerCase().trim(), news])
      ).values()
    ).slice(0, 100)
  } catch {
    return []
  }
}

// Ticker details
export const fetchTickerDetails = async (symbol: string): Promise<any> => {
  if (!hasValidKeys.polygon) return null
  try {
    const response = await polygonClient.get(`/v3/reference/tickers/${symbol}`)
    return response.data.status === 'OK' ? response.data.results : null
  } catch {
    return null
  }
}

// Technical indicators
export const fetchTechnicalIndicators = async (
  symbol: string,
  timespan: string = 'day',
  adjusted: boolean = true
): Promise<any> => {
  if (!hasValidKeys.polygon) return null
  try {
    const response = await polygonClient.get(`/v1/indicators/sma/${symbol}`, {
      params: { timespan, adjusted, window: 20, limit: 100 }
    })
    return response.data.status === 'OK' ? response.data.results : null
  } catch {
    return null
  }
}

// Analyze news headline for macro theme and market impact
const analyzeNewsImpact = (headline: string): {
  theme: string
  riskSentiment: 'Risk-On' | 'Risk-Off' | 'Neutral'
  impacts: {
    USD: number // -1 to 1
    EUR: number
    GBP: number
    Gold: number
    Stocks: number
  }
} => {
  const lower = headline.toLowerCase()
  
  // Geopolitical & War themes (Risk-Off)
  const geopoliticalKeywords = ['war', 'attack', 'conflict', 'tension', 'russia', 'ukraine', 'iran', 'north korea', 'missile', 'nuclear', 'military', 'invasion']
  const isGeopolitical = geopoliticalKeywords.some(k => lower.includes(k))
  
  // Inflation & Interest Rate themes
  const inflationKeywords = ['inflation', 'cpi', 'price', 'rate hike', 'fed', 'interest rate', 'tightening']
  const isInflation = inflationKeywords.some(k => lower.includes(k))
  
  // Growth & Positive themes (Risk-On)
  const positiveKeywords = ['surge', 'jump', 'rally', 'bull', 'gain', 'profit', 'growth', 'recovery', 'upgrade', 'beat', 'outperform', 'strong', 'boom', 'rally']
  const isPositive = positiveKeywords.some(k => lower.includes(k))
  
  // Recession & Negative themes (Risk-Off)
  const negativeKeywords = ['crash', 'plunge', 'fall', 'decline', 'bearish', 'bear', 'loss', 'recession', 'slowdown', 'miss', 'downgrade', 'weak', 'fears']
  const isNegative = negativeKeywords.some(k => lower.includes(k))
  
  // USD-specific themes
  const usdStrengthKeywords = ['dollar strength', 'strong dollar', 'dollar rally', 'usd surge']
  const usdWeaknessKeywords = ['dollar weakness', 'weak dollar', 'dollar fall', 'dollar decline']
  
  let riskSentiment: 'Risk-On' | 'Risk-Off' | 'Neutral' = 'Neutral'
  let impacts = {
    USD: 0,
    EUR: 0,
    GBP: 0,
    Gold: 0,
    Stocks: 0
  }
  
  let theme = 'Market'
  
  // Determine primary theme and risk sentiment
  if (isGeopolitical) {
    theme = 'Geopolitical Risk'
    riskSentiment = 'Risk-Off'
    impacts = {
      USD: 1,      // USD strengthens (safe haven)
      EUR: -1,     // EUR weakens
      GBP: -1,     // GBP weakens
      Gold: 1,     // Gold strengthens
      Stocks: -1   // Stocks fall
    }
  } else if (isInflation) {
    theme = 'Inflation / Rates'
    riskSentiment = 'Risk-Off'
    impacts = {
      USD: 1,      // Higher rates strengthen USD
      EUR: -0.5,
      GBP: -0.5,
      Gold: -0.5,  // Higher rates hurt gold
      Stocks: -0.5
    }
  } else if (isPositive && !isNegative) {
    theme = 'Economic Growth'
    riskSentiment = 'Risk-On'
    impacts = {
      USD: -0.5,   // Risk-on weakens USD
      EUR: 0.5,
      GBP: 0.5,
      Gold: -0.5,  // Gold falls (risk-on)
      Stocks: 1    // Stocks rally
    }
  } else if (isNegative || (isRiskyKeyword(lower) && !isPositive)) {
    theme = 'Risk Aversion'
    riskSentiment = 'Risk-Off'
    impacts = {
      USD: 0.5,    // USD strengthens (safe haven)
      EUR: -0.5,
      GBP: -0.5,
      Gold: 0.5,   // Gold strengthens
      Stocks: -1   // Stocks fall
    }
  }
  
  // Adjust for specific USD movements
  if (usdStrengthKeywords.some(k => lower.includes(k))) {
    impacts.USD = 1
    impacts.EUR = -1
    impacts.GBP = -1
  } else if (usdWeaknessKeywords.some(k => lower.includes(k))) {
    impacts.USD = -1
    impacts.EUR = 0.5
    impacts.GBP = 0.5
  }
  
  return { theme, riskSentiment, impacts }
}

const isRiskyKeyword = (text: string): boolean => {
  const riskKeywords = ['crash', 'plunge', 'tumble', 'crash', 'bearish', 'bear', 'risk', 'fears', 'concerns', 'threat', 'pressure']
  return riskKeywords.some(k => text.includes(k))
}

// Fetch market impact data based on related news (efficient approach)
export const fetchMarketImpactData = async (symbols: string[]): Promise<MarketData[]> => {
  try {
    // Get news first (we're already fetching this)
    const news = await fetchAllNews(symbols)
    
    // Define impact categories and their related symbols
    const impactCategories = {
      'ES': { 
        symbols: ['SPY', 'AAPL', 'MSFT', 'TSLA'], 
        name: 'S&P 500',
        assetType: 'Stocks'
      },
      'NQ': { 
        symbols: ['QQQ', 'TECH', 'NVDA', 'META', 'GOOGLE'], 
        name: 'Nasdaq',
        assetType: 'Stocks'
      },
      'YM': { 
        symbols: ['DIA', 'DOW', 'INDUSTRIAL'], 
        name: 'Dow Jones',
        assetType: 'Stocks'
      },
      'RTY': { 
        symbols: ['IWM', 'SMALL', 'CAP'], 
        name: 'Russell 2000',
        assetType: 'Stocks'
      },
      'EURUSD': { 
        symbols: ['EUR', 'ECB', 'EUROPE'], 
        name: 'EUR/USD',
        assetType: 'Forex'
      },
      'GBPUSD': { 
        symbols: ['GBP', 'BOE', 'UK', 'BRITAIN'], 
        name: 'GBP/USD',
        assetType: 'Forex'
      },
      'USDJPY': { 
        symbols: ['JPY', 'BOJ', 'JAPAN', 'ASIA'], 
        name: 'USD/JPY',
        assetType: 'Forex'
      },
      'DXY': { 
        symbols: ['DOLLAR', 'USD'], 
        name: 'US Dollar Index',
        assetType: 'Forex'
      },
      'GC': { 
        symbols: ['GOLD', 'PRECIOUS'], 
        name: 'Gold',
        assetType: 'Commodity'
      },
      'CL': { 
        symbols: ['CRUDE', 'OIL', 'ENERGY'], 
        name: 'Oil',
        assetType: 'Commodity'
      },
      'SI': { 
        symbols: ['SILVER', 'PRECIOUS'], 
        name: 'Silver',
        assetType: 'Commodity'
      },
      'HG': { 
        symbols: ['COPPER', 'METALS'], 
        name: 'Copper',
        assetType: 'Commodity'
      },
      'BTCUSD': { 
        symbols: ['BTC', 'BITCOIN', 'CRYPTO'], 
        name: 'Bitcoin',
        assetType: 'Crypto'
      },
      'ETHUSD': { 
        symbols: ['ETH', 'ETHEREUM', 'CRYPTO'], 
        name: 'Ethereum',
        assetType: 'Crypto'
      },
      'SOLUSD': { 
        symbols: ['SOL', 'SOLANA'], 
        name: 'Solana',
        assetType: 'Crypto'
      },
      'DOGEUSD': { 
        symbols: ['DOGE', 'DOGECOIN'], 
        name: 'Dogecoin',
        assetType: 'Crypto'
      }
    }

    // Calculate impact sentiment for each category based on news analysis
    const impactData: MarketData[] = Object.entries(impactCategories).map(([symbol, config]) => {
      // Find top news items
      const relatedNews = news.slice(0, 5)
      
      if (relatedNews.length === 0) {
        return {
          symbol,
          price: 0,
          changePercent: 0,
          volume: 0,
          timestamp: Date.now(),
        }
      }

      // Analyze each news item and aggregate impacts
      let aggregatedTheme = 'Neutral'
      let aggregatedRiskSentiment = 'Neutral' as 'Risk-On' | 'Risk-Off' | 'Neutral'
      let impactScore = 0

      const analyzed = relatedNews.map((item, idx) => {
        const { theme, riskSentiment, impacts } = analyzeNewsImpact(item.headline)
        
        // For assets matching the impact categories
        let assetImpact = 0
        if (config.assetType === 'Stocks') assetImpact = impacts.Stocks
        if (symbol === 'EURUSD' || config.assetType === 'Forex') assetImpact = impacts.EUR - impacts.USD
        if (symbol === 'GBPUSD') assetImpact = impacts.GBP - impacts.USD
        if (symbol === 'USDJPY') assetImpact = impacts.USD - impacts.GBP // Simplified
        if (symbol === 'DXY') assetImpact = impacts.USD
        if (config.assetType === 'Commodity' && symbol === 'GC') assetImpact = impacts.Gold
        if (config.assetType === 'Commodity' && symbol === 'CL') assetImpact = impacts.Stocks * 0.8 // Oil correlates with stocks
        if (config.assetType === 'Crypto') assetImpact = impacts.Stocks * 0.6 // Crypto is risk-on asset
        
        impactScore += assetImpact
        
        if (idx === 0) {
          aggregatedTheme = theme
          aggregatedRiskSentiment = riskSentiment
        }
        
        return { headline: item.headline, theme, riskSentiment, impact: assetImpact }
      })

      const normalizedScore = Math.max(-5, Math.min(5, impactScore / relatedNews.length))

      console.log(`📊 ${symbol}: ${aggregatedTheme} | Risk: ${aggregatedRiskSentiment} | Score: ${normalizedScore.toFixed(1)}`)

      return {
        symbol,
        price: relatedNews.length,
        changePercent: normalizedScore,
        volume: relatedNews.length,
        timestamp: Date.now(),
      }
    })

    console.log(`\n📰 Market Impact Matrix calculated from ${news.length} news items using macro analysis`)

    return impactData
  } catch (error) {
    console.error('❌ Error calculating market impact:', error)
    return []
  }
}
