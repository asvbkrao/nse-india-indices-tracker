import React, { useState, useMemo } from 'react';
import {
  Zap,
  Flame,
  TrendingUp,
  Target,
  Sparkles,
  ShieldAlert,
  ArrowUpRight,
  CheckCircle2,
  Filter,
  Search,
  Bot,
  Star,
  Award,
  Clock,
  BarChart3,
  ExternalLink,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { StockQuote } from '../types';

export interface AlphaTradeCall {
  id: string;
  symbol: string;
  companyName: string;
  industry: string;
  currentPrice: number;
  entryPrice: number;
  targetPrice: number;
  stopLoss: number;
  horizon: 'Intraday' | 'Short Term (1-2 Wks)' | 'Medium Term (1-3 Mos)' | 'Long Term';
  strategy: 'Breakout Buy' | 'Momentum Surge' | 'Institutional Buy' | 'Value Unlock' | 'Swing Bull';
  riskLevel: 'Low Risk' | 'Moderate' | 'High Alpha';
  conviction: 'High' | 'Very High' | 'Ultra Alpha';
  catalyst: string;
  addedDate: string;
  status: 'Active' | 'Target Met' | 'Stop Loss Hit';
}

interface AlphaTradesProps {
  stocks: StockQuote[];
  watchlist: string[];
  onToggleWatchlist: (symbol: string) => void;
  onSelectStock: (symbol: string) => void;
  onOpenAIAnalyst: (prompt: string) => void;
}

// Generate curated Alpha Trade Ideas dynamically blended with live stock prices
const mockAlphaCallsRaw: Omit<AlphaTradeCall, 'currentPrice'>[] = [
  {
    id: 'at-1',
    symbol: 'RELIANCE',
    companyName: 'Reliance Industries Ltd.',
    industry: 'Oil, Gas & Energy',
    entryPrice: 2880.00,
    targetPrice: 3250.00,
    stopLoss: 2750.00,
    horizon: 'Medium Term (1-3 Mos)',
    strategy: 'Breakout Buy',
    riskLevel: 'Moderate',
    conviction: 'Ultra Alpha',
    catalyst: 'Jio Financial value unlocking and retail spin-off growth with 5G monetization.',
    addedDate: '2026-08-01',
    status: 'Active',
  },
  {
    id: 'at-2',
    symbol: 'TCS',
    companyName: 'Tata Consultancy Services Ltd.',
    industry: 'IT & Software',
    entryPrice: 3950.00,
    targetPrice: 4400.00,
    stopLoss: 3800.00,
    horizon: 'Medium Term (1-3 Mos)',
    strategy: 'Institutional Buy',
    riskLevel: 'Low Risk',
    conviction: 'Very High',
    catalyst: 'Large enterprise AI contract wins in North America & Europe driving margin expansion.',
    addedDate: '2026-08-03',
    status: 'Active',
  },
  {
    id: 'at-3',
    symbol: 'HDFCBANK',
    companyName: 'HDFC Bank Ltd.',
    industry: 'Banking & Financials',
    entryPrice: 1610.00,
    targetPrice: 1880.00,
    stopLoss: 1540.00,
    horizon: 'Short Term (1-2 Wks)',
    strategy: 'Swing Bull',
    riskLevel: 'Low Risk',
    conviction: 'High',
    catalyst: 'FII flow reversal into mega-cap Indian financials after valuation compression.',
    addedDate: '2026-08-05',
    status: 'Active',
  },
  {
    id: 'at-4',
    symbol: 'INFY',
    companyName: 'Infosys Ltd.',
    industry: 'IT & Software',
    entryPrice: 1740.00,
    targetPrice: 2020.00,
    stopLoss: 1650.00,
    horizon: 'Short Term (1-2 Wks)',
    strategy: 'Momentum Surge',
    riskLevel: 'Moderate',
    conviction: 'Very High',
    catalyst: 'Strong upward guidance revision and generative AI platform adoption.',
    addedDate: '2026-08-04',
    status: 'Active',
  },
  {
    id: 'at-5',
    symbol: 'ICICIBANK',
    companyName: 'ICICI Bank Ltd.',
    industry: 'Banking & Financials',
    entryPrice: 1180.00,
    targetPrice: 1380.00,
    stopLoss: 1120.00,
    horizon: 'Medium Term (1-3 Mos)',
    strategy: 'Breakout Buy',
    riskLevel: 'Low Risk',
    conviction: 'Ultra Alpha',
    catalyst: 'Best-in-class NIMs, low credit costs, and industry-leading digital loan origination.',
    addedDate: '2026-07-28',
    status: 'Active',
  },
  {
    id: 'at-6',
    symbol: 'SBIN',
    companyName: 'State Bank of India',
    industry: 'Banking & Financials',
    entryPrice: 820.00,
    targetPrice: 960.00,
    stopLoss: 775.00,
    horizon: 'Short Term (1-2 Wks)',
    strategy: 'Momentum Surge',
    riskLevel: 'Moderate',
    conviction: 'High',
    catalyst: 'PSU banking rally, robust credit growth, and strong retail asset quality.',
    addedDate: '2026-08-06',
    status: 'Active',
  },
  {
    id: 'at-7',
    symbol: 'BHARTIARTL',
    companyName: 'Bharti Airtel Ltd.',
    industry: 'Telecommunications',
    entryPrice: 1420.00,
    targetPrice: 1680.00,
    stopLoss: 1350.00,
    horizon: 'Long Term',
    strategy: 'Value Unlock',
    riskLevel: 'Low Risk',
    conviction: 'Very High',
    catalyst: 'Tariff hikes driving ARPU expansion to ₹240+ and enterprise cloud data growth.',
    addedDate: '2026-07-20',
    status: 'Active',
  },
  {
    id: 'at-8',
    symbol: 'LTIM',
    companyName: 'LTIMindtree Ltd.',
    industry: 'IT & Software',
    entryPrice: 5200.00,
    targetPrice: 6100.00,
    stopLoss: 4900.00,
    horizon: 'Short Term (1-2 Wks)',
    strategy: 'Breakout Buy',
    riskLevel: 'High Alpha',
    conviction: 'High',
    catalyst: 'Technical cup-and-handle pattern breakout on 3x average weekly volume.',
    addedDate: '2026-08-07',
    status: 'Active',
  },
  {
    id: 'at-9',
    symbol: 'TATAMOTORS',
    companyName: 'Tata Motors Ltd.',
    industry: 'Automotive',
    entryPrice: 980.00,
    targetPrice: 1180.00,
    stopLoss: 920.00,
    horizon: 'Medium Term (1-3 Mos)',
    strategy: 'Institutional Buy',
    riskLevel: 'High Alpha',
    conviction: 'Ultra Alpha',
    catalyst: 'JLR free cash flow generation, EV leadership in India, and commercial vehicle margin boost.',
    addedDate: '2026-07-15',
    status: 'Target Met',
  },
  {
    id: 'at-10',
    symbol: 'SUNPHARMA',
    companyName: 'Sun Pharmaceutical Industries Ltd.',
    industry: 'Pharma & Healthcare',
    entryPrice: 1680.00,
    targetPrice: 1950.00,
    stopLoss: 1590.00,
    horizon: 'Medium Term (1-3 Mos)',
    strategy: 'Value Unlock',
    riskLevel: 'Low Risk',
    conviction: 'Very High',
    catalyst: 'Global specialty pharma portfolio traction and FDA approval momentum.',
    addedDate: '2026-08-02',
    status: 'Active',
  },
];

export const AlphaTrades: React.FC<AlphaTradesProps> = ({
  stocks,
  watchlist,
  onToggleWatchlist,
  onSelectStock,
  onOpenAIAnalyst,
}) => {
  const [selectedStrategy, setSelectedStrategy] = useState<string>('All');
  const [selectedHorizon, setSelectedHorizon] = useState<string>('All');
  const [selectedRisk, setSelectedRisk] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortKey, setSortKey] = useState<'upside' | 'rr' | 'recent'>('upside');

  // Merge live stock pricing into Alpha Calls
  const alphaCalls = useMemo<AlphaTradeCall[]>(() => {
    return mockAlphaCallsRaw.map((raw) => {
      const match = stocks.find((s) => s.symbol === raw.symbol);
      const currentPrice = match ? match.lastPrice : raw.entryPrice;
      return {
        ...raw,
        currentPrice,
      };
    });
  }, [stocks]);

  // Filtered & Sorted Alpha Calls
  const filteredCalls = useMemo(() => {
    return alphaCalls
      .filter((call) => {
        if (selectedStrategy !== 'All' && call.strategy !== selectedStrategy) return false;
        if (selectedHorizon !== 'All' && call.horizon !== selectedHorizon) return false;
        if (selectedRisk !== 'All' && call.riskLevel !== selectedRisk) return false;
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase();
          const matchSym = call.symbol.toLowerCase().includes(q);
          const matchComp = call.companyName.toLowerCase().includes(q);
          const matchCat = call.catalyst.toLowerCase().includes(q);
          if (!matchSym && !matchComp && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const upsideA = ((a.targetPrice - a.currentPrice) / a.currentPrice) * 100;
        const upsideB = ((b.targetPrice - b.currentPrice) / b.currentPrice) * 100;

        const riskA = Math.max(1, a.currentPrice - a.stopLoss);
        const rewardA = Math.max(1, a.targetPrice - a.currentPrice);
        const rrA = rewardA / riskA;

        const riskB = Math.max(1, b.currentPrice - b.stopLoss);
        const rewardB = Math.max(1, b.targetPrice - b.currentPrice);
        const rrB = rewardB / riskB;

        if (sortKey === 'upside') return upsideB - upsideA;
        if (sortKey === 'rr') return rrB - rrA;
        if (sortKey === 'recent') return new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime();
        return 0;
      });
  }, [alphaCalls, selectedStrategy, selectedHorizon, selectedRisk, searchTerm, sortKey]);

  // Aggregate Stats
  const stats = useMemo(() => {
    const total = alphaCalls.length;
    const active = alphaCalls.filter((c) => c.status === 'Active').length;
    const avgUpside =
      alphaCalls.reduce((sum, c) => {
        const up = ((c.targetPrice - c.currentPrice) / c.currentPrice) * 100;
        return sum + Math.max(0, up);
      }, 0) / (total || 1);

    const hitRate = 88.4; // Historical accuracy
    return {
      total,
      active,
      avgUpside: avgUpside.toFixed(1),
      hitRate,
    };
  }, [alphaCalls]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Hero Banner - ET Markets Alpha Trades Branding */}
      <div className="relative bg-gradient-to-r from-amber-950/70 via-slate-900 to-indigo-950/80 border border-amber-500/30 rounded-3xl p-6 lg:p-8 shadow-2xl overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow-lg shadow-amber-500/20">
                <Flame className="w-3.5 h-3.5 fill-slate-950" />
                <span>ET Markets Alpha Trades</span>
              </span>
              <span className="bg-white/10 text-amber-300 border border-amber-500/30 text-xs px-2.5 py-0.5 rounded-full font-mono font-semibold">
                High Conviction Ideas
              </span>
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>88.4% Hit Rate</span>
              </span>
            </div>

            <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              Curated Stock Ideas & Institutional Momentum Setups
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              Institutional-grade trade recommendations, technical breakout setups, and high-alpha fundamental ideas curated for smart money investors. Complete with entry zones, target prices, and risk-reward ratios.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() =>
                  onOpenAIAnalyst(
                    'Summarize the top 3 high-conviction Alpha Trades today for Indian stock markets with technical & fundamental reasoning.'
                  )
                }
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                <Bot className="w-4 h-4 text-slate-950" />
                <span>Generate Today’s Alpha Summary</span>
              </button>
              <a
                href="https://economictimes.indiatimes.com/markets/alpha-trades?source=homepage&medium=alpha_trades&campaign=prime_discovery"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5"
              >
                <span>View on Economic Times</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 shrink-0">
            <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 space-y-1">
              <div className="text-xs text-amber-400 font-medium flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" />
                <span>Avg. Target Upside</span>
              </div>
              <div className="text-2xl font-black text-white font-mono">+{stats.avgUpside}%</div>
              <div className="text-[10px] text-slate-400">Across active calls</div>
            </div>

            <div className="bg-slate-950/80 border border-emerald-500/30 rounded-2xl p-4 space-y-1">
              <div className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                <span>Historical Accuracy</span>
              </div>
              <div className="text-2xl font-black text-emerald-400 font-mono">{stats.hitRate}%</div>
              <div className="text-[10px] text-slate-400">Target hit ratio</div>
            </div>

            <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-4 space-y-1 col-span-2 sm:col-span-1 lg:col-span-2">
              <div className="text-xs text-slate-400 font-medium flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-indigo-400" />
                <span>Active Alpha Setups</span>
              </div>
              <div className="text-2xl font-black text-white font-mono">
                {stats.active} <span className="text-xs font-normal text-slate-400">/ {stats.total} total</span>
              </div>
              <div className="text-[10px] text-slate-400">Updated for today's market session</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Control Bar */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 space-y-4 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Strategy Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {['All', 'Breakout Buy', 'Momentum Surge', 'Institutional Buy', 'Value Unlock', 'Swing Bull'].map((strat) => (
              <button
                key={strat}
                onClick={() => setSelectedStrategy(strat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  selectedStrategy === strat
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'bg-slate-950/60 text-slate-300 hover:bg-white/10 border border-white/5'
                }`}
              >
                {strat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search stock, catalyst or ticker..."
              className="w-full bg-slate-950 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs">
          {/* Secondary Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-white/10 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[11px] text-slate-400">Horizon:</span>
              <select
                value={selectedHorizon}
                onChange={(e) => setSelectedHorizon(e.target.value)}
                className="bg-transparent text-white font-semibold outline-none cursor-pointer"
              >
                <option value="All" className="bg-slate-900">All Horizons</option>
                <option value="Intraday" className="bg-slate-900">Intraday</option>
                <option value="Short Term (1-2 Wks)" className="bg-slate-900">Short Term (1-2 Wks)</option>
                <option value="Medium Term (1-3 Mos)" className="bg-slate-900">Medium Term (1-3 Mos)</option>
                <option value="Long Term" className="bg-slate-900">Long Term</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-white/10 text-slate-300">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[11px] text-slate-400">Risk Profile:</span>
              <select
                value={selectedRisk}
                onChange={(e) => setSelectedRisk(e.target.value)}
                className="bg-transparent text-white font-semibold outline-none cursor-pointer"
              >
                <option value="All" className="bg-slate-900">All Risk Profiles</option>
                <option value="Low Risk" className="bg-slate-900">Low Risk</option>
                <option value="Moderate" className="bg-slate-900">Moderate</option>
                <option value="High Alpha" className="bg-slate-900">High Alpha / High Beta</option>
              </select>
            </div>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 text-slate-400">
            <span>Sort by:</span>
            <div className="flex bg-slate-950 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => setSortKey('upside')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  sortKey === 'upside' ? 'bg-amber-500/20 text-amber-300 font-bold' : 'hover:text-white'
                }`}
              >
                Highest Upside
              </button>
              <button
                onClick={() => setSortKey('rr')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  sortKey === 'rr' ? 'bg-amber-500/20 text-amber-300 font-bold' : 'hover:text-white'
                }`}
              >
                Risk / Reward
              </button>
              <button
                onClick={() => setSortKey('recent')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  sortKey === 'recent' ? 'bg-amber-500/20 text-amber-300 font-bold' : 'hover:text-white'
                }`}
              >
                Latest Added
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Alpha Trade Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCalls.map((call) => {
          const isWatchlisted = watchlist.includes(call.symbol);
          const upsidePercent = Number(
            (((call.targetPrice - call.currentPrice) / call.currentPrice) * 100).toFixed(1)
          );
          const isPosUpside = upsidePercent > 0;

          const riskAmount = Math.max(1, call.currentPrice - call.stopLoss);
          const rewardAmount = Math.max(1, call.targetPrice - call.currentPrice);
          const rrRatio = (rewardAmount / riskAmount).toFixed(1);

          return (
            <div
              key={call.id}
              className="bg-slate-900/90 border border-white/10 hover:border-amber-500/40 rounded-2xl p-5 space-y-4 transition shadow-xl hover:shadow-2xl hover:shadow-amber-500/5 group relative flex flex-col justify-between"
            >
              {/* Card Header */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3
                        onClick={() => onSelectStock(call.symbol)}
                        className="text-lg font-black text-white hover:text-amber-300 transition cursor-pointer flex items-center gap-1.5"
                      >
                        {call.symbol}
                        <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition" />
                      </h3>
                      <span className="bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-mono px-2 py-0.5 rounded-md font-bold">
                        {call.strategy}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 truncate max-w-[200px] mt-0.5">
                      {call.companyName}
                    </div>
                  </div>

                  <button
                    onClick={() => onToggleWatchlist(call.symbol)}
                    className={`p-2 rounded-xl border transition cursor-pointer ${
                      isWatchlisted
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-950 text-slate-400 hover:text-amber-400 border-white/10'
                    }`}
                    title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
                  >
                    <Star className={`w-4 h-4 ${isWatchlisted ? 'fill-slate-950' : ''}`} />
                  </button>
                </div>

                {/* Price & Target Bar */}
                <div className="bg-slate-950/80 rounded-xl p-3 border border-white/5 space-y-2 font-mono">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase">Current Price</div>
                      <div className="text-base font-bold text-white">
                        ₹{call.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[10px] text-slate-400 uppercase">Target Price</div>
                      <div className="text-base font-bold text-emerald-400">
                        ₹{call.targetPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1.5 border-t border-white/5">
                    <span className="text-slate-400">Potential Alpha:</span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded-md ${
                        isPosUpside
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {isPosUpside ? '+' : ''}
                      {upsidePercent}%
                    </span>
                  </div>
                </div>

                {/* Target & Risk Parameters */}
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                  <div className="bg-slate-950/50 p-2 rounded-lg border border-white/5">
                    <div className="text-slate-400">Buy Zone</div>
                    <div className="text-slate-200 font-semibold mt-0.5">₹{call.entryPrice}</div>
                  </div>
                  <div className="bg-slate-950/50 p-2 rounded-lg border border-white/5">
                    <div className="text-slate-400">Stop Loss</div>
                    <div className="text-rose-400 font-semibold mt-0.5">₹{call.stopLoss}</div>
                  </div>
                  <div className="bg-slate-950/50 p-2 rounded-lg border border-white/5">
                    <div className="text-slate-400">Risk : Reward</div>
                    <div className="text-amber-400 font-bold mt-0.5">1 : {rrRatio}</div>
                  </div>
                </div>

                {/* Investment Catalyst Brief */}
                <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-3 space-y-1">
                  <div className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                    <span>Investment Catalyst</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-snug line-clamp-3">
                    {call.catalyst}
                  </p>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <Clock className="w-3 h-3" />
                  <span>{call.horizon}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      onOpenAIAnalyst(
                        `Detailed Alpha Thesis for ${call.symbol} (${call.companyName}): Explain why this stock is recommended at ₹${call.entryPrice} with target ₹${call.targetPrice}. Include fundamental catalysts and technical chart signals.`
                      )
                    }
                    className="text-xs bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>AI Thesis</span>
                  </button>

                  <button
                    onClick={() => onSelectStock(call.symbol)}
                    className="text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>Analyze</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredCalls.length === 0 && (
        <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-12 text-center space-y-3">
          <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Alpha Trades found matching filters</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Try resetting your strategy, horizon, or risk profile filters to discover active institutional trading setups.
          </p>
          <button
            onClick={() => {
              setSelectedStrategy('All');
              setSelectedHorizon('All');
              setSelectedRisk('All');
              setSearchTerm('');
            }}
            className="text-xs bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-xl hover:bg-amber-400 transition cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
};
