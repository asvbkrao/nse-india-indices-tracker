import React, { useState } from 'react';
import {
  Activity,
  Zap,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Flame,
  ShieldAlert,
  Compass,
  Bot,
  Sliders,
  ChevronRight,
  Star,
  Layers,
  Gauge,
  BarChart2,
  Info,
} from 'lucide-react';
import { MarketStatus, MarketRegimeType, StockQuote } from '../types';
import { MARKET_REGIMES_DATA } from '../data/mockNSEData';

interface MarketStatusHubProps {
  marketStatus: MarketStatus;
  stocks: StockQuote[];
  watchlist: string[];
  onToggleWatchlist: (symbol: string) => void;
  onSelectStock: (symbol: string) => void;
  onOpenAIAnalyst: (prompt?: string) => void;
  onRegimeChange?: (regime: MarketRegimeType) => void;
}

export const MarketStatusHub: React.FC<MarketStatusHubProps> = ({
  marketStatus,
  stocks,
  watchlist,
  onToggleWatchlist,
  onSelectStock,
  onOpenAIAnalyst,
  onRegimeChange,
}) => {
  const [volatilityFilter, setVolatilityFilter] = useState<'all' | 'extreme-beta' | 'wide-range' | 'large-cap'>('all');
  const [activeTab, setActiveTab] = useState<'regime' | 'volatile-stocks'>('regime');

  // Compute or filter high-volatility stocks
  const volatileStocks = stocks
    .filter((s) => {
      const isHighBeta = (s.beta || 1) >= 1.5;
      const isWideRange = (s.intradayRangePercent || 0) >= 3.5;
      const isVolatileRank = s.volatilityRank === 'Extreme' || s.volatilityRank === 'High';
      return isHighBeta || isWideRange || isVolatileRank;
    })
    .sort((a, b) => (b.intradayRangePercent || 0) - (a.intradayRangePercent || 0));

  const filteredVolatileStocks = volatileStocks.filter((s) => {
    if (volatilityFilter === 'extreme-beta') {
      return (s.beta || 0) >= 2.0;
    }
    if (volatilityFilter === 'wide-range') {
      return (s.intradayRangePercent || 0) >= 5.0;
    }
    if (volatilityFilter === 'large-cap') {
      return s.isNifty50;
    }
    return true;
  });

  const totalAdvDec = marketStatus.advances + marketStatus.declines + marketStatus.unchanged;
  const advancePercent = Math.round((marketStatus.advances / totalAdvDec) * 100);

  // Status color styles
  const getRegimeColorClass = (regime: MarketRegimeType) => {
    switch (regime) {
      case 'Sideways':
        return {
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/30',
          text: 'text-amber-300',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          icon: Compass,
        };
      case 'Flat':
        return {
          bg: 'bg-slate-500/10',
          border: 'border-slate-500/30',
          text: 'text-slate-300',
          badge: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
          icon: Sliders,
        };
      case 'High Volatility':
        return {
          bg: 'bg-purple-500/10',
          border: 'border-purple-500/30',
          text: 'text-purple-300',
          badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
          icon: ShieldAlert,
        };
      case 'Trending Bullish':
        return {
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
          text: 'text-emerald-300',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          icon: TrendingUp,
        };
      case 'Trending Bearish':
        return {
          bg: 'bg-rose-500/10',
          border: 'border-rose-500/30',
          text: 'text-rose-300',
          badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
          icon: TrendingDown,
        };
      default:
        return {
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/30',
          text: 'text-blue-300',
          badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
          icon: Activity,
        };
    }
  };

  const currentRegimeMeta = getRegimeColorClass(marketStatus.marketRegime);
  const RegimeIcon = currentRegimeMeta.icon;

  const regimePresets: { id: MarketRegimeType; label: string; desc: string }[] = [
    { id: 'Sideways', label: 'Sideways', desc: 'Rangebound ±0.3%, Theta Decay' },
    { id: 'Flat', label: 'Flat', desc: 'Compression ±0.1%, Low Volume' },
    { id: 'High Volatility', label: 'High Volatility', desc: 'India VIX Spikes, 250+ pt Swings' },
    { id: 'Trending Bullish', label: 'Bullish Trend', desc: 'Higher Highs, Strong Breadth' },
    { id: 'Trending Bearish', label: 'Bearish Trend', desc: 'Lower Lows, Long Unwinding' },
  ];

  return (
    <div className="bg-slate-900/90 backdrop-blur-xl border border-white/15 rounded-3xl p-6 shadow-2xl space-y-6 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Section: Market Status Banner & Regime Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5 relative z-10">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 bg-blue-500/15 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-full text-xs font-semibold">
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              NSE Live Market Status & Regime
            </span>

            {/* Active Status Badge */}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${currentRegimeMeta.badge}`}
            >
              <RegimeIcon className="w-3.5 h-3.5" />
              {marketStatus.regimeBadge || marketStatus.marketRegime}
            </span>

            <span className="text-xs text-slate-400 font-mono">
              Session: <strong className="text-white">{marketStatus.marketState}</strong> ({marketStatus.tradeDate})
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            Market Status: <span className={currentRegimeMeta.text}>{marketStatus.marketRegime}</span>
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            {marketStatus.regimeDescription}
          </p>
        </div>

        {/* Interactive Regime Switcher / Simulator */}
        <div className="space-y-1.5 shrink-0">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>Market Regime Condition:</span>
            <span className="text-xs text-indigo-400 flex items-center gap-1">
              <Sliders className="w-3 h-3" /> Live Simulator
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 bg-slate-950/80 p-1.5 rounded-2xl border border-white/10">
            {regimePresets.map((preset) => {
              const isSelected = marketStatus.marketRegime === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => onRegimeChange && onRegimeChange(preset.id)}
                  title={preset.desc}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/40 border border-blue-400/40'
                      : 'text-slate-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Market Status Vital Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 relative z-10">
        {/* 1. India VIX */}
        <div className="bg-slate-950/70 border border-white/10 hover:border-purple-500/40 rounded-2xl p-3.5 space-y-1.5 shadow-md transition group">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-purple-400" /> India VIX
            </span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                marketStatus.indiaVix.value > 16
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : marketStatus.indiaVix.value < 13
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}
            >
              {marketStatus.indiaVix.status}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-white">
              {marketStatus.indiaVix.value}
            </span>
            <span
              className={`text-xs font-mono font-semibold ${
                marketStatus.indiaVix.change >= 0 ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {marketStatus.indiaVix.change >= 0 ? '+' : ''}
              {marketStatus.indiaVix.change} ({marketStatus.indiaVix.pChange}%)
            </span>
          </div>
          <div className="text-[10px] text-slate-400">
            {marketStatus.indiaVix.value < 13
              ? 'Low volatility (Theta decay favorable)'
              : marketStatus.indiaVix.value > 16
              ? 'High volatility (Elevated risk & IV)'
              : 'Moderate volatility levels'}
          </div>
        </div>

        {/* 2. Intraday NIFTY Range */}
        <div className="bg-slate-950/70 border border-white/10 hover:border-blue-500/40 rounded-2xl p-3.5 space-y-1.5 shadow-md transition group">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="flex items-center gap-1">
              <BarChart2 className="w-3.5 h-3.5 text-blue-400" /> Nifty Range
            </span>
            <span className="text-[10px] font-mono text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
              {marketStatus.niftyRange.status}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-white">
              {marketStatus.niftyRange.rangePoints} pts
            </span>
            <span className="text-xs font-mono font-semibold text-slate-300">
              {marketStatus.niftyRange.rangePercent}%
            </span>
          </div>
          <div className="text-[10px] text-slate-400 flex justify-between font-mono">
            <span>L: {marketStatus.niftyRange.low}</span>
            <span>H: {marketStatus.niftyRange.high}</span>
          </div>
        </div>

        {/* 3. Market Breadth (Advances vs Declines) */}
        <div className="bg-slate-950/70 border border-white/10 hover:border-emerald-500/40 rounded-2xl p-3.5 space-y-1.5 shadow-md transition group">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-emerald-400" /> Breadth (A/D)
            </span>
            <span className="text-[10px] font-mono text-white font-bold">
              {marketStatus.marketBreadthRatio}x
            </span>
          </div>
          <div className="flex items-center justify-between text-xs font-mono font-semibold">
            <span className="text-emerald-400">Adv: {marketStatus.advances}</span>
            <span className="text-rose-400">Dec: {marketStatus.declines}</span>
          </div>
          <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden flex border border-white/5">
            <div className="bg-emerald-500 h-full transition-all" style={{ width: `${advancePercent}%` }}></div>
            <div className="bg-rose-500 h-full transition-all" style={{ width: `${100 - advancePercent}%` }}></div>
          </div>
        </div>

        {/* 4. Put-Call Ratio (PCR) & Max Pain */}
        <div className="bg-slate-950/70 border border-white/10 hover:border-amber-500/40 rounded-2xl p-3.5 space-y-1.5 shadow-md transition group">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-amber-400" /> Options PCR
            </span>
            <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              {marketStatus.pcrRatio > 1.2 ? 'Bullish' : marketStatus.pcrRatio < 0.8 ? 'Bearish' : 'Neutral'}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-white">
              {marketStatus.pcrRatio}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Pivot: {marketStatus.keyLevels.pivot}
            </span>
          </div>
          <div className="text-[10px] text-slate-400">
            {marketStatus.pcrRatio > 1.0 ? 'Put writers dominating support' : 'Call writers defending resistance'}
          </div>
        </div>

        {/* 5. Key Pivot Levels (S1 / R1) */}
        <div className="bg-slate-950/70 border border-white/10 hover:border-indigo-500/40 rounded-2xl p-3.5 space-y-1.5 shadow-md transition group">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-indigo-400" /> Nifty Levels
            </span>
            <span className="text-[10px] text-slate-400 font-mono">15m Band</span>
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-emerald-400">S1: {marketStatus.keyLevels.support1}</span>
            <span className="text-rose-400">R1: {marketStatus.keyLevels.resistance1}</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono flex justify-between">
            <span>S2: {marketStatus.keyLevels.support2}</span>
            <span>R2: {marketStatus.keyLevels.resistance2}</span>
          </div>
        </div>
      </div>

      {/* Tabs for Regime Tactics vs High-Volatility Stocks */}
      <div className="space-y-4 pt-2 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex bg-slate-950/80 p-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setActiveTab('regime')}
              className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
                activeTab === 'regime'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>{marketStatus.marketRegime} Playbook & Tactics</span>
            </button>
            <button
              onClick={() => setActiveTab('volatile-stocks')}
              className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
                activeTab === 'volatile-stocks'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-4 h-4 text-amber-300" />
              <span>High-Volatility Stocks ({volatileStocks.length})</span>
            </button>
          </div>

          {/* Right Action: Ask AI about Market Status */}
          <button
            onClick={() =>
              onOpenAIAnalyst(
                `Explain the current market status (${marketStatus.marketRegime}) in detail. What are the best options trading strategies, key support/resistance levels, and risks for Indian stock traders right now?`
              )
            }
            className="flex items-center gap-2 text-xs bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 px-4 py-2 rounded-xl transition shadow-md cursor-pointer"
          >
            <Bot className="w-4 h-4 text-indigo-400" />
            <span>AI {marketStatus.marketRegime} Strategy Insights</span>
          </button>
        </div>

        {/* Tab 1: Market Regime Strategy Playbook */}
        {activeTab === 'regime' && (
          <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-4.5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Info className="w-4 h-4 text-blue-400" />
                  Tactical Playbook for {marketStatus.marketRegime} Markets
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Guidance formulated based on volatility metrics, ATR distribution, and NIFTY option chain Open Interest.
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-400 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
                Turnover: ₹{marketStatus.totalTradedValueCr.toLocaleString('en-IN')} Cr
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {marketStatus.regimeTactics.map((tactic, idx) => (
                <div
                  key={idx}
                  className="bg-white/5 border border-white/10 rounded-xl p-3.5 space-y-1.5 hover:bg-white/10 transition"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[10px] font-mono">
                      {idx + 1}
                    </span>
                    Rule #{idx + 1}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{tactic}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: High-Volatility Stocks Scanner */}
        {activeTab === 'volatile-stocks' && (
          <div className="space-y-4">
            {/* Filter controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 text-xs">
                <button
                  onClick={() => setVolatilityFilter('all')}
                  className={`px-3 py-1.5 rounded-xl font-medium transition ${
                    volatilityFilter === 'all'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
                      : 'bg-slate-950/60 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  All Volatile Stocks ({volatileStocks.length})
                </button>
                <button
                  onClick={() => setVolatilityFilter('extreme-beta')}
                  className={`px-3 py-1.5 rounded-xl font-medium transition ${
                    volatilityFilter === 'extreme-beta'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
                      : 'bg-slate-950/60 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  Extreme Beta (&gt; 2.0x)
                </button>
                <button
                  onClick={() => setVolatilityFilter('wide-range')}
                  className={`px-3 py-1.5 rounded-xl font-medium transition ${
                    volatilityFilter === 'wide-range'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
                      : 'bg-slate-950/60 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  Wide Swings (&gt; 5% Range)
                </button>
                <button
                  onClick={() => setVolatilityFilter('large-cap')}
                  className={`px-3 py-1.5 rounded-xl font-medium transition ${
                    volatilityFilter === 'large-cap'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold'
                      : 'bg-slate-950/60 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  Nifty 50 Volatile Movers
                </button>
              </div>

              <div className="text-xs text-slate-400 font-mono">
                Sorted by: <strong className="text-white">Intraday Range %</strong>
              </div>
            </div>

            {/* High Volatility Stock Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredVolatileStocks.map((stk) => {
                const isPos = stk.change >= 0;
                const isSaved = watchlist.includes(stk.symbol);
                const intradayRange = stk.intradayRangePercent || (stk.high > stk.low ? ((stk.high - stk.low) / stk.low) * 100 : 2.5);

                return (
                  <div
                    key={stk.symbol}
                    className="bg-slate-950/70 border border-white/10 hover:border-amber-500/40 rounded-2xl p-4 space-y-3 transition-all duration-200 shadow-md group hover:bg-slate-900/80"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="cursor-pointer" onClick={() => onSelectStock(stk.symbol)}>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-white text-base group-hover:text-amber-300 transition flex items-center gap-1">
                            {stk.symbol}
                            <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-amber-400" />
                          </h4>
                          {stk.volatilityRank && (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                stk.volatilityRank === 'Extreme'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {stk.volatilityRank} Vol
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 truncate max-w-[170px]">
                          {stk.companyName}
                        </div>
                      </div>

                      <button
                        onClick={() => onToggleWatchlist(stk.symbol)}
                        className={`p-1.5 rounded-xl border transition cursor-pointer ${
                          isSaved
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                            : 'bg-white/5 text-slate-500 hover:text-amber-300 border-white/10 hover:border-amber-500/30'
                        }`}
                        title={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
                      >
                        <Star className={`w-4 h-4 ${isSaved ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>

                    {/* Price and Range Metrics */}
                    <div className="flex items-baseline justify-between pt-1">
                      <div>
                        <span className="text-lg font-bold font-mono text-white">
                          ₹{stk.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {isPos ? '+' : ''}₹{stk.change.toFixed(2)}
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full ${
                            isPos
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {isPos ? '+' : ''}
                          {stk.pChange}%
                        </span>
                      </div>
                    </div>

                    {/* Volatility Indicator Pills */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-900/90 p-2.5 rounded-xl border border-white/5 text-center">
                      <div>
                        <div className="text-[10px] text-slate-400">Intraday Swings</div>
                        <div className="text-xs font-mono font-bold text-amber-400">
                          {intradayRange.toFixed(2)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">Beta Coeff</div>
                        <div className="text-xs font-mono font-bold text-purple-300">
                          {stk.beta ? `${stk.beta}x` : '1.85x'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">Daily ATR</div>
                        <div className="text-xs font-mono font-bold text-blue-300">
                          {stk.atrPercent ? `${stk.atrPercent}%` : '3.8%'}
                        </div>
                      </div>
                    </div>

                    {/* Volatility Tag */}
                    {stk.volatilityTag && (
                      <div className="flex items-center gap-1 text-[11px] text-slate-300 bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
                        <Flame className="w-3 h-3 text-amber-400 shrink-0" />
                        <span className="truncate">{stk.volatilityTag}</span>
                      </div>
                    )}

                    {/* Card Actions */}
                    <div className="pt-2 flex items-center justify-between border-t border-white/5 text-xs">
                      <button
                        onClick={() =>
                          onOpenAIAnalyst(
                            `Analyze the high volatility move in ${stk.symbol}. What are the key support/resistance breakout levels, intraday ATR expectations, and option IV sentiment?`
                          )
                        }
                        className="text-indigo-300 hover:text-indigo-200 flex items-center gap-1 font-medium hover:underline cursor-pointer"
                      >
                        <Bot className="w-3.5 h-3.5 text-indigo-400" /> AI Volatility
                      </button>
                      <button
                        onClick={() => onSelectStock(stk.symbol)}
                        className="text-slate-400 hover:text-white font-mono cursor-pointer flex items-center gap-1"
                      >
                        Quote Details →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
