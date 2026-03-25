import { NextRequest, NextResponse } from 'next/server'
import { fetchMarketData, fetchAllNews, fetchMarketImpactData } from '@/lib/api'

export async function POST(request: NextRequest) {
  try {
    const { symbols } = await request.json()

    if (!symbols || !Array.isArray(symbols)) {
      return NextResponse.json(
        { error: 'Invalid symbols array' },
        { status: 400 }
      )
    }

    // Fetch stock data for the provided symbols
    const stockData = await fetchMarketData(symbols)
    
    // Fetch market impact data (news-based sentiment for indices, forex, commodities, crypto)
    const marketImpactData = await fetchMarketImpactData(symbols)
    
    // Combine both datasets
    const allMarketData = [...stockData, ...marketImpactData]
    
    // Fetch news
    const newsData = await fetchAllNews(symbols)

    return NextResponse.json({
      success: true,
      marketData: allMarketData,
      newsData
    })
  } catch (error) {
    console.error('API route error:', error)
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false
      },
      { status: 500 }
    )
  }
}
