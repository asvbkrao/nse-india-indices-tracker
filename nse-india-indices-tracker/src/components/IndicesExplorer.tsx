import React, { useState } from 'react';
import {
  PieChart as PieChartIcon,
  BookOpen,
  CheckCircle2,
  Calendar,
  Layers,
  BarChart2,
  TrendingUp,
  Info,
  Building,
  ExternalLink,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { IndexData, IndexFactsheet, SectorWeightage } from '../types';

interface IndicesExplorerProps {
  indices: IndexData[];
  selectedIndexSymbol: string;
  onSelectIndex: (symbol: string) => void;
  factsheet: IndexFactsheet | null;
  sectorWeightages: SectorWeightage[];
  onSelectStock: (symbol: string) => void;
}

export const IndicesExplorer: React.FC<IndicesExplorerProps> = ({
  indices,
  selectedIndexSymbol,
  onSelectIndex,
  factsheet,
  sectorWeightages,
  onSelectStock,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showFactsheetModal, setShowFactsheetModal] = useState<boolean>(false);

  const categories = ['All', 'Broad Market', 'Sectoral', 'Thematic & Strategy'];

  const filteredIndices =
    selectedCategory === 'All'
      ? indices
      : indices.filter((i) => i.category === selectedCategory);

  const selectedIndex =
    indices.find((i) => i.symbol.toUpperCase() === selectedIndexSymbol.toUpperCase()) ||
    indices[0];

  const returnsComparisonData = indices.slice(0, 6).map((idx) => ({
    name: idx.symbol,
    '1Y Return (%)': idx.oneYearReturn || 15,
    '3Y Return (%)': idx.threeYearReturn || 12,
    '5Y Return (%)': idx.fiveYearReturn || 10,
  }));

  return (
    <div className="space-y-6">
      {/* Top Banner introducing nseindices.com */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-0.5 rounded-full">
                nseindices.com Official Suite
              </span>
              <span className="text-xs text-slate-400">
                NSE Indices Limited (Formerly IISL)
              </span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1.5">
              Indian Benchmark & Strategy Indices Analytics
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Analyze broad market benchmarks, sector allocation, valuation multiples (PE/PB), and constituent weightages.
            </p>
          </div>

          <button
            onClick={() => setShowFactsheetModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg transition border border-white/20 shrink-0"
          >
            <BookOpen className="w-4 h-4" />
            <span>View Index Factsheet & Methodology</span>
          </button>
        </div>
      </div>

      {/* Category Tabs & Index Selector Carousel */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md border border-white/20'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {filteredIndices.map((idx) => {
            const isSelected = idx.symbol === selectedIndex.symbol;
            const isPos = idx.change >= 0;
            return (
              <button
                key={idx.symbol}
                onClick={() => onSelectIndex(idx.symbol)}
                className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between backdrop-blur-md ${
                  isSelected
                    ? 'bg-gradient-to-br from-blue-600/30 to-indigo-600/30 border-blue-500 ring-1 ring-blue-500/50 shadow-lg shadow-blue-500/20'
                    : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10'
                }`}
              >
                <div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">{idx.category}</div>
                  <div className="font-bold text-xs text-white truncate mt-0.5">{idx.symbol}</div>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between font-mono">
                  <span className="text-xs text-slate-200">{idx.lastPrice.toLocaleString('en-IN')}</span>
                  <span className={`text-[10px] font-semibold ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isPos ? '+' : ''}
                    {idx.pChange}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Index Detailed Overview Card */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-2xl font-bold text-white tracking-tight">{selectedIndex.symbol}</h3>
              <span className="text-xs font-semibold bg-white/10 text-slate-300 px-3 py-0.5 rounded-full border border-white/10">
                {selectedIndex.category}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">{selectedIndex.description}</p>
          </div>

          <div className="text-right">
            <div className="text-3xl font-bold text-white font-mono">
              ₹{selectedIndex.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div
              className={`font-mono text-sm font-semibold ${
                selectedIndex.change >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {selectedIndex.change >= 0 ? '+' : ''}
              {selectedIndex.change.toFixed(2)} ({selectedIndex.change >= 0 ? '+' : ''}
              {selectedIndex.pChange}%)
            </div>
          </div>
        </div>

        {/* Index Valuation Multiples */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono">
          <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase font-sans">Index P/E Ratio</div>
            <div className="text-lg font-bold text-white mt-0.5">{selectedIndex.pe || '22.85'}</div>
          </div>
          <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase font-sans">Index P/B Ratio</div>
            <div className="text-lg font-bold text-white mt-0.5">{selectedIndex.pb || '3.65'}</div>
          </div>
          <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase font-sans">Dividend Yield</div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">{selectedIndex.dy || '1.25'}%</div>
          </div>
          <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase font-sans">1-Year CAGR</div>
            <div className="text-lg font-bold text-blue-400 mt-0.5">+{selectedIndex.oneYearReturn || 18.4}%</div>
          </div>
          <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase font-sans">3-Year CAGR</div>
            <div className="text-lg font-bold text-indigo-400 mt-0.5">+{selectedIndex.threeYearReturn || 15.2}%</div>
          </div>
          <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10">
            <div className="text-[10px] text-slate-400 uppercase font-sans">52-Wk High</div>
            <div className="text-lg font-bold text-slate-200 mt-0.5">{selectedIndex.yearHigh.toLocaleString('en-IN')}</div>
          </div>
        </div>

        {/* Donut Chart & Sector Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Donut Chart */}
          <div className="bg-slate-950/60 backdrop-blur-md p-5 rounded-2xl border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-white text-sm flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-blue-400" /> Sector Weightage Distribution
              </h4>
              <span className="text-[10px] text-slate-400 font-mono">Free-Float Capped</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sectorWeightages}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="weightagePercent"
                    nameKey="sector"
                  >
                    {sectorWeightages.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [`${val}%`, 'Weightage']}
                    contentStyle={{ backgroundColor: '#020617', borderColor: 'rgba(255,255,255,0.15)', color: '#f8fafc', borderRadius: '12px', fontSize: '12px', backdropFilter: 'blur(12px)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sector Breakdown Table */}
          <div className="bg-slate-950/60 backdrop-blur-md p-5 rounded-2xl border border-white/10 space-y-3">
            <h4 className="font-bold text-white text-sm">Sector Allocation Table</h4>
            <div className="overflow-y-auto max-h-64 pr-1">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 uppercase font-semibold text-[10px]">
                    <th className="py-2">Sector</th>
                    <th className="py-2 text-right">Weight (%)</th>
                    <th className="py-2 text-right">Top Constituent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {sectorWeightages.map((sw) => (
                    <tr key={sw.sector} className="hover:bg-white/5 transition">
                      <td className="py-2.5 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: sw.color }}></span>
                        <span className="text-slate-200 font-medium truncate max-w-[180px]">{sw.sector}</span>
                      </td>
                      <td className="py-2.5 text-right font-mono font-bold text-white">
                        {sw.weightagePercent}%
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => onSelectStock(sw.topStock)}
                          className="font-mono text-blue-400 hover:underline text-[11px]"
                        >
                          {sw.topStock}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Index Top Constituents */}
        {factsheet && (
          <div className="space-y-3 pt-2">
            <h4 className="font-bold text-white text-sm">Top Index Constituents Weightage</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
              {factsheet.topHoldings.map((holding) => (
                <div
                  key={holding.symbol}
                  onClick={() => onSelectStock(holding.symbol)}
                  className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10 hover:border-blue-500/50 cursor-pointer transition group"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs text-white group-hover:text-blue-400 transition">
                      {holding.symbol}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {holding.weight}%
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate mt-1">
                    {holding.companyName}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Historical Performance Bar Chart Comparison */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-indigo-400" /> Multi-Year Return Comparison Across Indices
        </h3>
        <p className="text-xs text-slate-400">
          Comparing 1-Year, 3-Year, and 5-Year CAGR returns across key NSE broad & strategy indices.
        </p>

        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={returnsComparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
              <Tooltip
                contentStyle={{ backgroundColor: '#020617', borderColor: 'rgba(255,255,255,0.15)', color: '#f8fafc', borderRadius: '12px', fontSize: '12px', backdropFilter: 'blur(12px)' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="1Y Return (%)" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="3Y Return (%)" fill="#6366F1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="5Y Return (%)" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Index Factsheet Modal */}
      {showFactsheetModal && factsheet && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/20 rounded-3xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-300 bg-blue-500/20 border border-blue-500/30 px-2.5 py-0.5 rounded-full">
                  Official Factsheet
                </span>
                <h3 className="text-xl font-bold text-white mt-2">{factsheet.name} Methodology</h3>
                <p className="text-xs text-slate-400">Managed by NSE Indices Limited</p>
              </div>
              <button
                onClick={() => setShowFactsheetModal(false)}
                className="text-slate-400 hover:text-white text-xs bg-white/10 hover:bg-white/20 border border-white/10 px-3 py-1.5 rounded-xl transition"
              >
                Close ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase font-sans">Base Date</div>
                <div className="text-slate-200 font-semibold mt-0.5">{factsheet.baseDate}</div>
              </div>
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase font-sans">Base Value</div>
                <div className="text-slate-200 font-semibold mt-0.5">{factsheet.baseValue}</div>
              </div>
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase font-sans">Rebalancing</div>
                <div className="text-slate-200 font-semibold mt-0.5">{factsheet.rebalancingFrequency}</div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-300">
                Methodology Summary
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-white/10">
                {factsheet.methodologySummary}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-300">
                Key Index Benefits
              </h4>
              <ul className="space-y-2 text-xs text-slate-300">
                {factsheet.keyBenefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-2.5 bg-slate-950/60 p-3 rounded-xl border border-white/10">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowFactsheetModal(false)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs py-2.5 px-6 rounded-xl transition border border-white/20 shadow-lg"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
