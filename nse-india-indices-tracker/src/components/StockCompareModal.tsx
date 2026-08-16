import React, { useState } from 'react';
import {
  X,
  BarChart2,
  TrendingUp,
  TrendingDown,
  Bot,
  Sparkles,
  Layers,
  ArrowUpDown,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from 'recharts';
import { StockQuote } from '../types';

interface StockCompareModalProps {
  selectedSymbols: string[];
  stocks: StockQuote[];
  onClose: () => void;
  onRemoveStock: (symbol: string) => void;
  onSelectStock: (symbol: string) => void;
  onOpenAIAnalyst: (prompt: string) => void;
}

type CompareMetricKey = 'pChange' | 'peRatio' | 'marketCapCr' | 'dividendYield' | 'deliveryPercent' | 'pbRatio';

interface MetricMeta {
  key: CompareMetricKey;
  label: string;
  unit: string;
  description: string;
  format: (val: number) => string;
  isHigherBetter: boolean;
}

const METRICS: MetricMeta[] = [
  {
    key: 'pChange',
    label: '1D Price Change',
    unit: '%',
    description: 'Daily percentage gain/loss',
    format: (val) => `${val >= 0 ? '+' : ''}${val}%`,
    isHigherBetter: true,
  },
  {
    key: 'peRatio',
    label: 'Price to Earnings (P/E)',
    unit: 'x',
    description: 'Valuation metric relative to earnings',
    format: (val) => `${val}x`,
    isHigherBetter: false,
  },
  {
    key: 'marketCapCr',
    label: 'Market Capitalization',
    unit: '₹ Cr',
    description: 'Total market value in Crores',
    format: (val) => `₹${val.toLocaleString('en-IN')} Cr`,
    isHigherBetter: true,
  },
  {
    key: 'dividendYield',
    label: 'Dividend Yield',
    unit: '%',
    description: 'Annual dividend return percentage',
    format: (val) => `${val}%`,
    isHigherBetter: true,
  },
  {
    key: 'deliveryPercent',
    label: 'Delivery Volume',
    unit: '%',
    description: 'Percentage of traded shares taken for delivery',
    format: (val) => `${val}%`,
    isHigherBetter: true,
  },
  {
    key: 'pbRatio',
    label: 'Price to Book (P/B)',
    unit: 'x',
    description: 'Valuation relative to net assets',
    format: (val) => `${val}x`,
    isHigherBetter: false,
  },
];

const STOCK_COLORS = ['#10B981', '#6366F1', '#F59E0B'];

export const StockCompareModal: React.FC<StockCompareModalProps> = ({
  selectedSymbols,
  stocks,
  onClose,
  onRemoveStock,
  onSelectStock,
  onOpenAIAnalyst,
}) => {
  const [selectedMetric, setSelectedMetric] = useState<CompareMetricKey>('pChange');

  // Resolve Stock objects for selected symbols
  const comparedStocks = selectedSymbols
    .map((sym) => stocks.find((s) => s.symbol === sym))
    .filter((s): s is StockQuote => s !== undefined);

  const currentMetricMeta = METRICS.find((m) => m.key === selectedMetric) || METRICS[0];

  // Prepare chart data for single metric bar chart
  const barChartData = comparedStocks.map((stk, idx) => ({
    symbol: stk.symbol,
    companyName: stk.companyName,
    value: Number(stk[selectedMetric]) || 0,
    color: STOCK_COLORS[idx % STOCK_COLORS.length],
  }));

  // Grouped multi-metric comparison data for full comparative breakdown
  const multiMetricData = METRICS.map((m) => {
    const row: any = { metric: m.label, unit: m.unit };
    comparedStocks.forEach((stk) => {
      row[stk.symbol] = Number(stk[m.key]) || 0;
    });
    return row;
  });

  const handleRunAIComparison = () => {
    const symList = comparedStocks.map((s) => `${s.companyName} (${s.symbol})`).join(', ');
    const prompt = `Perform a side-by-side comparative analysis of ${symList} listed on NSE. 
Compare their valuation metrics (P/E, P/B), dividend yield, delivery percentage, and technical momentum to highlight which stock offers the best risk-reward profile today.`;
    onOpenAIAnalyst(prompt);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl max-w-4xl w-full p-6 space-y-6 shadow-2xl my-8 relative overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white tracking-tight">
                  Side-by-Side Stock Comparison
                </h2>
                <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full">
                  {comparedStocks.length} / 3 Stocks
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Comparative performance, valuation metrics, and delivery volume metrics
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Stock Badges */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-950/70 border border-white/10 rounded-xl p-3.5 relative z-10">
          <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">
            Comparing:
          </span>
          {comparedStocks.map((stk, idx) => (
            <div
              key={stk.symbol}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition shadow-sm"
              style={{
                backgroundColor: `${STOCK_COLORS[idx % STOCK_COLORS.length]}15`,
                borderColor: `${STOCK_COLORS[idx % STOCK_COLORS.length]}40`,
                color: STOCK_COLORS[idx % STOCK_COLORS.length],
              }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: STOCK_COLORS[idx % STOCK_COLORS.length] }}
              />
              <span className="text-white font-sans">{stk.symbol}</span>
              <span className="text-slate-400 text-[11px] font-normal">
                (₹{stk.lastPrice.toLocaleString('en-IN')})
              </span>
              <button
                onClick={() => onRemoveStock(stk.symbol)}
                className="ml-1 text-slate-400 hover:text-rose-400 cursor-pointer p-0.5 rounded hover:bg-rose-500/10"
                title="Remove stock"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {comparedStocks.length < 3 && (
            <span className="text-xs text-slate-500 italic ml-auto">
              (You can select up to {3 - comparedStocks.length} more stock{3 - comparedStocks.length > 1 ? 's' : ''})
            </span>
          )}
        </div>

        {/* Metric Selector Bar */}
        <div className="space-y-2 relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 font-mono flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-indigo-400" /> Choose Comparison Metric:
            </span>
            <span className="text-[11px] text-slate-400 italic">
              {currentMetricMeta.description}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {METRICS.map((m) => {
              const isActive = m.key === selectedMetric;
              return (
                <button
                  key={m.key}
                  onClick={() => setSelectedMetric(m.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition border cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/30'
                      : 'bg-slate-950/60 text-slate-400 border-white/10 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* COMPARATIVE BAR CHART SECTION */}
        <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-4 space-y-3 relative z-10">
          <div className="flex items-center justify-between text-xs border-b border-white/5 pb-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <ArrowUpDown className="w-4 h-4 text-emerald-400" />
              {currentMetricMeta.label} Bar Comparison
            </span>
            <span className="text-slate-400 font-mono">
              Unit: {currentMetricMeta.unit}
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barChartData}
                margin={{ top: 20, right: 30, left: 10, bottom: 25 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis
                  dataKey="symbol"
                  stroke="#94A3B8"
                  fontSize={12}
                  tickLine={false}
                  tick={({ x, y, payload }) => (
                    <g transform={`translate(${x},${y})`}>
                      <text
                        x={0}
                        y={0}
                        dy={14}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontWeight="bold"
                        fontSize={12}
                        fontFamily="monospace"
                      >
                        {payload.value}
                      </text>
                    </g>
                  )}
                />
                <YAxis
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) =>
                    val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`
                  }
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 border border-indigo-500/40 p-2.5 rounded-xl shadow-xl text-xs font-mono space-y-1">
                          <div className="font-bold text-white">{data.symbol}</div>
                          <div className="text-[11px] text-slate-400">{data.companyName}</div>
                          <div className="text-indigo-300 font-bold mt-1">
                            {currentMetricMeta.label}: {currentMetricMeta.format(data.value)}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={60}>
                  {barChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SIDE-BY-SIDE FINANCIAL METRICS TABLE */}
        <div className="bg-slate-950/70 border border-white/10 rounded-2xl overflow-hidden relative z-10">
          <div className="p-3.5 bg-slate-900 border-b border-white/10 flex items-center justify-between">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Detailed Metric Breakdown
            </h4>
            <span className="text-[11px] text-slate-400">
              *Green badge denotes top value across selection
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-900/60 border-b border-white/10 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="py-3 px-4">Metric</th>
                  {comparedStocks.map((stk, idx) => (
                    <th key={stk.symbol} className="py-3 px-4 text-right font-bold text-white">
                      <span className="flex items-center justify-end gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: STOCK_COLORS[idx % STOCK_COLORS.length] }}
                        />
                        {stk.symbol}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono">
                {/* Last Traded Price */}
                <tr className="hover:bg-white/5">
                  <td className="py-3 px-4 text-slate-300 font-sans font-medium">LTP (₹)</td>
                  {comparedStocks.map((stk) => (
                    <td key={stk.symbol} className="py-3 px-4 text-right font-bold text-white">
                      ₹{stk.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  ))}
                </tr>

                {/* 1D % Change */}
                <tr className="hover:bg-white/5">
                  <td className="py-3 px-4 text-slate-300 font-sans font-medium">1D Change (%)</td>
                  {comparedStocks.map((stk) => {
                    const isPos = stk.change >= 0;
                    return (
                      <td key={stk.symbol} className="py-3 px-4 text-right">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full font-bold ${
                            isPos
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {isPos ? '+' : ''}
                          {stk.pChange}%
                        </span>
                      </td>
                    );
                  })}
                </tr>

                {/* Market Cap */}
                <tr className="hover:bg-white/5">
                  <td className="py-3 px-4 text-slate-300 font-sans font-medium">Market Cap (₹ Cr)</td>
                  {comparedStocks.map((stk) => (
                    <td key={stk.symbol} className="py-3 px-4 text-right text-slate-200">
                      ₹{stk.marketCapCr.toLocaleString('en-IN')}
                    </td>
                  ))}
                </tr>

                {/* P/E Ratio */}
                <tr className="hover:bg-white/5">
                  <td className="py-3 px-4 text-slate-300 font-sans font-medium">P/E Ratio</td>
                  {comparedStocks.map((stk) => (
                    <td key={stk.symbol} className="py-3 px-4 text-right text-slate-200">
                      {stk.peRatio}x
                    </td>
                  ))}
                </tr>

                {/* P/B Ratio */}
                <tr className="hover:bg-white/5">
                  <td className="py-3 px-4 text-slate-300 font-sans font-medium">P/B Ratio</td>
                  {comparedStocks.map((stk) => (
                    <td key={stk.symbol} className="py-3 px-4 text-right text-slate-200">
                      {stk.pbRatio}x
                    </td>
                  ))}
                </tr>

                {/* Dividend Yield */}
                <tr className="hover:bg-white/5">
                  <td className="py-3 px-4 text-slate-300 font-sans font-medium">Dividend Yield %</td>
                  {comparedStocks.map((stk) => (
                    <td key={stk.symbol} className="py-3 px-4 text-right text-blue-400 font-semibold">
                      {stk.dividendYield}%
                    </td>
                  ))}
                </tr>

                {/* Delivery % */}
                <tr className="hover:bg-white/5">
                  <td className="py-3 px-4 text-slate-300 font-sans font-medium">Delivery %</td>
                  {comparedStocks.map((stk) => (
                    <td key={stk.symbol} className="py-3 px-4 text-right text-emerald-400 font-semibold">
                      {stk.deliveryPercent}%
                    </td>
                  ))}
                </tr>

                {/* Industry */}
                <tr className="hover:bg-white/5">
                  <td className="py-3 px-4 text-slate-300 font-sans font-medium">Industry</td>
                  {comparedStocks.map((stk) => (
                    <td key={stk.symbol} className="py-3 px-4 text-right text-slate-400 font-sans">
                      {stk.industry}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-4 relative z-10">
          <button
            onClick={handleRunAIComparison}
            className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-2.5 px-5 rounded-xl transition shadow-lg flex items-center justify-center gap-2 text-xs cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" /> Generate AI Comparison Report
          </button>

          <button
            onClick={onClose}
            className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 px-5 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
