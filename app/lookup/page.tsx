'use client'

import { useState } from 'react'
import { Search, Loader2, FileText, TrendingUp, TrendingDown } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LookupPage() {
  const [url, setUrl] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url) {
      toast.error('Please enter a URL')
      return
    }

    setAnalyzing(true)
    setResult(null)
    
    // Simulate analysis
    setTimeout(() => {
      setResult({
        title: 'Federal Reserve Signals Policy Shift',
        source: 'Bloomberg',
        sentiment: 'positive',
        impact: 'high',
        summary: 'The Federal Reserve indicated a potential shift in monetary policy, suggesting rate cuts could come sooner than expected.',
        keyPoints: [
          'Fed signals potential rate cuts in 2024',
          'Inflation showing signs of cooling',
          'Markets pricing in 75bps of cuts',
          'Dollar weakens on dovish signals'
        ],
        affectedAssets: [
          { symbol: 'ES=F', name: 'S&P 500', impact: 0.8, direction: 'up' },
          { symbol: 'EURUSD', name: 'EUR/USD', impact: 0.6, direction: 'up' },
          { symbol: 'GC=F', name: 'Gold', impact: 0.5, direction: 'up' },
          { symbol: 'DXY', name: 'Dollar Index', impact: -0.7, direction: 'down' }
        ]
      })
      setAnalyzing(false)
      toast.success('Analysis complete!')
    }, 2000)
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="bg-card-bg border border-border-color rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-2">URL Analyzer</h1>
        <p className="text-gray-400 mb-6">
          Paste any news article URL to get instant market impact analysis
        </p>
        
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="flex gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.bloomberg.com/news/articles/..."
              className="flex-1 px-4 py-3 bg-dark-bg border border-border-color rounded-lg focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={analyzing}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Analyze
                </>
              )}
            </button>
          </div>
        </form>
        
        {result && (
          <div className="mt-8 space-y-6">
            <div className="border-t border-border-color pt-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold mb-2">{result.title}</h2>
                  <div className="text-sm text-gray-400">{result.source}</div>
                </div>
                <div className="flex gap-2">
                  <div className="px-3 py-1 bg-card-bg rounded-full">
                    <span className={`font-semibold ${
                      result.sentiment === 'positive' ? 'text-market-up' :
                      result.sentiment === 'negative' ? 'text-market-down' :
                      'text-market-neutral'
                    }`}>
                      {result.sentiment.toUpperCase()}
                    </span>
                  </div>
                  <div className="px-3 py-1 bg-card-bg rounded-full">
                    <span className={`font-semibold ${
                      result.impact === 'high' ? 'text-red-400' :
                      result.impact === 'medium' ? 'text-orange-400' :
                      'text-yellow-400'
                    }`}>
                      {result.impact.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-300 mb-6">{result.summary}</p>
              
              <h3 className="font-bold mb-3">Key Points</h3>
              <ul className="list-disc list-inside space-y-2 mb-6 text-gray-300">
                {result.keyPoints.map((point: string, idx: number) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
              
              <h3 className="font-bold mb-3">Affected Assets</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.affectedAssets.map((asset: any) => (
                  <div
                    key={asset.symbol}
                    className="flex items-center justify-between p-3 bg-dark-bg rounded-lg cursor-pointer hover:bg-border-color/50 transition-colors"
                    onClick={() => window.location.href = `/instrument/${asset.symbol}`}
                  >
                    <div>
                      <div className="font-medium">{asset.name}</div>
                      <div className="text-xs text-gray-400">{asset.symbol}</div>
                    </div>
                    <div className={`flex items-center gap-1 ${
                      asset.direction === 'up' ? 'text-market-up' : 'text-market-down'
                    }`}>
                      {asset.direction === 'up' ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      <span>{asset.impact > 0 ? '+' : ''}{asset.impact}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}