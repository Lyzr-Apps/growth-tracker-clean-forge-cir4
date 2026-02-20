'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  FiTrendingUp,
  FiTrendingDown,
  FiSearch,
  FiMail,
  FiChevronDown,
  FiChevronUp,
  FiFilter,
  FiBarChart2,
  FiActivity,
  FiArrowUp,
  FiArrowDown,
  FiCheck,
  FiX,
  FiAlertCircle,
  FiLoader,
  FiSend
} from 'react-icons/fi'

// --- Constants ---
const COORDINATOR_AGENT_ID = '69989580fc075eb63c125d7f'
const EMAIL_AGENT_ID = '6998959fd78da1f9cbad3db3'

const THEME_VARS = {
  '--background': '220 15% 97%',
  '--foreground': '220 20% 15%',
  '--card': '0 0% 100%',
  '--card-foreground': '220 20% 15%',
  '--primary': '220 75% 50%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '220 12% 92%',
  '--secondary-foreground': '220 20% 15%',
  '--muted': '220 10% 90%',
  '--muted-foreground': '220 12% 50%',
  '--accent': '160 65% 40%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 70% 50%',
  '--destructive-foreground': '0 0% 100%',
  '--border': '220 15% 88%',
  '--input': '220 15% 88%',
  '--ring': '220 75% 50%',
  '--radius': '0.125rem',
} as React.CSSProperties

// --- Interfaces ---
interface StockData {
  rank: string
  stock_name: string
  ticker: string
  exchange: string
  sector: string
  market_cap_category: string
  current_price: string
  growth_score: string
  revenue_growth_yoy: string
  eps: string
  eps_trend: string
  pe_ratio: string
  debt_to_equity: string
  roe: string
  roce: string
  week_52_high: string
  week_52_low: string
  position_in_52w_range: string
  ma_trend: string
  volume_trend: string
  momentum_score: string
  growth_narrative: string
}

interface AnalysisResult {
  ranked_stocks: StockData[]
  market_summary: string
  total_stocks_analyzed: string
  analysis_timestamp: string
}

interface EmailResult {
  email_sent: string
  recipient: string
  subject: string
  delivery_status: string
  message: string
}

// --- Sample Data ---
const SAMPLE_STOCKS: StockData[] = [
  {
    rank: '1',
    stock_name: 'Dixon Technologies',
    ticker: 'DIXON',
    exchange: 'NSE',
    sector: 'Manufacturing',
    market_cap_category: 'Mid-Cap',
    current_price: '12,450.75',
    growth_score: '87',
    revenue_growth_yoy: '42.5%',
    eps: '185.20',
    eps_trend: 'Growing',
    pe_ratio: '67.2',
    debt_to_equity: '0.15',
    roe: '22.8%',
    roce: '28.4%',
    week_52_high: '14,200',
    week_52_low: '7,800',
    position_in_52w_range: '72%',
    ma_trend: 'Above 50-DMA and 200-DMA, bullish crossover',
    volume_trend: 'Rising volume on up-days',
    momentum_score: '82',
    growth_narrative: 'Dixon Technologies continues to benefit from the PLI scheme for electronics manufacturing. Strong revenue growth of 42.5% YoY driven by mobile phone and LED TV segments. The company is expanding its component ecosystem, which should further improve margins. Bullish technical setup with price above key moving averages.'
  },
  {
    rank: '2',
    stock_name: 'Deepak Nitrite',
    ticker: 'DEEPAKNTR',
    exchange: 'NSE',
    sector: 'Chemicals',
    market_cap_category: 'Mid-Cap',
    current_price: '2,345.60',
    growth_score: '78',
    revenue_growth_yoy: '28.3%',
    eps: '62.40',
    eps_trend: 'Growing',
    pe_ratio: '37.6',
    debt_to_equity: '0.08',
    roe: '24.1%',
    roce: '30.2%',
    week_52_high: '2,800',
    week_52_low: '1,650',
    position_in_52w_range: '60%',
    ma_trend: 'Above 200-DMA, consolidating near 50-DMA',
    volume_trend: 'Stable with occasional spikes',
    momentum_score: '71',
    growth_narrative: 'Deepak Nitrite is a leading specialty chemicals player benefiting from the China+1 strategy. Phenol-Acetone capacity expansion is on track. Low debt-to-equity ratio provides financial flexibility for future expansion. Technical indicators suggest accumulation phase.'
  },
  {
    rank: '3',
    stock_name: 'Trent Limited',
    ticker: 'TRENT',
    exchange: 'NSE',
    sector: 'FMCG',
    market_cap_category: 'Mid-Cap',
    current_price: '4,890.30',
    growth_score: '74',
    revenue_growth_yoy: '55.2%',
    eps: '28.50',
    eps_trend: 'Growing',
    pe_ratio: '171.6',
    debt_to_equity: '0.32',
    roe: '18.5%',
    roce: '21.7%',
    week_52_high: '5,500',
    week_52_low: '2,100',
    position_in_52w_range: '82%',
    ma_trend: 'Strong uptrend, above all major MAs',
    volume_trend: 'Consistently high volume',
    momentum_score: '88',
    growth_narrative: 'Trent (Zudio, Westside) continues its remarkable retail expansion with 55.2% revenue growth. The Zudio format is scaling rapidly across tier-2 and tier-3 cities. While valuations are stretched at 171x PE, the growth trajectory and market opportunity remain compelling.'
  },
  {
    rank: '4',
    stock_name: 'KPIT Technologies',
    ticker: 'KPITTECH',
    exchange: 'NSE',
    sector: 'IT',
    market_cap_category: 'Mid-Cap',
    current_price: '1,567.80',
    growth_score: '65',
    revenue_growth_yoy: '35.7%',
    eps: '22.10',
    eps_trend: 'Growing',
    pe_ratio: '70.9',
    debt_to_equity: '0.05',
    roe: '27.3%',
    roce: '34.1%',
    week_52_high: '1,900',
    week_52_low: '1,050',
    position_in_52w_range: '61%',
    ma_trend: 'Near 50-DMA, above 200-DMA',
    volume_trend: 'Moderate, declining slightly',
    momentum_score: '58',
    growth_narrative: 'KPIT Technologies is a pure-play automotive tech company benefiting from the EV and ADAS megatrends. Revenue growth of 35.7% driven by T25 client wins. Almost debt-free with superior return ratios. Momentum has cooled after a correction from highs.'
  },
  {
    rank: '5',
    stock_name: 'Central Depository Services',
    ticker: 'CDSL',
    exchange: 'NSE',
    sector: 'Banking',
    market_cap_category: 'Small-Cap',
    current_price: '1,823.45',
    growth_score: '38',
    revenue_growth_yoy: '12.8%',
    eps: '31.20',
    eps_trend: 'Declining',
    pe_ratio: '58.4',
    debt_to_equity: '0.00',
    roe: '32.5%',
    roce: '42.8%',
    week_52_high: '2,400',
    week_52_low: '1,200',
    position_in_52w_range: '52%',
    ma_trend: 'Below 50-DMA, near 200-DMA',
    volume_trend: 'Declining volume',
    momentum_score: '35',
    growth_narrative: 'CDSL is a monopoly-like business in the depository space. Revenue growth has moderated to 12.8% as new demat account additions slow. While long-term structural story remains intact, near-term momentum is weak. EPS trend has turned declining for the current quarter.'
  }
]

const SAMPLE_ANALYSIS: AnalysisResult = {
  ranked_stocks: SAMPLE_STOCKS,
  market_summary: 'The Indian mid-cap and small-cap segments continue to show robust growth with select pockets of opportunity. Manufacturing and Chemicals sectors lead growth driven by PLI incentives and China+1 diversification. Retail and IT sectors show mixed momentum with company-specific drivers. Overall market breadth remains positive with Nifty Midcap 100 outperforming the benchmark by 8.2% YTD.',
  total_stocks_analyzed: '47',
  analysis_timestamp: '2026-02-20T10:30:00Z'
}

// --- Helpers ---
function parseNumeric(val: string | undefined): number {
  if (!val) return 0
  const cleaned = val.replace(/[^0-9.\-]/g, '')
  const num = parseFloat(cleaned)
  return isNaN(num) ? 0 : num
}

function getGrowthScoreColor(score: number): string {
  if (score >= 70) return 'hsl(160,65%,40%)'
  if (score >= 40) return 'hsl(35,80%,50%)'
  return 'hsl(0,70%,50%)'
}

function getGrowthScoreBg(score: number): string {
  if (score >= 70) return 'bg-green-100 text-green-800'
  if (score >= 40) return 'bg-orange-100 text-orange-800'
  return 'bg-red-100 text-red-800'
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function safeParseResult(rawResult: unknown): AnalysisResult | null {
  let data = rawResult
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return null }
  }
  if (!data || typeof data !== 'object') return null
  const obj = data as Record<string, unknown>
  let stocks = obj.ranked_stocks
  if (typeof stocks === 'string') {
    try { stocks = JSON.parse(stocks) } catch { stocks = [] }
  }
  return {
    ranked_stocks: Array.isArray(stocks) ? stocks as StockData[] : [],
    market_summary: typeof obj.market_summary === 'string' ? obj.market_summary : '',
    total_stocks_analyzed: typeof obj.total_stocks_analyzed === 'string' ? obj.total_stocks_analyzed : '0',
    analysis_timestamp: typeof obj.analysis_timestamp === 'string' ? obj.analysis_timestamp : '',
  }
}

// --- Error Boundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Sub-Components ---

function HeaderBar({ timestamp }: { timestamp: string }) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-[hsl(220,15%,88%)] bg-white">
      <div className="flex items-center justify-between px-4 py-2.5 max-w-[1600px] mx-auto">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded bg-[hsl(220,75%,50%)]">
            <FiTrendingUp className="text-white" size={18} />
          </div>
          <h1 className="text-base font-semibold text-[hsl(220,20%,15%)] tracking-tight font-sans">Indian Stock Growth Analyzer</h1>
        </div>
        <div className="flex items-center gap-3 text-xs text-[hsl(220,12%,50%)]">
          {timestamp && (
            <span className="hidden sm:inline">Last updated: {timestamp}</span>
          )}
        </div>
      </div>
    </header>
  )
}

function FilterPanel({
  marketCap,
  setMarketCap,
  sector,
  setSector,
  growthThreshold,
  setGrowthThreshold,
  onAnalyze,
  loading,
  mobileOpen,
  setMobileOpen,
}: {
  marketCap: string
  setMarketCap: (v: string) => void
  sector: string
  setSector: (v: string) => void
  growthThreshold: number
  setGrowthThreshold: (v: number) => void
  onAnalyze: () => void
  loading: boolean
  mobileOpen: boolean
  setMobileOpen: (v: boolean) => void
}) {
  const sectors = ['Auto', 'IT', 'Pharma', 'Banking', 'FMCG', 'Manufacturing', 'Chemicals', 'Others']

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed bottom-20 left-4 z-40 flex items-center gap-1.5 bg-[hsl(220,75%,50%)] text-white px-3 py-2 rounded text-xs font-medium"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <FiFilter size={14} />
        Filters
      </button>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Panel */}
      <aside
        className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:sticky top-[49px] left-0 z-50 lg:z-10 w-72 lg:w-full h-[calc(100vh-49px)] bg-white border-r border-[hsl(220,15%,88%)] transition-transform duration-200 ease-in-out overflow-y-auto`}
      >
        <div className="p-4 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[hsl(220,20%,15%)]">
              <FiFilter size={14} />
              Filters
            </div>
            <button className="lg:hidden text-[hsl(220,12%,50%)]" onClick={() => setMobileOpen(false)}>
              <FiX size={18} />
            </button>
          </div>

          <Separator className="bg-[hsl(220,15%,88%)]" />

          {/* Market Cap */}
          <div className="space-y-2">
            <Label className="text-xs font-medium text-[hsl(220,12%,50%)] uppercase tracking-wide">Market Cap</Label>
            <div className="grid grid-cols-3 gap-1">
              {['Small-Cap', 'Mid-Cap', 'Both'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => setMarketCap(opt)}
                  className={`px-2 py-1.5 text-xs rounded font-medium transition-colors ${marketCap === opt ? 'bg-[hsl(220,75%,50%)] text-white' : 'bg-[hsl(220,12%,92%)] text-[hsl(220,20%,15%)] hover:bg-[hsl(220,10%,85%)]'}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Sector */}
          <div className="space-y-2">
            <Label className="text-xs font-medium text-[hsl(220,12%,50%)] uppercase tracking-wide">Sector</Label>
            <Select value={sector} onValueChange={setSector}>
              <SelectTrigger className="h-8 text-xs border-[hsl(220,15%,88%)]">
                <SelectValue placeholder="All Sectors" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sectors</SelectItem>
                {sectors.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Growth Threshold */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium text-[hsl(220,12%,50%)] uppercase tracking-wide">Min Growth Threshold</Label>
              <span className="text-xs font-semibold text-[hsl(220,75%,50%)]">{growthThreshold}%</span>
            </div>
            <Slider
              value={[growthThreshold]}
              onValueChange={(v) => setGrowthThreshold(v[0])}
              min={0}
              max={100}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-[hsl(220,12%,50%)]">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          <Separator className="bg-[hsl(220,15%,88%)]" />

          {/* Analyze Button */}
          <Button
            onClick={() => {
              onAnalyze()
              setMobileOpen(false)
            }}
            disabled={loading}
            className="w-full h-9 text-sm font-medium bg-[hsl(220,75%,50%)] hover:bg-[hsl(220,75%,45%)] text-white rounded"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <FiLoader className="animate-spin" size={14} />
                Analyzing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <FiSearch size={14} />
                Analyze Stocks
              </span>
            )}
          </Button>
        </div>
      </aside>
    </>
  )
}

function StockCardSkeleton() {
  return (
    <Card className="border border-[hsl(220,15%,88%)] rounded bg-white">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-36 rounded" />
            <Skeleton className="h-3 w-20 rounded" />
          </div>
          <Skeleton className="h-7 w-14 rounded" />
        </div>
        <Skeleton className="h-5 w-24 rounded" />
        <div className="grid grid-cols-4 gap-2">
          <Skeleton className="h-8 rounded" />
          <Skeleton className="h-8 rounded" />
          <Skeleton className="h-8 rounded" />
          <Skeleton className="h-8 rounded" />
        </div>
        <Skeleton className="h-3 w-full rounded" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded" />
          <Skeleton className="h-5 w-20 rounded" />
        </div>
      </CardContent>
    </Card>
  )
}

function WeekRangeBar({ position, low, high }: { position: string; low: string; high: string }) {
  const pct = parseNumeric(position)
  const clampedPct = Math.min(100, Math.max(0, pct))

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px] text-[hsl(220,12%,50%)]">
        <span>{low}</span>
        <span>{high}</span>
      </div>
      <div className="relative h-1.5 bg-[hsl(220,10%,90%)] rounded-full overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{ width: `${clampedPct}%`, backgroundColor: getGrowthScoreColor(clampedPct) }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 border-white"
          style={{ left: `calc(${clampedPct}% - 5px)`, backgroundColor: getGrowthScoreColor(clampedPct) }}
        />
      </div>
      <div className="text-[10px] text-[hsl(220,12%,50%)] text-center">{position} of 52W range</div>
    </div>
  )
}

function MetricCell({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="bg-[hsl(220,15%,97%)] rounded px-2 py-1.5 text-center">
      <div className="text-[10px] text-[hsl(220,12%,50%)] mb-0.5">{label}</div>
      <div className="text-xs font-semibold text-[hsl(220,20%,15%)] flex items-center justify-center gap-0.5">
        {icon}
        {value || '--'}
      </div>
    </div>
  )
}

function StockCard({ stock, isExpanded, onToggle }: { stock: StockData; isExpanded: boolean; onToggle: () => void }) {
  const growthScore = parseNumeric(stock.growth_score)
  const momentumScore = parseNumeric(stock.momentum_score)
  const isEpsGrowing = (stock.eps_trend ?? '').toLowerCase().includes('grow')

  return (
    <Card className="border border-[hsl(220,15%,88%)] rounded bg-white hover:border-[hsl(220,75%,50%)] transition-colors cursor-pointer" onClick={onToggle}>
      <CardContent className="p-4 space-y-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)] truncate">{stock.stock_name ?? 'Unknown'}</h3>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 rounded font-medium border-[hsl(220,15%,88%)]">
                {stock.exchange ?? ''}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-[hsl(220,12%,50%)]">{stock.ticker ?? ''}</span>
              <span className="text-[10px] text-[hsl(220,12%,50%)]">{stock.sector ?? ''}</span>
              <span className="text-[10px] text-[hsl(220,12%,50%)]">{stock.market_cap_category ?? ''}</span>
            </div>
          </div>
          <div className={`flex-shrink-0 px-2.5 py-1 rounded text-xs font-bold ${getGrowthScoreBg(growthScore)}`}>
            {stock.growth_score ?? '--'}
          </div>
        </div>

        {/* Price */}
        <div className="text-lg font-bold text-[hsl(220,20%,15%)]">
          INR {stock.current_price ?? '--'}
        </div>

        {/* Key Metrics Row */}
        <div className="grid grid-cols-4 gap-1.5">
          <MetricCell label="Rev Growth" value={stock.revenue_growth_yoy ?? '--'} />
          <MetricCell
            label="EPS"
            value={stock.eps ?? '--'}
            icon={isEpsGrowing ? <FiArrowUp size={10} style={{ color: 'hsl(160,65%,40%)' }} /> : <FiArrowDown size={10} style={{ color: 'hsl(0,70%,50%)' }} />}
          />
          <MetricCell label="P/E" value={stock.pe_ratio ?? '--'} />
          <MetricCell label="ROE" value={stock.roe ?? '--'} />
        </div>

        {/* Momentum Row */}
        <div className="flex items-center gap-3 text-[11px]">
          <div className="flex items-center gap-1 text-[hsl(220,12%,50%)]">
            <FiActivity size={11} />
            <span>Momentum: </span>
            <span className="font-semibold" style={{ color: getGrowthScoreColor(momentumScore) }}>{stock.momentum_score ?? '--'}</span>
          </div>
          <div className="flex items-center gap-1 text-[hsl(220,12%,50%)]">
            <FiBarChart2 size={11} />
            <span className="truncate max-w-[120px]">{stock.volume_trend ?? '--'}</span>
          </div>
          <div className="flex items-center gap-1 text-[hsl(220,12%,50%)]">
            {(stock.ma_trend ?? '').toLowerCase().includes('above') || (stock.ma_trend ?? '').toLowerCase().includes('bullish')
              ? <FiTrendingUp size={11} style={{ color: 'hsl(160,65%,40%)' }} />
              : <FiTrendingDown size={11} style={{ color: 'hsl(0,70%,50%)' }} />
            }
            <span className="truncate max-w-[80px]">MA</span>
          </div>
        </div>

        {/* 52 Week Range */}
        <WeekRangeBar position={stock.position_in_52w_range ?? '0'} low={stock.week_52_low ?? '--'} high={stock.week_52_high ?? '--'} />

        {/* Expand indicator */}
        <div className="flex items-center justify-center text-[hsl(220,12%,50%)]">
          {isExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
        </div>

        {/* Expanded Detail */}
        {isExpanded && (
          <div className="space-y-3 pt-2 border-t border-[hsl(220,15%,88%)]" onClick={(e) => e.stopPropagation()}>
            {/* Full Financial Breakdown */}
            <div>
              <h4 className="text-xs font-semibold text-[hsl(220,20%,15%)] mb-2 flex items-center gap-1">
                <FiBarChart2 size={12} />
                Financial Breakdown
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div className="bg-[hsl(220,15%,97%)] rounded px-2 py-1.5">
                  <div className="text-[10px] text-[hsl(220,12%,50%)]">Debt/Equity</div>
                  <div className="text-xs font-semibold">{stock.debt_to_equity ?? '--'}</div>
                </div>
                <div className="bg-[hsl(220,15%,97%)] rounded px-2 py-1.5">
                  <div className="text-[10px] text-[hsl(220,12%,50%)]">ROCE</div>
                  <div className="text-xs font-semibold">{stock.roce ?? '--'}</div>
                </div>
                <div className="bg-[hsl(220,15%,97%)] rounded px-2 py-1.5">
                  <div className="text-[10px] text-[hsl(220,12%,50%)]">ROE</div>
                  <div className="text-xs font-semibold">{stock.roe ?? '--'}</div>
                </div>
                <div className="bg-[hsl(220,15%,97%)] rounded px-2 py-1.5">
                  <div className="text-[10px] text-[hsl(220,12%,50%)]">P/E Ratio</div>
                  <div className="text-xs font-semibold">{stock.pe_ratio ?? '--'}</div>
                </div>
                <div className="bg-[hsl(220,15%,97%)] rounded px-2 py-1.5">
                  <div className="text-[10px] text-[hsl(220,12%,50%)]">EPS</div>
                  <div className="text-xs font-semibold">{stock.eps ?? '--'}</div>
                </div>
                <div className="bg-[hsl(220,15%,97%)] rounded px-2 py-1.5">
                  <div className="text-[10px] text-[hsl(220,12%,50%)]">EPS Trend</div>
                  <div className="text-xs font-semibold flex items-center gap-1">
                    {isEpsGrowing
                      ? <FiTrendingUp size={10} style={{ color: 'hsl(160,65%,40%)' }} />
                      : <FiTrendingDown size={10} style={{ color: 'hsl(0,70%,50%)' }} />
                    }
                    {stock.eps_trend ?? '--'}
                  </div>
                </div>
              </div>
            </div>

            {/* Momentum Details */}
            <div>
              <h4 className="text-xs font-semibold text-[hsl(220,20%,15%)] mb-2 flex items-center gap-1">
                <FiActivity size={12} />
                Momentum Details
              </h4>
              <div className="space-y-1.5 text-xs text-[hsl(220,20%,15%)]">
                <div className="flex items-start gap-2">
                  <span className="text-[hsl(220,12%,50%)] min-w-[80px]">MA Trend:</span>
                  <span>{stock.ma_trend ?? '--'}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-[hsl(220,12%,50%)] min-w-[80px]">Volume:</span>
                  <span>{stock.volume_trend ?? '--'}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-[hsl(220,12%,50%)] min-w-[80px]">Momentum:</span>
                  <span className="font-semibold" style={{ color: getGrowthScoreColor(momentumScore) }}>{stock.momentum_score ?? '--'}</span>
                </div>
              </div>
            </div>

            {/* Growth Narrative */}
            <div>
              <h4 className="text-xs font-semibold text-[hsl(220,20%,15%)] mb-1 flex items-center gap-1">
                <FiTrendingUp size={12} />
                Growth Narrative
              </h4>
              <div className="text-xs text-[hsl(220,20%,15%)] leading-relaxed bg-[hsl(220,15%,97%)] rounded p-2.5">
                {renderMarkdown(stock.growth_narrative ?? '')}
              </div>
            </div>

            {/* Sector & Rank */}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-[10px] rounded border-[hsl(220,15%,88%)]">Rank #{stock.rank ?? '--'}</Badge>
              <Badge variant="outline" className="text-[10px] rounded border-[hsl(220,15%,88%)]">{stock.sector ?? '--'}</Badge>
              <Badge variant="outline" className="text-[10px] rounded border-[hsl(220,15%,88%)]">{stock.market_cap_category ?? '--'}</Badge>
              <Badge variant="outline" className="text-[10px] rounded border-[hsl(220,15%,88%)]">{stock.exchange ?? '--'}</Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-[hsl(220,12%,92%)] flex items-center justify-center mb-4">
        <FiBarChart2 size={28} className="text-[hsl(220,12%,50%)]" />
      </div>
      <h3 className="text-base font-semibold text-[hsl(220,20%,15%)] mb-1">No Analysis Yet</h3>
      <p className="text-sm text-[hsl(220,12%,50%)] max-w-sm">
        Configure your filters on the left panel and click "Analyze Stocks" to discover high-growth Indian stocks.
      </p>
    </div>
  )
}

function MarketSummaryCard({ summary, totalAnalyzed }: { summary: string; totalAnalyzed: string }) {
  if (!summary) return null
  return (
    <Card className="border border-[hsl(220,15%,88%)] rounded bg-white mb-4">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <FiBarChart2 size={14} className="text-[hsl(220,75%,50%)]" />
          <h3 className="text-sm font-semibold text-[hsl(220,20%,15%)]">Market Summary</h3>
          {totalAnalyzed && (
            <Badge variant="secondary" className="text-[10px] rounded ml-auto">{totalAnalyzed} stocks analyzed</Badge>
          )}
        </div>
        <div className="text-xs text-[hsl(220,20%,15%)] leading-relaxed">
          {renderMarkdown(summary)}
        </div>
      </CardContent>
    </Card>
  )
}

function AgentStatusPanel({ activeAgentId, analysisLoading, emailLoading }: { activeAgentId: string | null; analysisLoading: boolean; emailLoading: boolean }) {
  const agents = [
    { id: COORDINATOR_AGENT_ID, name: 'Stock Analysis Coordinator', desc: 'Coordinates sub-agents for ranked growth analysis', type: 'Manager' },
    { id: EMAIL_AGENT_ID, name: 'Email Digest Agent', desc: 'Sends formatted email digest via Gmail', type: 'Independent' },
  ]

  return (
    <Card className="border border-[hsl(220,15%,88%)] rounded bg-white mt-4">
      <CardContent className="p-3">
        <h4 className="text-xs font-semibold text-[hsl(220,12%,50%)] uppercase tracking-wide mb-2">Agent Status</h4>
        <div className="space-y-1.5">
          {agents.map((agent) => {
            const isActive = activeAgentId === agent.id
            return (
              <div key={agent.id} className="flex items-center gap-2 text-xs">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${isActive ? 'bg-[hsl(160,65%,40%)] animate-pulse' : 'bg-[hsl(220,10%,90%)]'}`} />
                <span className={`font-medium ${isActive ? 'text-[hsl(220,20%,15%)]' : 'text-[hsl(220,12%,50%)]'}`}>{agent.name}</span>
                <span className="text-[10px] text-[hsl(220,12%,50%)]">({agent.type})</span>
                {isActive && <FiLoader size={10} className="animate-spin text-[hsl(220,75%,50%)] ml-auto" />}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// --- Main Page ---
export default function Page() {
  // Filter state
  const [marketCap, setMarketCap] = useState('Both')
  const [sector, setSector] = useState('all')
  const [growthThreshold, setGrowthThreshold] = useState(20)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  // Analysis state
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState<string | null>(null)

  // Sort state
  const [sortBy, setSortBy] = useState('growth_score')

  // Expanded card state
  const [expandedCard, setExpandedCard] = useState<string | null>(null)

  // Email state
  const [recipientEmail, setRecipientEmail] = useState('')
  const [emailLoading, setEmailLoading] = useState(false)
  const [emailStatus, setEmailStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Active agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Timestamp
  const [displayTimestamp, setDisplayTimestamp] = useState('')

  useEffect(() => {
    if (analysisResult?.analysis_timestamp) {
      setDisplayTimestamp(analysisResult.analysis_timestamp)
    }
  }, [analysisResult?.analysis_timestamp])

  // Current data source
  const currentData: AnalysisResult | null = showSampleData ? SAMPLE_ANALYSIS : analysisResult

  // Sorted stocks
  const sortedStocks = React.useMemo(() => {
    const stocks = Array.isArray(currentData?.ranked_stocks) ? [...currentData.ranked_stocks] : []
    stocks.sort((a, b) => {
      switch (sortBy) {
        case 'growth_score':
          return parseNumeric(b.growth_score) - parseNumeric(a.growth_score)
        case 'momentum_score':
          return parseNumeric(b.momentum_score) - parseNumeric(a.momentum_score)
        case 'pe_ratio':
          return parseNumeric(a.pe_ratio) - parseNumeric(b.pe_ratio)
        case 'revenue_growth':
          return parseNumeric(b.revenue_growth_yoy) - parseNumeric(a.revenue_growth_yoy)
        default:
          return 0
      }
    })
    return stocks
  }, [currentData, sortBy])

  // Handlers
  const handleAnalyze = useCallback(async () => {
    setAnalysisLoading(true)
    setAnalysisError(null)
    setActiveAgentId(COORDINATOR_AGENT_ID)
    setExpandedCard(null)
    setShowSampleData(false)

    try {
      const marketCapFilter = marketCap === 'Both' ? 'small-cap and mid-cap' : marketCap.toLowerCase()
      const sectorFilter = sector !== 'all' ? sector : ''
      const message = `Analyze Indian ${marketCapFilter} stocks${sectorFilter ? ` in the ${sectorFilter} sector` : ''} with minimum growth threshold of ${growthThreshold}%. Identify the top growing stocks with comprehensive financial metrics and momentum analysis. Focus on stocks listed on NSE and BSE with consistent growth patterns.`

      const result = await callAIAgent(message, COORDINATOR_AGENT_ID)

      if (result.success) {
        const parsed = safeParseResult(result?.response?.result)
        if (parsed && Array.isArray(parsed.ranked_stocks) && parsed.ranked_stocks.length > 0) {
          setAnalysisResult(parsed)
        } else {
          setAnalysisError('Analysis completed but returned no stock data. Try different filters.')
          setAnalysisResult(parsed)
        }
      } else {
        setAnalysisError(result?.error ?? result?.response?.message ?? 'Analysis failed. Please try again.')
      }
    } catch (err) {
      setAnalysisError('Network error. Please check your connection and try again.')
    } finally {
      setAnalysisLoading(false)
      setActiveAgentId(null)
    }
  }, [marketCap, sector, growthThreshold])

  const handleSendDigest = useCallback(async () => {
    if (!isValidEmail(recipientEmail)) return
    if (!currentData || !Array.isArray(currentData.ranked_stocks) || currentData.ranked_stocks.length === 0) return

    setEmailLoading(true)
    setEmailStatus(null)
    setActiveAgentId(EMAIL_AGENT_ID)

    try {
      const today = new Date()
      const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

      const message = `Send a stock analysis digest email to ${recipientEmail}.

Subject: Indian Stock Growth Digest - ${dateStr}

Here is the analysis data to include in the email:
${JSON.stringify(currentData)}

Format this as a professional HTML email with the top stocks, their growth scores, key metrics, and momentum signals. Include a disclaimer that this is AI-generated analysis for informational purposes only.`

      const result = await callAIAgent(message, EMAIL_AGENT_ID)

      if (result.success) {
        const emailData = result?.response?.result as Partial<EmailResult> | undefined
        setEmailStatus({
          type: 'success',
          message: emailData?.message ?? `Digest sent successfully to ${recipientEmail}`
        })
        setRecipientEmail('')
      } else {
        setEmailStatus({
          type: 'error',
          message: result?.error ?? 'Failed to send email. Please try again.'
        })
      }
    } catch (err) {
      setEmailStatus({
        type: 'error',
        message: 'Network error sending email. Please try again.'
      })
    } finally {
      setEmailLoading(false)
      setActiveAgentId(null)
    }
  }, [recipientEmail, currentData])

  const hasResults = Array.isArray(currentData?.ranked_stocks) && currentData.ranked_stocks.length > 0

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-[hsl(220,15%,97%)] text-[hsl(220,20%,15%)] font-sans">
        {/* Header */}
        <HeaderBar timestamp={showSampleData ? 'Sample Data Mode' : displayTimestamp} />

        {/* Main Layout */}
        <div className="flex max-w-[1600px] mx-auto">
          {/* Left Filter Panel - Desktop: sticky, Mobile: overlay */}
          <div className="hidden lg:block w-[20%] min-w-[240px] max-w-[280px] flex-shrink-0">
            <FilterPanel
              marketCap={marketCap}
              setMarketCap={setMarketCap}
              sector={sector}
              setSector={setSector}
              growthThreshold={growthThreshold}
              setGrowthThreshold={setGrowthThreshold}
              onAnalyze={handleAnalyze}
              loading={analysisLoading}
              mobileOpen={false}
              setMobileOpen={() => {}}
            />
          </div>

          {/* Mobile Filter Panel */}
          <div className="lg:hidden">
            <FilterPanel
              marketCap={marketCap}
              setMarketCap={setMarketCap}
              sector={sector}
              setSector={setSector}
              growthThreshold={growthThreshold}
              setGrowthThreshold={setGrowthThreshold}
              onAnalyze={handleAnalyze}
              loading={analysisLoading}
              mobileOpen={mobileFilterOpen}
              setMobileOpen={setMobileFilterOpen}
            />
          </div>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0 pb-20">
            <div className="p-4 lg:p-5">
              {/* Top Bar: Sample toggle + sort + count */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  {/* Mobile analyze button */}
                  <Button
                    onClick={handleAnalyze}
                    disabled={analysisLoading}
                    className="lg:hidden h-8 text-xs bg-[hsl(220,75%,50%)] hover:bg-[hsl(220,75%,45%)] text-white rounded"
                  >
                    {analysisLoading ? (
                      <span className="flex items-center gap-1"><FiLoader className="animate-spin" size={12} />Analyzing</span>
                    ) : (
                      <span className="flex items-center gap-1"><FiSearch size={12} />Analyze</span>
                    )}
                  </Button>

                  {hasResults && (
                    <span className="text-xs text-[hsl(220,12%,50%)]">
                      {sortedStocks.length} stock{sortedStocks.length !== 1 ? 's' : ''} found
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {/* Sample Data Toggle */}
                  <div className="flex items-center gap-2">
                    <Label htmlFor="sample-toggle" className="text-xs text-[hsl(220,12%,50%)] cursor-pointer">Sample Data</Label>
                    <Switch
                      id="sample-toggle"
                      checked={showSampleData}
                      onCheckedChange={setShowSampleData}
                    />
                  </div>

                  {/* Sort */}
                  {hasResults && (
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="h-7 w-[160px] text-xs border-[hsl(220,15%,88%)] bg-white rounded">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="growth_score">Growth Score</SelectItem>
                        <SelectItem value="momentum_score">Momentum Score</SelectItem>
                        <SelectItem value="pe_ratio">P/E Ratio (Low)</SelectItem>
                        <SelectItem value="revenue_growth">Revenue Growth</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              {/* Error State */}
              {analysisError && (
                <Card className="border border-[hsl(0,70%,90%)] rounded bg-red-50 mb-4">
                  <CardContent className="p-3 flex items-start gap-2">
                    <FiAlertCircle size={16} className="text-[hsl(0,70%,50%)] flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs text-[hsl(0,70%,40%)]">{analysisError}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleAnalyze}
                        className="mt-2 h-7 text-xs rounded"
                      >
                        Retry Analysis
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Market Summary */}
              {hasResults && (
                <MarketSummaryCard
                  summary={currentData?.market_summary ?? ''}
                  totalAnalyzed={currentData?.total_stocks_analyzed ?? ''}
                />
              )}

              {/* Loading Skeletons */}
              {analysisLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <StockCardSkeleton key={i} />
                  ))}
                </div>
              )}

              {/* Stock Cards Grid */}
              {!analysisLoading && hasResults && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {sortedStocks.map((stock, idx) => {
                    const key = `${stock.ticker ?? ''}-${stock.rank ?? idx}`
                    return (
                      <StockCard
                        key={key}
                        stock={stock}
                        isExpanded={expandedCard === key}
                        onToggle={() => setExpandedCard(expandedCard === key ? null : key)}
                      />
                    )
                  })}
                </div>
              )}

              {/* Empty State */}
              {!analysisLoading && !hasResults && !analysisError && (
                <EmptyState />
              )}

              {/* Agent Status */}
              <AgentStatusPanel
                activeAgentId={activeAgentId}
                analysisLoading={analysisLoading}
                emailLoading={emailLoading}
              />
            </div>
          </main>
        </div>

        {/* Bottom Email Digest Bar */}
        {hasResults && (
          <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[hsl(220,15%,88%)] bg-white">
            <div className="max-w-[1600px] mx-auto px-4 py-2.5 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs text-[hsl(220,12%,50%)]">
                <FiMail size={14} className="text-[hsl(220,75%,50%)]" />
                <span className="hidden sm:inline font-medium">Send Digest:</span>
              </div>
              <div className="flex-1 min-w-[200px] max-w-md">
                <Input
                  type="email"
                  placeholder="recipient@email.com"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="h-8 text-xs border-[hsl(220,15%,88%)] rounded"
                />
              </div>
              <Button
                onClick={handleSendDigest}
                disabled={emailLoading || !isValidEmail(recipientEmail)}
                className="h-8 text-xs bg-[hsl(220,75%,50%)] hover:bg-[hsl(220,75%,45%)] text-white rounded px-4"
              >
                {emailLoading ? (
                  <span className="flex items-center gap-1.5">
                    <FiLoader className="animate-spin" size={12} />
                    Sending...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <FiSend size={12} />
                    Send Digest
                  </span>
                )}
              </Button>

              {/* Inline email status */}
              {emailStatus && (
                <div className={`flex items-center gap-1.5 text-xs ${emailStatus.type === 'success' ? 'text-[hsl(160,65%,40%)]' : 'text-[hsl(0,70%,50%)]'}`}>
                  {emailStatus.type === 'success' ? <FiCheck size={14} /> : <FiAlertCircle size={14} />}
                  <span className="max-w-[250px] truncate">{emailStatus.message}</span>
                  <button onClick={() => setEmailStatus(null)} className="text-[hsl(220,12%,50%)] hover:text-[hsl(220,20%,15%)]">
                    <FiX size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
