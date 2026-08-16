import React, { useState, useMemo } from 'react';
import {
  Flame,
  LayoutGrid,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  BarChart2,
  Maximize2,
  Info,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { StockQuote } from '../types';

interface MarketHeatmapProps {
  stocks: StockQuote[];
  onSelectStock: (symbol: string) => void;
  onOpenAIAnalyst?: (prompt: string) => void;
}

export const MarketHeatmap: React.FC<MarketHeatmapProps> = ({
  stocks,
  onSelectStock,
  onOpenAIAnalyst,
}) => {
  const [viewMode, setViewMode] = useState<'sector' | 'grid'>('sector');
  const [hoveredStock, setHoveredStock] = useState<StockQuote | null>(null);
  const [searchFilter, setSearchFilter] = useState('');

  // Filter for NIFTY 50 stocks (or all stocks if fewer are tagged)
  const heatmapStocks = useMemo(() => {
    const nifty50 = stocks.filter((s) => s.isNifty50);
    const sourceList = nifty50.length >= 10 ? nifty50 : stocks;
    
    if (!searchFilter.trim()) return sourceList;
    const term = searchFilter.toLowerCase();
    return sourceList.filter(
      (s) =>
        s.symbol.toLowerCase().includes(term) ||
        s.companyName.toLowerCase().includes(term) ||
        s.industry.toLowerCase().includes(term)
    );
  }, [stocks, searchFilter]);

  // Statistics
  const stats = useMemo(() => {
    if (!heatmapStocks.length) return { gainers: 0, losers: 0, unchanged: 0, avgChange: 0, topGainer: null, topLoser: null };
    let gainers = 0;
    let losers = 0;
    let unchanged = 0;
    let totalPChange = 0;
    let topGainer: StockQuote = heatmapStocks[0];
    let topLoser: StockQuote = heatmapStocks[0];

    heatmapStocks.forEach((s) => {
      totalPChange += s.pChange;
      if (s.pChange > 0) gainers++;
      else if (s.pChange < 0) losers++;
      else unchanged++;

      if (s.pChange > topGainer.pChange) topGainer = s;
      if (s.pChange < topLoser.pChange) topLoser = s;
    });

    return {
      gainers,
      losers,
      unchanged,
      avgChange: totalPChange / heatmapStocks.length,
      topGainer,
      topLoser,
    };
  }, [heatmapStocks]);

  // Group by sector
  const sectorGroups = useMemo(() => {
    const groups: { [sector: string]: StockQuote[] } = {};
    heatmapStocks.forEach((stock) => {
      const sec = stock.industry || 'Other Sectors';
      if (!groups[sec]) groups[sec] = [];
      groups[sec].push(stock);
    });

    // Sort sectors by total sector market cap or stock count
    return Object.entries(groups)
      .map(([sector, items]) => ({
        sector,
        items: [...items].sort((a, b) => b.marketCapCr - a.marketCapCr),
        totalCap: items.reduce((acc, curr) => acc + curr.marketCapCr, 0),
        avgChange: items.reduce((acc, curr) => acc + curr.pChange, 0) / items.length,
      }))
      .sort((a, b) => b.totalCap - a.totalCap);
  }, [heatmapStocks]);

  // Determine rectangle background and text styling based on % change
  const getColorClasses = (pChange: number) => {
    if (pChange >= 3.0) {
      return {
        bg: 'bg-emerald-600 hover:bg-emerald-500',
        border: 'border-emerald-400/80',
        text: 'text-white font-extrabold',
        badge: 'bg-emerald-950/80 text-emerald-200',
      };
    } else if (pChange >= 1.2) {
      return {
        bg: 'bg-emerald-700/90 hover:bg-emerald-600',
        border: 'border-emerald-500/60',
        text: 'text-emerald-50 font-bold',
        badge: 'bg-emerald-950/80 text-emerald-300',
      };
    } else if (pChange > 0) {
      return {
        bg: 'bg-emerald-900/80 hover:bg-emerald-800/90',
        border: 'border-emerald-700/50',
        text: 'text-emerald-100 font-semibold',
        badge: 'bg-emerald-950/70 text-emerald-300',
      };
    } else if (pChange === 0) {
      return {
        bg: 'bg-slate-800 hover:bg-slate-700',
        border: 'border-slate-600/50',
        text: 'text-slate-200 font-medium',
        badge: 'bg-slate-900/80 text-slate-300',
      };
    } else if (pChange >= -1.2) {
      return {
        bg: 'bg-rose-900/80 hover:bg-rose-800/90',
        border: 'border-rose-700/50',
        text: 'text-rose-100 font-semibold',
        badge: 'bg-rose-950/70 text-rose-300',
      };
    } else if (pChange >= -3.0) {
      return {
        bg: 'bg-rose-700/90 hover:bg-rose-600',
        border: 'border-rose-500/60',
        text: 'text-rose-50 font-bold',
        badge: 'bg-rose-950/80 text-rose-300',
      };
    } else {
      return {
        bg: 'bg-rose-600 hover:bg-rose-500',
        border: 'border-rose-400/80',
        text: 'text-white font-extrabold',
        badge: 'bg-rose-950/80 text-rose-200',
      };
    }
  };

  // Calculate size multiplier based on Market Cap
  const getBoxFlex = (marketCapCr: number) => {
    if (marketCapCr > 1200000) return 'col-span-2 row-span-2 min-h-[110px]';
    if (marketCapCr > 500000) return 'col-span-2 min-h-[85px]';
    return 'col-span-1 min-h-[75px]';
  };

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-5 shadow-2xl relative overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500/20 to-emerald-500/20 border border-amber-500/30 text-amber-400">
              <Flame className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              NIFTY 50 Visual Market Heatmap
            </h3>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Real-time visual distribution of stock price changes color-coded by performance intensity
          </p>
        </div>

        {/* View Mode Switcher & Search */}
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search stock in heatmap..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="bg-slate-950/70 border border-white/10 text-xs text-white placeholder-slate-400 px-3 py-1.5 rounded-xl focus:outline-none focus:border-indigo-500/50 w-48"
          />

          <div className="flex bg-slate-950/80 p-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setViewMode('sector')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition ${
                viewMode === 'sector'
                  ? 'bg-indigo-600 text-white font-semibold shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>By Sector</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white font-semibold shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Flat Treemap</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Heatmap Summary & Legend */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-xl border border-white/10 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Advances: <strong className="text-emerald-400 font-mono">{stats.gainers}</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
            <span>Declines: <strong className="text-rose-400 font-mono">{stats.losers}</strong></span>
          </div>
          <div className="text-slate-400 font-mono">
            Avg Change: <strong className={stats.avgChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              {stats.avgChange >= 0 ? '+' : ''}{stats.avgChange.toFixed(2)}%
            </strong>
          </div>
        </div>

        {/* Heatmap Color Scale Legend */}
        <div className="flex items-center gap-1 text-[10px] font-mono">
          <span className="text-slate-400 mr-1">Intensity:</span>
          <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold">-3%</span>
          <span className="px-2 py-0.5 rounded bg-rose-800/90 text-rose-200">-1%</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">0%</span>
          <span className="px-2 py-0.5 rounded bg-emerald-800/90 text-emerald-200">+1%</span>
          <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold">+3%</span>
        </div>
      </div>

      {/* Heatmap Layout Body */}
      {viewMode === 'sector' ? (
        /* Sector Grouping Layout */
        <div className="space-y-4">
          {sectorGroups.map(({ sector, items, avgChange }) => (
            <div key={sector} className="bg-slate-950/40 border border-white/5 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                  {sector}
                  <span className="text-[10px] text-slate-400 font-normal">
                    ({items.length} {items.length === 1 ? 'stock' : 'stocks'})
                  </span>
                </span>
                <span
                  className={`text-[11px] font-mono font-semibold ${
                    avgChange >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  Sector Avg: {avgChange >= 0 ? '+' : ''}{avgChange.toFixed(2)}%
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2.5">
                {items.map((stock) => {
                  const style = getColorClasses(stock.pChange);
                  const isPos = stock.pChange >= 0;

                  return (
                    <div
                      key={stock.symbol}
                      onClick={() => onSelectStock(stock.symbol)}
                      onMouseEnter={() => setHoveredStock(stock)}
                      onMouseLeave={() => setHoveredStock(null)}
                      className={`${style.bg} border ${style.border} rounded-xl p-2.5 transition-all duration-200 cursor-pointer shadow-md flex flex-col justify-between hover:scale-[1.03] hover:z-10 group relative`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="font-extrabold text-xs text-white tracking-wide truncate">
                          {stock.symbol}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-bold ${style.badge}`}>
                          {isPos ? '+' : ''}{stock.pChange.toFixed(1)}%
                        </span>
                      </div>

                      <div className="mt-2 flex items-baseline justify-between text-xs">
                        <span className="font-mono text-[11px] text-white/90">
                          ₹{stock.lastPrice.toLocaleString('en-IN', { maximumFractionDigits: 1 })}
                        </span>
                        <span className="text-[9px] text-white/60 font-mono">
                          {stock.indexWeightage ? `${stock.indexWeightage}% wt` : ''}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Flat Treemap Grid Layout Sized by Market Cap */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-2.5">
          {heatmapStocks.map((stock) => {
            const style = getColorClasses(stock.pChange);
            const isPos = stock.pChange >= 0;
            const sizeClass = getBoxFlex(stock.marketCapCr);

            return (
              <div
                key={stock.symbol}
                onClick={() => onSelectStock(stock.symbol)}
                onMouseEnter={() => setHoveredStock(stock)}
                onMouseLeave={() => setHoveredStock(null)}
                className={`${style.bg} border ${style.border} ${sizeClass} rounded-xl p-3 transition-all duration-200 cursor-pointer shadow-md flex flex-col justify-between hover:scale-[1.02] hover:z-20 group relative`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-extrabold text-sm text-white tracking-wide block">
                      {stock.symbol}
                    </span>
                    <span className="text-[10px] text-white/70 truncate block max-w-[120px]">
                      {stock.companyName}
                    </span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-md font-mono font-bold shadow-sm ${style.badge}`}>
                    {isPos ? '+' : ''}{stock.pChange.toFixed(2)}%
                  </span>
                </div>

                <div className="mt-3 flex items-end justify-between font-mono">
                  <div>
                    <div className="text-xs font-bold text-white">
                      ₹{stock.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[10px] text-white/70">
                      Cap: ₹{Math.round(stock.marketCapCr / 1000)}k Cr
                    </div>
                  </div>
                  <Maximize2 className="w-3.5 h-3.5 text-white/40 group-hover:text-white transition-opacity" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Hover Information Bar / Sticky Card */}
      {hoveredStock && (
        <div className="bg-slate-900/95 backdrop-blur-md border border-indigo-500/40 rounded-xl p-3 shadow-2xl flex flex-wrap items-center justify-between gap-4 text-xs transition-all animate-in fade-in duration-150">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold font-mono">
              {hoveredStock.symbol}
            </div>
            <div>
              <div className="font-bold text-white text-sm">{hoveredStock.companyName}</div>
              <div className="text-slate-400 text-[11px]">{hoveredStock.industry} • NIFTY 50 Constituent</div>
            </div>
          </div>

          <div className="flex items-center gap-6 font-mono">
            <div>
              <span className="text-slate-400 block text-[10px]">LTP</span>
              <span className="font-bold text-white text-sm">
                ₹{hoveredStock.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px]">Day Change</span>
              <span
                className={`font-bold text-sm ${
                  hoveredStock.pChange >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {hoveredStock.pChange >= 0 ? '+' : ''}
                {hoveredStock.change.toFixed(2)} ({hoveredStock.pChange >= 0 ? '+' : ''}
                {hoveredStock.pChange}%)
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px]">Market Cap</span>
              <span className="text-white font-medium">
                ₹{hoveredStock.marketCapCr.toLocaleString('en-IN')} Cr
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px]">Turnover</span>
              <span className="text-white font-medium">
                ₹{hoveredStock.turnoverCr.toLocaleString('en-IN')} Cr
              </span>
            </div>
          </div>

          {onOpenAIAnalyst && (
            <button
              onClick={() =>
                onOpenAIAnalyst(
                  `Provide a quick stock analysis for ${hoveredStock.symbol} (${hoveredStock.companyName}) including key fundamental ratios and technical outlook.`
                )
              }
              className="bg-indigo-600/80 hover:bg-indigo-600 text-white px-3 py-1.5 rounded-lg font-medium text-xs transition flex items-center gap-1"
            >
              <Info className="w-3.5 h-3.5" />
              <span>AI Analysis</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
