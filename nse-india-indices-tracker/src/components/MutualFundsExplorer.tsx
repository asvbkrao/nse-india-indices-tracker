import React, { useState, useMemo } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Star,
  Search,
  Filter,
  Calculator,
  ExternalLink,
  Bot,
  Sparkles,
  PieChart,
  DollarSign,
  ShieldAlert,
  ChevronRight,
  Info,
  CheckCircle2,
  ArrowUpRight,
  Layers,
  X,
  Award,
  Zap,
} from 'lucide-react';
import { MutualFundScheme } from '../types';

interface MutualFundsExplorerProps {
  funds: MutualFundScheme[];
  onOpenAIAnalyst: (prompt: string) => void;
}

export const MutualFundsExplorer: React.FC<MutualFundsExplorerProps> = ({
  funds,
  onOpenAIAnalyst,
}) => {
  // Category & Filter States
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedRating, setSelectedRating] = useState<number>(0); // 0 = All
  const [selectedRisk, setSelectedRisk] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<
    'returns3Y' | 'returns1Y' | 'returns5Y' | 'aumCr' | 'expenseRatio' | 'ratingStars'
  >('returns3Y');

  // Selected Fund Modal State
  const [selectedFundModal, setSelectedFundModal] = useState<MutualFundScheme | null>(null);

  // SIP Calculator States
  const [calcMode, setCalcMode] = useState<'SIP' | 'Lumpsum'>('SIP');
  const [monthlySip, setMonthlySip] = useState<number>(5000);
  const [lumpsumAmount, setLumpsumAmount] = useState<number>(100000);
  const [expectedReturnRate, setExpectedReturnRate] = useState<number>(15);
  const [investmentYears, setInvestmentYears] = useState<number>(10);

  // SIP Calculation
  const sipResults = useMemo(() => {
    const months = investmentYears * 12;
    const monthlyRate = expectedReturnRate / 12 / 100;

    if (calcMode === 'SIP') {
      const invested = monthlySip * months;
      // Future Value of SIP formula = P * [((1 + i)^n - 1) / i] * (1 + i)
      const futureValue =
        monthlyRate > 0
          ? monthlySip *
            (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate))
          : invested;
      const totalGains = Math.max(0, futureValue - invested);
      return {
        totalInvested: Math.round(invested),
        estimatedGains: Math.round(totalGains),
        totalCorpus: Math.round(futureValue),
      };
    } else {
      const invested = lumpsumAmount;
      // Future Value of Lumpsum = P * (1 + r)^n
      const futureValue = lumpsumAmount * Math.pow(1 + expectedReturnRate / 100, investmentYears);
      const totalGains = Math.max(0, futureValue - invested);
      return {
        totalInvested: Math.round(invested),
        estimatedGains: Math.round(totalGains),
        totalCorpus: Math.round(futureValue),
      };
    }
  }, [calcMode, monthlySip, lumpsumAmount, expectedReturnRate, investmentYears]);

  // Filtered & Sorted Funds
  const filteredFunds = useMemo(() => {
    return funds
      .filter((fund) => {
        if (selectedCategory !== 'All' && fund.category !== selectedCategory) return false;
        if (selectedRating > 0 && fund.ratingStars < selectedRating) return false;
        if (selectedRisk !== 'All' && fund.riskLevel !== selectedRisk) return false;

        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase();
          const nameMatch = fund.schemeName.toLowerCase().includes(q);
          const amcMatch = fund.amcName.toLowerCase().includes(q);
          const subMatch = fund.subCategory.toLowerCase().includes(q);
          if (!nameMatch && !amcMatch && !subMatch) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'expenseRatio') return a.expenseRatio - b.expenseRatio; // Lower is better
        return (b[sortBy] as number) - (a[sortBy] as number); // Higher is better
      });
  }, [funds, selectedCategory, selectedRating, selectedRisk, searchTerm, sortBy]);

  // Calculate top metrics
  const best3YFund = useMemo(() => {
    return [...funds].sort((a, b) => b.returns3Y - a.returns3Y)[0];
  }, [funds]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Mutual Funds Header Banner */}
      <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 lg:p-8 shadow-2xl overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow-lg shadow-blue-500/20">
                <Wallet className="w-3.5 h-3.5 fill-white" />
                <span>Mutual Funds Screener & SIP Hub</span>
              </span>
              <span className="bg-white/10 text-slate-200 border border-white/10 text-xs px-2.5 py-0.5 rounded-full font-mono font-semibold">
                Direct Growth Schemes & Wealth Analytics
              </span>
            </div>

            <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              India Mutual Fund Screener & Wealth Builder
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              Scan top-rated direct growth mutual fund schemes across Equity, Small Cap, Flexi Cap, ELSS Tax Savers, Debt, and Index Funds. Calculate long-term wealth compound return and consult Gemini AI for optimal asset allocation.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() =>
                  onOpenAIAnalyst(
                    'Analyze the top performing Direct Growth Mutual Funds in India right now. Compare Parag Parikh Flexi Cap vs Quant Small Cap and recommend a balanced monthly SIP allocation.'
                  )
                }
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer"
              >
                <Bot className="w-4 h-4 text-white" />
                <span>AI Mutual Fund Portfolio Advisor</span>
              </button>
              <button
                onClick={() => {
                  window.scrollTo({ top: 420, behavior: 'smooth' });
                }}
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-blue-400" />
                <span>Calculate SIP Returns</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 gap-3 shrink-0 sm:min-w-[320px]">
            <div className="bg-slate-950/80 border border-emerald-500/30 rounded-2xl p-4 space-y-1">
              <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Top 3Y CAGR</span>
              </div>
              <div className="text-2xl font-black text-emerald-400 font-mono">
                {best3YFund ? `${best3YFund.returns3Y}%` : '31.2%'}
              </div>
              <div className="text-[10px] text-slate-400 truncate max-w-[130px]">
                {best3YFund?.schemeName || 'Quant Small Cap'}
              </div>
            </div>

            <div className="bg-slate-950/80 border border-indigo-500/30 rounded-2xl p-4 space-y-1">
              <div className="text-[11px] text-indigo-400 font-medium flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                <span>Schemes Tracked</span>
              </div>
              <div className="text-2xl font-black text-indigo-300 font-mono">{funds.length}</div>
              <div className="text-[10px] text-slate-400">Direct Growth Funds</div>
            </div>

            <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 space-y-1 col-span-2">
              <div className="text-[11px] text-amber-300 font-medium flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tax Saver (80C) ELSS Option</span>
              </div>
              <div className="text-xs text-slate-200">
                Save up to <strong className="text-amber-300 font-mono">₹46,800 tax/yr</strong> under Sec 80C with 3-yr lock-in.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SIP & Lumpsum Calculator Panel */}
      <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-blue-500/20 border border-blue-500/30 rounded-xl">
              <Calculator className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Compound Wealth SIP & Lumpsum Calculator
              </h3>
              <p className="text-xs text-slate-400">
                Simulate potential wealth accumulation over time with rupee cost averaging.
              </p>
            </div>
          </div>

          {/* SIP / Lumpsum Mode Toggle */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setCalcMode('SIP')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                calcMode === 'SIP'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly SIP
            </button>
            <button
              onClick={() => setCalcMode('Lumpsum')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                calcMode === 'Lumpsum'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              One-Time Lumpsum
            </button>
          </div>
        </div>

        {/* Sliders and Result Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Sliders Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Amount Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-medium">
                  {calcMode === 'SIP' ? 'Monthly Investment (₹)' : 'Lumpsum Amount (₹)'}
                </span>
                <span className="font-mono font-bold text-white text-sm bg-slate-950 border border-white/10 px-3 py-1 rounded-lg">
                  ₹
                  {calcMode === 'SIP'
                    ? monthlySip.toLocaleString('en-IN')
                    : lumpsumAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min={calcMode === 'SIP' ? 500 : 5000}
                max={calcMode === 'SIP' ? 100000 : 2000000}
                step={calcMode === 'SIP' ? 500 : 5000}
                value={calcMode === 'SIP' ? monthlySip : lumpsumAmount}
                onChange={(e) =>
                  calcMode === 'SIP'
                    ? setMonthlySip(Number(e.target.value))
                    : setLumpsumAmount(Number(e.target.value))
                }
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Expected Return Rate Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-medium">Expected Annual Return Rate (%)</span>
                <span className="font-mono font-bold text-emerald-400 text-sm bg-slate-950 border border-emerald-500/20 px-3 py-1 rounded-lg">
                  {expectedReturnRate}% p.a.
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={30}
                step={0.5}
                value={expectedReturnRate}
                onChange={(e) => setExpectedReturnRate(Number(e.target.value))}
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            {/* Tenure Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-medium">Time Horizon (Years)</span>
                <span className="font-mono font-bold text-indigo-300 text-sm bg-slate-950 border border-white/10 px-3 py-1 rounded-lg">
                  {investmentYears} Years
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                step={1}
                value={investmentYears}
                onChange={(e) => setInvestmentYears(Number(e.target.value))}
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="lg:col-span-5 bg-slate-950 border border-white/10 rounded-2xl p-5 space-y-4 shadow-2xl">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
              Projected Wealth ({investmentYears} Yr Horizon)
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-900/80 p-3 rounded-xl border border-white/5 space-y-1">
                <span className="text-slate-400 block text-[10px]">Total Invested</span>
                <span className="text-white font-mono font-bold text-sm">
                  ₹{sipResults.totalInvested.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-emerald-500/20 space-y-1">
                <span className="text-emerald-400 block text-[10px]">Estimated Returns</span>
                <span className="text-emerald-400 font-mono font-bold text-sm">
                  +₹{sipResults.estimatedGains.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-950 to-indigo-950 border border-blue-500/30 p-4 rounded-xl space-y-1">
              <span className="text-xs text-blue-300 font-medium block">
                Total Estimated Maturity Corpus
              </span>
              <div className="text-2xl font-black text-white font-mono">
                ₹{sipResults.totalCorpus.toLocaleString('en-IN')}
              </div>
            </div>

            {/* Visual Ratio Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Invested: {((sipResults.totalInvested / sipResults.totalCorpus) * 100).toFixed(0)}%</span>
                <span className="text-emerald-400">Wealth Gain: {((sipResults.estimatedGains / sipResults.totalCorpus) * 100).toFixed(0)}%</span>
              </div>
              <div className="h-2.5 w-full bg-slate-900 rounded-full overflow-hidden flex">
                <div
                  className="bg-blue-500 transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (sipResults.totalInvested / sipResults.totalCorpus) * 100)}%`,
                  }}
                ></div>
                <div
                  className="bg-emerald-500 transition-all duration-500"
                  style={{
                    width: `${Math.max(0, (sipResults.estimatedGains / sipResults.totalCorpus) * 100)}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Category Bar */}
      <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-4 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {['All', 'Equity', 'ELSS', 'Index', 'Hybrid', 'Debt', 'Sectoral'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'bg-slate-950 text-slate-300 hover:bg-white/10 border border-white/10'
                }`}
              >
                {cat === 'ELSS' ? 'ELSS Tax Saver' : cat}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search scheme, AMC or category..."
              className="w-full bg-slate-950 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
          </div>
        </div>

        {/* Secondary Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Minimum Star Rating */}
            <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-white/10 text-slate-300">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-[11px] text-slate-400">Rating:</span>
              <select
                value={selectedRating}
                onChange={(e) => setSelectedRating(Number(e.target.value))}
                className="bg-transparent text-white font-semibold outline-none cursor-pointer"
              >
                <option value={0} className="bg-slate-900">All Stars</option>
                <option value={5} className="bg-slate-900">5 Star Rated</option>
                <option value={4} className="bg-slate-900">4+ Star Rated</option>
              </select>
            </div>

            {/* Risk Filter */}
            <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-white/10 text-slate-300">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span className="text-[11px] text-slate-400">Risk Profile:</span>
              <select
                value={selectedRisk}
                onChange={(e) => setSelectedRisk(e.target.value)}
                className="bg-transparent text-white font-semibold outline-none cursor-pointer"
              >
                <option value="All" className="bg-slate-900">All Risk Levels</option>
                <option value="Moderate" className="bg-slate-900">Moderate Risk</option>
                <option value="High" className="bg-slate-900">High Risk</option>
                <option value="Very High" className="bg-slate-900">Very High Risk</option>
              </select>
            </div>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-xl border border-white/10 text-slate-300">
            <span className="text-[11px] text-slate-400 font-mono">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-white font-bold outline-none cursor-pointer"
            >
              <option value="returns3Y" className="bg-slate-900">3-Yr CAGR Return</option>
              <option value="returns1Y" className="bg-slate-900">1-Yr Return</option>
              <option value="returns5Y" className="bg-slate-900">5-Yr CAGR Return</option>
              <option value="aumCr" className="bg-slate-900">Largest AUM (₹ Cr)</option>
              <option value="expenseRatio" className="bg-slate-900">Lowest Expense Ratio</option>
              <option value="ratingStars" className="bg-slate-900">Star Rating</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mutual Funds Table */}
      <div className="bg-slate-900/90 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-white/10 font-mono uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Scheme Name & AMC</th>
                <th className="py-3.5 px-4">Category & Risk</th>
                <th className="py-3.5 px-4 text-center">Rating</th>
                <th className="py-3.5 px-4 text-right">NAV (₹)</th>
                <th className="py-3.5 px-4 text-right">1Y Return</th>
                <th className="py-3.5 px-4 text-right">3Y CAGR</th>
                <th className="py-3.5 px-4 text-right">5Y CAGR</th>
                <th className="py-3.5 px-4 text-right">AUM (₹ Cr)</th>
                <th className="py-3.5 px-4 text-right">Expense Ratio</th>
                <th className="py-3.5 px-4 text-right">Min SIP</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {filteredFunds.map((fund) => {
                return (
                  <tr
                    key={fund.id}
                    className="hover:bg-slate-800/50 transition group cursor-pointer"
                    onClick={() => setSelectedFundModal(fund)}
                  >
                    {/* Scheme Name */}
                    <td className="py-3.5 px-4 max-w-[240px]">
                      <div className="font-bold text-white group-hover:text-blue-300 transition text-sm leading-tight">
                        {fund.schemeName}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{fund.amcName}</div>
                    </td>

                    {/* Category & Risk */}
                    <td className="py-3.5 px-4">
                      <span className="bg-white/5 border border-white/10 text-slate-200 px-2 py-0.5 rounded text-[10px] font-semibold block w-fit">
                        {fund.subCategory}
                      </span>
                      <span className="text-[10px] text-slate-400 mt-0.5 block font-mono">
                        {fund.riskLevel} Risk
                      </span>
                    </td>

                    {/* Star Rating */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < fund.ratingStars
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    </td>

                    {/* NAV */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-white">
                      ₹{fund.nav.toFixed(2)}
                      <span
                        className={`block text-[10px] ${
                          fund.navpChange >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {fund.navpChange >= 0 ? '+' : ''}
                        {fund.navpChange}%
                      </span>
                    </td>

                    {/* 1Y Return */}
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-emerald-400">
                      +{fund.returns1Y}%
                    </td>

                    {/* 3Y Return */}
                    <td className="py-3.5 px-4 text-right font-mono font-black text-emerald-400 text-sm bg-emerald-500/5">
                      +{fund.returns3Y}%
                    </td>

                    {/* 5Y Return */}
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-emerald-400">
                      +{fund.returns5Y}%
                    </td>

                    {/* AUM */}
                    <td className="py-3.5 px-4 text-right font-mono text-slate-300">
                      ₹{fund.aumCr.toLocaleString('en-IN')} Cr
                    </td>

                    {/* Expense Ratio */}
                    <td className="py-3.5 px-4 text-right font-mono text-slate-300">
                      {fund.expenseRatio}%
                    </td>

                    {/* Min SIP */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-blue-300">
                      ₹{fund.minSipAmount}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div
                        className="flex items-center justify-end gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => setSelectedFundModal(fund)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600/20 text-blue-300 border border-blue-500/30 hover:bg-blue-600/30 transition text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <span>Holdings</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>

                        <button
                          onClick={() =>
                            onOpenAIAnalyst(
                              `Provide an in-depth review of ${fund.schemeName} (${fund.amcName}). Highlight its 3-year CAGR performance, risk-adjusted returns, top stock holdings, and fit for long-term investors.`
                            )
                          }
                          className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 transition cursor-pointer"
                          title="AI Fund Analysis"
                        >
                          <Bot className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Scheme Modal Drawer */}
      {selectedFundModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/20 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                  {selectedFundModal.subCategory}
                </span>
                <h3 className="text-xl font-bold text-white leading-snug">
                  {selectedFundModal.schemeName}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedFundModal.amcName} • Fund Manager: {selectedFundModal.fundManager}
                </p>
              </div>

              <button
                onClick={() => setSelectedFundModal(null)}
                className="p-2 rounded-xl bg-white/10 text-slate-300 hover:text-white hover:bg-white/20 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metric Highlights Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="bg-slate-950 p-3 rounded-2xl border border-white/5 space-y-0.5">
                <span className="text-slate-400 text-[10px]">Current NAV</span>
                <div className="text-base font-bold text-white">₹{selectedFundModal.nav.toFixed(2)}</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-2xl border border-emerald-500/20 space-y-0.5">
                <span className="text-emerald-400 text-[10px]">3-Year CAGR</span>
                <div className="text-base font-bold text-emerald-400">
                  +{selectedFundModal.returns3Y}%
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-2xl border border-white/5 space-y-0.5">
                <span className="text-slate-400 text-[10px]">AUM (Cr)</span>
                <div className="text-base font-bold text-slate-200">
                  ₹{selectedFundModal.aumCr.toLocaleString('en-IN')} Cr
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-2xl border border-white/5 space-y-0.5">
                <span className="text-slate-400 text-[10px]">Expense Ratio</span>
                <div className="text-base font-bold text-indigo-300">
                  {selectedFundModal.expenseRatio}%
                </div>
              </div>
            </div>

            {/* Asset Allocation Breakdown */}
            <div className="bg-slate-950 border border-white/10 rounded-2xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                <PieChart className="w-4 h-4 text-blue-400" />
                Asset Allocation Breakdown
              </h4>

              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                <div className="bg-slate-900 p-2 rounded-xl border border-blue-500/20">
                  <span className="text-slate-400 text-[10px] block">Equity</span>
                  <span className="text-blue-400 font-bold">{selectedFundModal.assetAllocation.equity}%</span>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-indigo-500/20">
                  <span className="text-slate-400 text-[10px] block">Debt / Bonds</span>
                  <span className="text-indigo-400 font-bold">{selectedFundModal.assetAllocation.debt}%</span>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-amber-500/20">
                  <span className="text-slate-400 text-[10px] block">Cash Equiv.</span>
                  <span className="text-amber-300 font-bold">{selectedFundModal.assetAllocation.cash}%</span>
                </div>
              </div>
            </div>

            {/* Top Stock / Asset Holdings */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-400" />
                Top Portfolio Holdings
              </h4>

              <div className="bg-slate-950 border border-white/10 rounded-2xl divide-y divide-white/5 overflow-hidden text-xs">
                {selectedFundModal.topHoldings.map((h, i) => (
                  <div key={i} className="p-3 flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{h.name}</span>
                    <span className="font-mono font-bold text-emerald-400">{h.weight}% Weight</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Exit Load & Rules */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-white/10 space-y-1 text-xs">
              <span className="text-slate-400 font-semibold block text-[11px]">Exit Load Policy:</span>
              <p className="text-slate-300 leading-snug">{selectedFundModal.exitLoad}</p>
            </div>

            {/* Modal Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
              <button
                onClick={() => {
                  setExpectedReturnRate(selectedFundModal.returns3Y);
                  setSelectedFundModal(null);
                  window.scrollTo({ top: 400, behavior: 'smooth' });
                }}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Calculator className="w-4 h-4" />
                <span>Simulate SIP with {selectedFundModal.returns3Y}% Return</span>
              </button>

              <button
                onClick={() => {
                  const scheme = selectedFundModal.schemeName;
                  setSelectedFundModal(null);
                  onOpenAIAnalyst(`Give me a detailed portfolio analysis and investment strategy for ${scheme}.`);
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Bot className="w-4 h-4" />
                <span>Ask AI Analyst</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
