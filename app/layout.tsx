import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers/Providers'
import { Header } from '@/components/layout/Header'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'NewsAlpha - Institutional Financial Intelligence',
  description: 'Real-time geopolitics, politics, and finance news with market impact analysis',
  keywords: 'financial news, market impact, trading, forex, stocks, crypto',
  authors: [{ name: 'NewsAlpha Team' }],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-dark-bg text-white`}>
        <Providers>
          <Header />
          <main className="min-h-screen pt-16">
            {children}
          </main>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#14141A',
                color: '#fff',
                border: '1px solid #2A2A32',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}