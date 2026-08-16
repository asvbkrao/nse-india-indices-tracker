import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  BarChart3,
  Flame,
  ChevronRight,
  Bot,
  Zap,
  Star,
  Search,
  Plus,
} from 'lucide-react';
import { IndexData, StockQuote, MarketStatus, MarketRegimeType } from '../types';
import { MarketHeatmap } from './MarketHeatmap';
import { SectorPerformanceWidget } from './SectorPerformanceWidget';
import { MarketStatusHub } from './MarketStatusHub';

interface MarketOverviewProps {
  indices: IndexData[];
  stocks: StockQuote[];
  marketStatus: MarketStatus | null;
  watchlist: string[];
  onToggleWatchlist: (symbol: string) => void;
  onSelectIndex: (symbol: string) => void;
  onSelectStock: (symbol: string) => void;
  onOpenAIAnalyst: (initialPrompt?: string) => void;
  onRegimeChange?: (regime: MarketRegimeType) => void;
}

const POPULAR_SUGGESTIONS = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'TATAMOTORS', 'BHARTIARTL'];

export const MarketOverview: React.FC<MarketOverviewProps> = ({
  indices,
  stocks,
  marketStatus,
  watchlist,
  onToggleWatchlist,
  onSelectIndex,
  onSelectStock,
  onOpenAIAnalyst,
  onRegimeChange,
}) => {
  const [gainersTab, setGainersTab] = useState<'gainers' | 'losers' | 'active'>('gainers');
  const [watchlistSearch, setWatchlistSearch] = useState('');

  const sortedByChange = [...stocks].sort((a, b) => b.pChange - a.pChange);
  const topGainers = sortedByChange.slice(0, 5);
  const topLosers = [...sortedByChange].reverse().slice(0, 5);
  const mostActive = [...stocks].sort((a, b) => b.turnoverCr - a.turnoverCr).slice(0, 5);

  const displayedList =
    gainersTab === 'gainers' ? topGainers : gainersTab === 'losers' ? topLosers : mostActive;

  // Filter stocks for watchlist display
  const watchedStocks = stocks.filter((s) => watchlist.includes(s.symbol));

  // Available stocks to add via search
  const availableToAdd = stocks.filter(
    (s) =>
      !watchlist.includes(s.symbol) &&
      (s.symbol.toLowerCase().includes(watchlistSearch.toLowerCase()) ||
        s.companyName.toLowerCase().includes(watchlistSearch.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Interactive Market Status & Regime Hub + High Volatility Scanner */}
      {marketStatus && (
        <MarketStatusHub
          marketStatus={marketStatus}
          stocks={stocks}
          watchlist={watchlist}
          onToggleWatchlist={onToggleWatchlist}
          onSelectStock={onSelectStock}
          onOpenAIAnalyst={onOpenAIAnalyst}
          onRegimeChange={onRegimeChange}
        />
      )}

      {/* Dedicated My Watchlist Section */}
      <div className="bg-gradient-to-r from-slate-900/90 via-indigo-950/40 to-slate-900/90 backdrop-blur-md border border-amber-500/30 rounded-2xl p-5 shadow-2xl space-y-4 relative overflow-hidden">
        {/* Glow ambient background accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3 relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-md">
              <Star className="w-5 h-5 fill-amber-400" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-tight">My Watchlist</h3>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full">
                  {watchedStocks.length} Equities Saved
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Favorite equities stored in local browser state with live price tracking
              </p>
            </div>
          </div>

          {/* Quick Add Stock Search Bar / Dropdown */}
          <div className="relative min-w-[240px]">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search stock to add..."
                value={watchlistSearch}
                onChange={(e) => setWatchlistSearch(e.target.value)}
                className="w-full bg-slate-950/80 border border-white/15 focus:border-amber-400/60 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none transition"
              />
            </div>

            {/* Quick Add Search Dropdown */}
            {watchlistSearch.trim() !== '' && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-slate-900 border border-white/20 rounded-xl shadow-2xl max-h-56 overflow-y-auto divide-y divide-white/5">
                {availableToAdd.length > 0 ? (
                  availableToAdd.slice(0, 6).map((stk) => (
                    <div
                      key={stk.symbol}
                      onClick={() => {
                        onToggleWatchlist(stk.symbol);
                        setWatchlistSearch('');
                      }}
                      className="p-2.5 hover:bg-white/10 cursor-pointer flex items-center justify-between transition text-xs"
                    >
                      <div>
                        <div className="font-bold text-white flex items-center gap-1.5">
                          {stk.symbol}
                          <span className="text-[10px] text-slate-400 font-normal">({stk.companyName})</span>
                        </div>
                        <div className="text-[10px] text-slate-400">{stk.industry}</div>
                      </div>
                      <span className="flex items-center gap-1 text-[11px] font-mono font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                        <Plus className="w-3 h-3" /> Add
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-xs text-slate-400 text-center">No matching stocks found</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Watchlist Items Grid or Empty State */}
        {watchedStocks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 relative z-10">
            {watchedStocks.map((stk) => {
              const isPos = stk.change >= 0;
              const dayRangePercent =
                stk.dayHigh > stk.dayLow
                  ? Math.round(((stk.lastPrice - stk.dayLow) / (stk.dayHigh - stk.dayLow)) * 100)
                  : 50;

              return (
                <div
                  key={stk.symbol}
                  className="bg-slate-950/70 border border-white/10 hover:border-amber-500/40 rounded-xl p-3.5 space-y-3 transition-all duration-200 shadow-md relative group hover:bg-slate-900/80"
                >
                  {/* Top Bar inside Card */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="cursor-pointer" onClick={() => onSelectStock(stk.symbol)}>
                      <h4 className="font-bold text-white text-sm group-hover:text-amber-300 transition flex items-center gap-1">
                        {stk.symbol}
                        <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-amber-400" />
                      </h4>
                      <div className="text-[11px] text-slate-400 truncate max-w-[130px]">
                        {stk.companyName}
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleWatchlist(stk.symbol)}
                      title="Remove from Watchlist"
                      className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 hover:bg-rose-500/20 hover:text-rose-400 border border-amber-500/30 hover:border-rose-500/30 transition cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                    </button>
                  </div>

                  {/* Price & Change */}
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-bold font-mono text-white">
                      ₹{stk.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span
                      className={`font-mono text-xs font-bold px-2 py-0.5 rounded-full ${
                        isPos
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {isPos ? '+' : ''}
                      {stk.pChange}%
                    </span>
                  </div>

                  {/* Range Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] font-mono text-slate-400">
                      <span>L: {stk.dayLow}</span>
                      <span>H: {stk.dayHigh}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${isPos ? 'bg-emerald-500' : 'bg-rose-500'}`}
                        style={{ width: `${dayRangePercent}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-1 flex items-center justify-between border-t border-white/5 text-[10px]">
                    <button
                      onClick={() =>
                        onOpenAIAnalyst(
                          `Provide detailed technical levels, support/resistance zones, and market outlook for ${stk.symbol}.`
                        )
                      }
                      className="text-indigo-300 hover:text-indigo-200 flex items-center gap-1 font-semibold hover:underline cursor-pointer"
                    >
                      <Bot className="w-3 h-3 text-indigo-400" /> AI Insights
                    </button>
                    <button
                      onClick={() => onSelectStock(stk.symbol)}
                      className="text-slate-400 hover:text-white font-mono cursor-pointer"
                    >
                      View Quote →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty Watchlist State */
          <div className="bg-slate-950/60 border border-dashed border-white/15 rounded-xl p-6 text-center space-y-3 relative z-10">
            <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mx-auto">
              <Star className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Your Watchlist is Empty</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                Save your favorite Indian equities here for live price tracking and 1-click AI insights. Select from popular stocks below or search above.
              </p>
            </div>
            {/* Quick Add Suggestions */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <span className="text-xs text-slate-400 font-mono">Quick Add:</span>
              {POPULAR_SUGGESTIONS.map((sym) => (
                <button
                  key={sym}
                  onClick={() => onToggleWatchlist(sym)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-amber-500/20 hover:text-amber-300 border border-white/10 hover:border-amber-500/30 text-xs font-mono text-slate-300 transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-amber-400" /> {sym}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Indices Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-400" /> Key NSE Benchmark Indices
            </h3>
            <p className="text-xs text-slate-400">Real-time performance across broad & sectoral benchmark indices</p>
          </div>
          <button
            onClick={() => onOpenAIAnalyst('Give me a detailed market outlook on NIFTY 50 and NIFTY BANK for today.')}
            className="flex items-center gap-1.5 text-xs bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 px-3.5 py-1.5 rounded-xl transition shadow-md"
          >
            <Bot className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI Nifty Outlook</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {indices.map((idx) => {
            const isPositive = idx.change >= 0;
            const dayRangePercent =
              idx.high > idx.low
                ? Math.round(((idx.lastPrice - idx.low) / (idx.high - idx.low)) * 100)
                : 50;

            return (
              <div
                key={idx.symbol}
                onClick={() => onSelectIndex(idx.symbol)}
                className="bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/25 hover:bg-white/10 rounded-2xl p-4 transition-all duration-200 cursor-pointer shadow-lg group relative overflow-hidden"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-300 tracking-wider bg-white/10 px-2 py-0.5 rounded-full border border-white/10">
                      {idx.category}
                    </span>
                    <h4 className="font-bold text-white text-base mt-2 group-hover:text-blue-300 transition flex items-center gap-1">
                      {idx.symbol}
                      <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-blue-400" />
                    </h4>
                  </div>
                  <div className={`p-2 rounded-xl border ${isPositive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                    {isPositive ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <span className="text-2xl font-bold text-white font-mono">
                      {idx.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div
                    className={`flex items-center font-mono font-bold text-sm ${
                      isPositive ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {idx.change.toFixed(2)} ({isPositive ? '+' : ''}
                    {idx.pChange}%)
                  </div>
                </div>

                {/* Day High / Low Range Bar */}
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>L: {idx.low.toLocaleString('en-IN')}</span>
                    <span>H: {idx.high.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-950/60 rounded-full overflow-hidden relative">
                    <div
                      className={`h-full rounded-full ${isPositive ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      style={{ width: `${dayRangePercent}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sector Performance Widget with D3 Horizontal Bar Chart */}
      <SectorPerformanceWidget
        stocks={stocks}
        indices={indices}
        onSelectStock={onSelectStock}
        onOpenAIAnalyst={onOpenAIAnalyst}
      />

      {/* Visual Market Heatmap */}
      <MarketHeatmap
        stocks={stocks}
        onSelectStock={onSelectStock}
        onOpenAIAnalyst={onOpenAIAnalyst}
      />

      {/* Market Movers & Top Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Gainers / Losers / Active Movers */}
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">NSE Equity Movers</h3>
            </div>

            <div className="flex bg-slate-950/60 p-1 rounded-xl border border-white/10 text-xs">
              <button
                onClick={() => setGainersTab('gainers')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  gainersTab === 'gainers' ? 'bg-emerald-600 text-white font-semibold shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Top Gainers
              </button>
              <button
                onClick={() => setGainersTab('losers')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  gainersTab === 'losers' ? 'bg-rose-600 text-white font-semibold shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Top Losers
              </button>
              <button
                onClick={() => setGainersTab('active')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  gainersTab === 'active' ? 'bg-blue-600 text-white font-semibold shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Most Active (By Turnover)
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 uppercase font-semibold text-[10px]">
                  <th className="py-2.5 px-3 w-8 text-center">Save</th>
                  <th className="py-2.5 px-3">Company</th>
                  <th className="py-2.5 px-3">Industry</th>
                  <th className="py-2.5 px-3 text-right">LTP (₹)</th>
                  <th className="py-2.5 px-3 text-right">Change (%)</th>
                  <th className="py-2.5 px-3 text-right">Turnover (Cr)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {displayedList.map((stk) => {
                  const isPos = stk.change >= 0;
                  const isSaved = watchlist.includes(stk.symbol);
                  return (
                    <tr
                      key={stk.symbol}
                      className="hover:bg-white/5 transition group"
                    >
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWatchlist(stk.symbol);
                          }}
                          className={`p-1 rounded-md transition cursor-pointer ${
                            isSaved
                              ? 'text-amber-400 bg-amber-500/20 hover:bg-amber-500/30'
                              : 'text-slate-600 hover:text-amber-300 hover:bg-white/10'
                          }`}
                          title={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
                        >
                          <Star className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-400' : ''}`} />
                        </button>
                      </td>
                      <td
                        className="py-3 px-3 cursor-pointer"
                        onClick={() => onSelectStock(stk.symbol)}
                      >
                        <div className="font-bold text-white group-hover:text-blue-300 transition">{stk.symbol}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[160px]">
                          {stk.companyName}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-300">{stk.industry}</td>
                      <td className="py-3 px-3 text-right font-mono font-medium text-white">
                        ₹{stk.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold">
                        <span
                          className={`inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full text-xs ${
                            isPos
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {isPos ? '+' : ''}
                          {stk.pChange}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-300">
                        ₹{stk.turnoverCr.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Assistant Quick Actions & Insights Card */}
        <div className="bg-gradient-to-br from-indigo-900/40 via-white/5 to-blue-900/40 backdrop-blur-md border border-white/20 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-xl">
          <div>
            <div className="flex items-center gap-2 text-indigo-300 font-semibold text-xs uppercase tracking-wider">
              <Bot className="w-4 h-4" />
              <span>Gemini AI Financial Copilot</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-1">
              Ask AI Market Analyst
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Instantly analyze market trends, evaluate option chain sentiment, or research sector weightages powered by Gemini 3.6.
            </p>

            <div className="mt-4 space-y-2">
              <button
                onClick={() =>
                  onOpenAIAnalyst('Analyze the current sector weightage of NIFTY 50 and key drivers.')
                }
                className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 hover:text-white transition flex items-center justify-between group"
              >
                <span>📊 NIFTY 50 Sector Distribution Analysis</span>
                <ChevronRight className="w-3.5 h-3.5 text-indigo-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() =>
                  onOpenAIAnalyst('What is the current Put-Call Ratio (PCR) for Nifty and what does it signify?')
                }
                className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 hover:text-white transition flex items-center justify-between group"
              >
                <span>⚡ Nifty Option Chain & Max Pain Breakdown</span>
                <ChevronRight className="w-3.5 h-3.5 text-indigo-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() =>
                  onOpenAIAnalyst('Compare fundamental metrics for Reliance, HDFC Bank, and TCS.')
                }
                className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 hover:text-white transition flex items-center justify-between group"
              >
                <span>🏢 Blue-chip Stock Comparison</span>
                <ChevronRight className="w-3.5 h-3.5 text-indigo-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>

          <button
            onClick={() => onOpenAIAnalyst()}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs py-3 px-4 rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition border border-white/20"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Launch AI Market Assistant</span>
          </button>
        </div>
      </div>
    </div>
  );
};
