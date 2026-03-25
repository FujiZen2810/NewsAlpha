'use client'

import { MarketData } from '@/types/market'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface MarketMatrixProps {
  marketData: MarketData[]
}

const assetCategories = [
  {
    name: 'Indices',
    symbols: ['ES=F', 'NQ=F', 'YM=F', 'RTY=F'],
    display: ['S&P 500', 'Nasdaq', 'Dow Jones', 'Russell 2000']
  },
  {
    name: 'Forex',
    symbols: ['EURUSD', 'GBPUSD', 'USDJPY', 'DXY'],
    display: ['EUR/USD', 'GBP/USD', 'USD/JPY', 'DXY']
  },
  {
    name: 'Commodities',
    symbols: ['GC=F', 'CL=F', 'SI=F', 'HG=F'],
    display: ['Gold', 'WTI Crude', 'Silver', 'Copper']
  },
  {
    name: 'Crypto',
    symbols: ['BTCUSD', 'ETHUSD', 'SOLUSD', 'DOGEUSD'],
    display: ['Bitcoin', 'Ethereum', 'Solana', 'Dogecoin']
  }
]

export function MarketMatrix({ marketData }: MarketMatrixProps) {
  const getImpactData = (symbol: string) => {
    // Direct lookup for impact symbols
    let data = marketData.find(d => d.symbol === symbol)
    
    if (!data) {
      data = marketData.find(d => d.symbol.toUpperCase() === symbol.toUpperCase())
    }
    
    if (!data) return null
    
    // Data structure: 
    // price = news count
    // changePercent = sentiment score (-5 to +5)
    // volume = related news count
    const sentiment = data.changePercent ?? 0
    const newsCount = data.volume ?? 0
    
    return {
      newsCount,
      sentiment,
      direction: sentiment > 0.5 ? 'up' : sentiment < -0.5 ? 'down' : 'neutral' as const
    }
  }

  return (
    <div className="bg-card-bg border border-border-color rounded-lg p-6">
      <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
        <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
        Market Impact Matrix
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {assetCategories.map((category) => (
          <div key={category.name}>
            <h3 className="text-sm font-semibold text-gray-400 mb-3">{category.name}</h3>
            <div className="space-y-3">
              {category.symbols.map((symbol, idx) => {
                const impact = getImpactData(symbol)
                
                return (
                  <div 
                    key={symbol}
                    className={`flex items-center justify-between p-3 bg-dark-bg rounded-lg ${impact ? 'hover:bg-border-color/30 cursor-pointer' : 'opacity-60'} transition-colors`}
                    onClick={() => impact && (window.location.href = `/instrument/${symbol}`)}
                  >
                    <div>
                      <div className="font-medium">{category.display[idx]}</div>
                      <div className="text-xs text-gray-400">{symbol}</div>
                    </div>
                    <div className="text-right">
                      {impact ? (
                        <>
                          <div className="font-mono text-sm">
                            {impact.newsCount} news
                          </div>
                          <div className={`flex items-center gap-1 text-sm ${
                            impact.direction === 'up' ? 'text-market-up' :
                            impact.direction === 'down' ? 'text-market-down' :
                            'text-market-neutral'
                          }`}>
                            {impact.direction === 'up' && <TrendingUp className="w-3 h-3" />}
                            {impact.direction === 'down' && <TrendingDown className="w-3 h-3" />}
                            {impact.direction === 'neutral' && <Minus className="w-3 h-3" />}
                            <span>{impact.sentiment > 0 ? '+' : ''}{impact.sentiment.toFixed(1)}</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-gray-500 text-sm">N/A</div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}