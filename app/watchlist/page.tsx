'use client'

import { useState } from 'react'
import { useMarketStore } from '@/store/marketStore'
import { Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react'
import toast from 'react-hot-toast'

function formatNumber(num: number): string {
  return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

export default function WatchlistPage() {
  const { marketData } = useMarketStore()
  const [watchlist, setWatchlist] = useState(['ES=F', 'EURUSD', 'GC=F', 'BTCUSD'])
  const [newSymbol, setNewSymbol] = useState('')

  const addToWatchlist = () => {
    if (!newSymbol) return
    if (watchlist.includes(newSymbol.toUpperCase())) {
      toast.error('Symbol already in watchlist')
      return
    }
    setWatchlist([...watchlist, newSymbol.toUpperCase()])
    setNewSymbol('')
    toast.success('Added to watchlist')
  }

  const removeFromWatchlist = (symbol: string) => {
    setWatchlist(watchlist.filter(s => s !== symbol))
    toast.success('Removed from watchlist')
  }

  const getInstrumentData = (symbol: string) => {
    return marketData.find(d => d.symbol === symbol)
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="bg-card-bg border border-border-color rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-6">My Watchlist</h1>
        
        {/* Add Symbol */}
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            placeholder="Enter symbol (e.g., AAPL, EURUSD)"
            className="flex-1 px-4 py-2 bg-dark-bg border border-border-color rounded-lg focus:outline-none focus:border-blue-500"
            onKeyPress={(e) => e.key === 'Enter' && addToWatchlist()}
          />
          <button
            onClick={addToWatchlist}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
        
        {/* Watchlist Items */}
        <div className="space-y-3">
          {watchlist.map(symbol => {
            const data = getInstrumentData(symbol)
            return (
              <div
                key={symbol}
                className="flex items-center justify-between p-4 bg-dark-bg rounded-lg hover:bg-border-color/30 transition-colors"
              >
                <div className="flex-1 cursor-pointer" onClick={() => window.location.href = `/instrument/${symbol}`}>
                  <div className="font-medium">{symbol}</div>
                  {data && (
                    <div className="text-xs text-gray-400">
                      Vol: {formatNumber(data.volume)}
                    </div>
                  )}
                </div>
                
                {data && (
                  <div className="text-right mr-4">
                    <div className="font-mono">
                      {symbol.includes('USD') ? data.price.toFixed(4) : data.price.toFixed(2)}
                    </div>
                    <div className={`flex items-center gap-1 text-sm ${
                      data.changePercent > 0 ? 'text-market-up' : 'text-market-down'
                    }`}>
                      {data.changePercent > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      <span>{data.changePercent > 0 ? '+' : ''}{data.changePercent.toFixed(2)}%</span>
                    </div>
                  </div>
                )}
                
                <button
                  onClick={() => removeFromWatchlist(symbol)}
                  className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )
          })}
        </div>
        
        {watchlist.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            Your watchlist is empty. Add symbols to track them.
          </div>
        )}
      </div>
    </div>
  )
}