import React, { useState } from 'react';
import {
  TrendingUp,
  Search,
  RefreshCw,
  BarChart2,
  PieChart,
  Layers,
  Activity,
  Bot,
  Calendar,
  Building2,
  CheckCircle2,
  Clock,
  Flame,
  CandlestickChart,
  Wallet,
} from 'lucide-react';
import { MarketStatus, IndexData } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  marketStatus: MarketStatus | null;
  indices: IndexData[];
  onSelectStock: (symbol: string) => void;
  onSelectIndex: (symbol: string) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  marketStatus,
  indices,
  onSelectStock,
  onSelectIndex,
  onRefresh,
  isRefreshing,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const popularSymbols = [
    { symbol: 'NIFTY 50', type: 'index' },
    { symbol: 'NIFTY BANK', type: 'index' },
    { symbol: 'RELIANCE', type: 'stock' },
    { symbol: 'HDFCBANK', type: 'stock' },
    { symbol: 'TCS', type: 'stock' },
    { symbol: 'INFY', type: 'stock' },
    { symbol: 'ICICIBANK', type: 'stock' },
    { symbol: 'SBIN', type: 'stock' },
  ];

  const filteredSearch = searchQuery.trim()
    ? popularSymbols.filter((item) =>
        item.symbol.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : popularSymbols;

  const handleSelectSearch = (item: { symbol: string; type: string }) => {
    if (item.type === 'index') {
      onSelectIndex(item.symbol);
    } else {
      onSelectStock(item.symbol);
    }
    setSearchQuery('');
    setIsSearchFocused(false);
  };

  const tabs = [
    { id: 'overview', line1: 'Market', line2: 'Overview', icon: Activity },
    { id: 'indices', line1: 'NSE', line2: 'Indices', icon: PieChart },
    { id: 'stocks', line1: 'Stock', line2: 'Screener', icon: BarChart2 },
    { id: 'candlesticks', line1: 'Candlestick', line2: 'Patterns', icon: CandlestickChart },
    { id: 'alpha-trades', line1: 'Alpha', line2: 'Trades', icon: Flame },
    { id: 'options', line1: 'F&O Option', line2: 'Chain', icon: Layers },
    { id: 'institutional', line1: 'FII / DII', line2: 'Corporate', icon: Building2 },
    { id: 'mutual-funds', line1: 'Mutual', line2: 'Funds', icon: Wallet },
    { id: 'ai-analyst', line1: 'AI Market', line2: 'Analyst', icon: Bot },
  ];

  return (
    <header className="bg-white/5 backdrop-blur-xl border-b border-white/10 text-slate-100 sticky top-0 z-40 shadow-2xl">
      {/* Top Bar with Live Index Marquee & Market Status */}
      <div className="bg-slate-950/60 backdrop-blur-md px-4 py-2 border-b border-white/10 text-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-0.5">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-400 shrink-0">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            LIVE NSE
          </div>
          {indices.slice(0, 5).map((idx) => {
            const isPositive = idx.change >= 0;
            return (
              <button
                key={idx.symbol}
                onClick={() => onSelectIndex(idx.symbol)}
                className="flex items-center gap-2 hover:bg-white/10 px-2 py-1 rounded-lg transition shrink-0 text-left border border-transparent hover:border-white/10"
              >
                <span className="font-medium text-slate-200">{idx.symbol}</span>
                <span className="font-mono text-slate-100">{idx.lastPrice.toLocaleString('en-IN')}</span>
                <span
                  className={`font-mono font-medium ${
                    isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isPositive ? '+' : ''}
                  {idx.pChange}%
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 shrink-0 font-sans">
          {marketStatus && (
            <div className="flex items-center gap-2 text-slate-300 bg-white/5 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-xs">
              <span className="flex items-center gap-1.5 font-semibold">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span className="text-emerald-400">{marketStatus.marketState}</span>
              </span>
              <span className="text-slate-500">|</span>
              <span className="flex items-center gap-1 font-medium">
                <span className="text-slate-400">Status:</span>
                <span
                  className={`font-semibold px-2 py-0.5 rounded-md text-[11px] ${
                    marketStatus.marketRegime === 'Sideways'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : marketStatus.marketRegime === 'Flat'
                      ? 'bg-slate-500/20 text-slate-300 border border-slate-500/30'
                      : marketStatus.marketRegime === 'High Volatility'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      : marketStatus.marketRegime === 'Trending Bullish'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {marketStatus.marketRegime || 'Sideways'}
                </span>
              </span>
              {marketStatus.indiaVix && (
                <>
                  <span className="text-slate-500 hidden sm:inline">|</span>
                  <span className="text-slate-400 hidden sm:inline font-mono text-[11px]">
                    VIX: <strong className="text-white">{marketStatus.indiaVix.value}</strong>
                  </span>
                </>
              )}
            </div>
          )}

          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 border border-white/10 px-3 py-1 rounded-full transition disabled:opacity-50"
            title="Refresh Market Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
            <span className="hidden sm:inline font-medium">Sync</span>
          </button>
        </div>
      </div>

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('overview')}>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 border border-white/20">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg text-white tracking-tight leading-none">
                NSE CONNECT
              </h1>
              <span className="text-[10px] uppercase font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full">
                Market Intelligence
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Live Stock Quotes • NIFTY Index Weightages • Option Chain • Gemini AI
            </p>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="relative w-full md:w-80">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
              placeholder="Search ticker (e.g. RELIANCE, NIFTY 50)..."
              className="w-full bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/50 transition shadow-inner"
            />
          </div>

          {/* Autocomplete Dropdown */}
          {isSearchFocused && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-slate-900/95 backdrop-blur-2xl border border-white/20 rounded-xl shadow-2xl overflow-hidden z-50 max-h-60 overflow-y-auto">
              <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 bg-white/5 border-b border-white/10">
                Quick Search Results
              </div>
              {filteredSearch.map((item) => (
                <button
                  key={item.symbol}
                  onMouseDown={() => handleSelectSearch(item)}
                  className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/10 flex items-center justify-between transition border-b border-white/5 last:border-0"
                >
                  <span className="font-semibold text-white">{item.symbol}</span>
                  <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/10">
                    {item.type}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 pb-2.5 overflow-x-auto no-scrollbar">
        <nav className="flex items-center gap-1.5 p-1.5 bg-slate-950/80 backdrop-blur-md rounded-2xl border border-white/10 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl transition cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 border border-white/20 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <div className="flex flex-col text-left leading-tight">
                  <span className="text-[11px] font-bold tracking-tight whitespace-nowrap">
                    {tab.line1}
                  </span>
                  <span
                    className={`text-[10px] font-semibold whitespace-nowrap ${
                      isActive ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {tab.line2}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
