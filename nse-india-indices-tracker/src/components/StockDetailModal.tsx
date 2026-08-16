import React, { useState, useEffect } from 'react';
import {
  X,
  TrendingUp,
  TrendingDown,
  BarChart2,
  Calendar,
  Sparkles,
  Info,
  Building,
  CheckCircle2,
  Star,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { StockQuote, HistoricalPoint } from '../types';

interface StockDetailModalProps {
  symbol: string;
  watchlist?: string[];
  onToggleWatchlist?: (symbol: string) => void;
  onClose: () => void;
  onOpenAIAnalyst: (prompt: string) => void;
}

export const StockDetailModal: React.FC<StockDetailModalProps> = ({
  symbol,
  watchlist = [],
  onToggleWatchlist,
  onClose,
  onOpenAIAnalyst,
}) => {
  const [stock, setStock] = useState<StockQuote | null>(null);
  const [history, setHistory] = useState<HistoricalPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const isSaved = watchlist.includes(symbol);

  useEffect(() => {
    async function fetchStockDetail() {
      setLoading(true);
      try {
        const res = await fetch(`/api/nse/stock/${symbol}`);
        const data = await res.json();
        if (data.stock) {
          setStock(data.stock);
          setHistory(data.history || []);
        }
      } catch (err) {
        console.error('Failed to load stock details', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStockDetail();
  }, [symbol]);

  if (loading || !stock) {
    return (
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xl flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl p-8 max-w-md w-full text-center space-y-3 shadow-2xl">
          <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-300">Fetching live quote for {symbol} from nseindia.com...</p>
        </div>
      </div>
    );
  }

  const isPos = stock.change >= 0;
  const yearRangePercent =
    stock.yearHigh > stock.yearLow
      ? Math.round(((stock.lastPrice - stock.yearLow) / (stock.yearHigh - stock.yearLow)) * 100)
      : 50;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-slate-950/70 backdrop-blur-2xl border border-white/15 rounded-3xl max-w-3xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-0.5 rounded-full">
                nseindia.com Equity Quote
              </span>
              <span className="text-xs text-slate-400">{stock.industry}</span>
            </div>
            <h3 className="text-2xl font-bold text-white mt-1.5 flex items-center gap-2">
              {stock.symbol}
              <span className="text-sm font-normal text-slate-400">({stock.companyName})</span>
              {onToggleWatchlist && (
                <button
                  onClick={() => onToggleWatchlist(stock.symbol)}
                  className={`ml-2 px-2.5 py-1 rounded-xl text-xs font-medium flex items-center gap-1.5 transition border cursor-pointer ${
                    isSaved
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                  }`}
                  title={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
                >
                  <Star className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-400 text-amber-400' : ''}`} />
                  <span>{isSaved ? 'In Watchlist' : 'Add to Watchlist'}</span>
                </button>
              )}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white text-xs bg-white/10 hover:bg-white/20 border border-white/10 px-3.5 py-1.5 rounded-xl transition backdrop-blur-md"
          >
            Close ✕
          </button>
        </div>

        {/* Spot Price Big Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-950/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 font-mono">
          <div>
            <span className="text-[10px] text-slate-400 font-sans uppercase">Last Traded Price (LTP)</span>
            <div className="text-3xl font-bold text-white">
              ₹{stock.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="text-right">
            <div
              className={`text-lg font-bold ${
                isPos ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isPos ? '+' : ''}
              {stock.change.toFixed(2)} ({isPos ? '+' : ''}
              {stock.pChange}%)
            </div>
            <div className="text-[11px] text-slate-400 font-sans">
              Previous Close: ₹{stock.previousClose.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Interactive Price Chart */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-blue-400" /> 30-Day Historical Price Trend
          </h4>

          <div className="h-56 w-full bg-slate-950/60 backdrop-blur-md p-2 rounded-2xl border border-white/10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="stockGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isPos ? '#10b981' : '#f43f5e'} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={isPos ? '#10b981' : '#f43f5e'} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} domain={['auto', 'auto']} />
                <Tooltip
                  formatter={(val: number) => [`₹${val.toFixed(2)}`, 'Close Price']}
                  contentStyle={{ backgroundColor: '#020617', borderColor: 'rgba(255,255,255,0.15)', color: '#f8fafc', borderRadius: '12px', fontSize: '12px', backdropFilter: 'blur(12px)' }}
                />
                <Area
                  type="monotone"
                  dataKey="close"
                  stroke={isPos ? '#10b981' : '#f43f5e'}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#stockGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
          <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase font-sans">Market Cap</div>
            <div className="text-white font-bold mt-0.5">₹{stock.marketCapCr.toLocaleString('en-IN')} Cr</div>
          </div>

          <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase font-sans">P/E Ratio</div>
            <div className="text-white font-bold mt-0.5">{stock.peRatio}</div>
          </div>

          <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase font-sans">Delivery %</div>
            <div className="text-emerald-400 font-bold mt-0.5">{stock.deliveryPercent}%</div>
          </div>

          <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase font-sans">Dividend Yield</div>
            <div className="text-blue-400 font-bold mt-0.5">{stock.dividendYield}%</div>
          </div>
        </div>

        {/* 52-Week Range Bar */}
        <div className="bg-slate-950/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-400">52W Low: ₹{stock.yearLow.toLocaleString('en-IN')}</span>
            <span className="text-slate-200 font-bold">52W High: ₹{stock.yearHigh.toLocaleString('en-IN')}</span>
          </div>
          <div className="h-2 w-full bg-slate-950/80 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${yearRangePercent}%` }}></div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <button
            onClick={() => {
              onClose();
              onOpenAIAnalyst(`Analyze fundamental growth catalysts and risks for ${stock.companyName} (${stock.symbol}).`);
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-lg border border-white/10 transition"
          >
            <Sparkles className="w-4 h-4 text-white" />
            <span>AI Research Report for {stock.symbol}</span>
          </button>

          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 border border-white/10 text-slate-200 text-xs font-medium py-2.5 px-4 rounded-xl transition backdrop-blur-md"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
};
