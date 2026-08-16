import React, { useState } from 'react';
import {
  Layers,
  TrendingUp,
  TrendingDown,
  Info,
  Sparkles,
  BarChart2,
  AlertCircle,
  Zap,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { OptionChainSummary } from '../types';

interface OptionChainViewerProps {
  optionChain: OptionChainSummary;
  onOpenAIAnalyst: (prompt: string) => void;
}

export const OptionChainViewer: React.FC<OptionChainViewerProps> = ({
  optionChain,
  onOpenAIAnalyst,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>('NIFTY');
  const [selectedExpiry, setSelectedExpiry] = useState<string>(optionChain.expiryDate);

  const pcr = optionChain.pcr;
  let pcrSentiment = 'Neutral';
  let pcrBadgeColor = 'bg-slate-800 text-slate-300 border-slate-700';

  if (pcr >= 1.2) {
    pcrSentiment = 'Bullish (Put Writing Heavy)';
    pcrBadgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  } else if (pcr >= 0.9) {
    pcrSentiment = 'Neutral / Rangebound';
    pcrBadgeColor = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
  } else {
    pcrSentiment = 'Bearish (Call Writing Heavy)';
    pcrBadgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  }

  const chartData = optionChain.rows.map((row) => ({
    strike: row.strikePrice,
    'Call Open Interest': Math.round(row.callOI / 1000),
    'Put Open Interest': Math.round(row.putOI / 1000),
  }));

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-0.5 rounded-full">
                NSE F&O Derivatives Desk
              </span>
              <span className="text-xs text-slate-400">Live Option Matrix</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1.5">
              Index Option Chain & Volatility Analytics
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Analyze Call & Put Open Interest (OI), Implied Volatility (IV), Put-Call Ratio (PCR), and Max Pain.
            </p>
          </div>

          {/* Selectors */}
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">
                Underlying Symbol
              </label>
              <select
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500/60 font-semibold"
              >
                <option value="NIFTY" className="bg-slate-900 text-white">NIFTY 50</option>
                <option value="BANKNIFTY" className="bg-slate-900 text-white">NIFTY BANK</option>
                <option value="FINNIFTY" className="bg-slate-900 text-white">FIN NIFTY</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">
                Expiry Date
              </label>
              <select
                value={selectedExpiry}
                onChange={(e) => setSelectedExpiry(e.target.value)}
                className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500/60 font-semibold"
              >
                {optionChain.expiryDatesList.map((exp) => (
                  <option key={exp} value={exp} className="bg-slate-900 text-white">
                    {exp}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Option Chain Key Sentiment Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 font-mono">
          <div className="bg-slate-950/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-sans">Underlying Spot Price</span>
            <div className="text-2xl font-bold text-white">
              ₹{optionChain.underlyingValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-slate-400 font-sans">At-The-Money (ATM): ~24,250</div>
          </div>

          <div className="bg-slate-950/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-sans">Put-Call Ratio (PCR)</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-blue-400">{optionChain.pcr}</span>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${pcrBadgeColor}`}>
                {pcrSentiment}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 font-sans">PCR &gt; 1.0 indicates bullish support</div>
          </div>

          <div className="bg-slate-950/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-sans">Max Pain Strike</span>
            <div className="text-2xl font-bold text-amber-400">
              ₹{optionChain.maxPainStrike.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-400 font-sans">Expected options expiry pinning level</div>
          </div>

          <div className="bg-slate-950/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-1 flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-sans">Total OI Distribution</span>
              <div className="text-xs text-slate-200 mt-1">
                Calls: <strong className="text-rose-400">{(optionChain.totalCallOI / 100000).toFixed(2)}L</strong> | Puts: <strong className="text-emerald-400">{(optionChain.totalPutOI / 100000).toFixed(2)}L</strong>
              </div>
            </div>
            <button
              onClick={() =>
                onOpenAIAnalyst(
                  `Analyze NIFTY Option Chain for ${selectedExpiry}. Spot: ${optionChain.underlyingValue}, PCR: ${optionChain.pcr}, Max Pain: ${optionChain.maxPainStrike}. What is the sentiment and resistance/support levels?`
                )
              }
              className="mt-2 text-xs bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 border border-indigo-500/30 py-1.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 font-sans shadow-md"
            >
              <Zap className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400" />
              <span>AI Option Sentiment Analysis</span>
            </button>
          </div>
        </div>
      </div>

      {/* Open Interest Distribution Bar Chart */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-blue-400" /> Call vs Put Open Interest (in Thousands) across Strike Prices
          </h3>
          <span className="text-xs text-slate-400 font-mono">Expiry: {selectedExpiry}</span>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="strike" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} unit="k" />
              <Tooltip
                contentStyle={{ backgroundColor: '#020617', borderColor: 'rgba(255,255,255,0.15)', color: '#f8fafc', borderRadius: '12px', fontSize: '12px', backdropFilter: 'blur(12px)' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="Call Open Interest" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Put Open Interest" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Full Option Chain Table Matrix */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-xl space-y-2 p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" /> Live Option Chain Table
          </h3>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full"></span> CALLS (Resistance)
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span> PUTS (Support)
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs font-mono">
            <thead>
              <tr className="bg-slate-950/60 border-b border-white/10 text-slate-400 uppercase font-semibold text-[10px]">
                <th colSpan={5} className="py-2.5 border-r border-white/10 text-rose-400 bg-rose-950/20">
                  CALL OPTIONS (CE)
                </th>
                <th className="py-2.5 bg-slate-950 text-white font-bold">STRIKE</th>
                <th colSpan={5} className="py-2.5 border-l border-white/10 text-emerald-400 bg-emerald-950/20">
                  PUT OPTIONS (PE)
                </th>
              </tr>
              <tr className="bg-slate-950/60 border-b border-white/10 text-slate-400 text-[10px]">
                <th className="py-2 px-2">OI (Contracts)</th>
                <th className="py-2 px-2">Chg in OI</th>
                <th className="py-2 px-2">IV (%)</th>
                <th className="py-2 px-2">Volume</th>
                <th className="py-2 px-2 border-r border-white/10 text-rose-300">LTP (₹)</th>
                <th className="py-2 px-3 bg-slate-950 text-amber-400 font-bold">STRIKE PRICE</th>
                <th className="py-2 px-2 border-l border-white/10 text-emerald-300">LTP (₹)</th>
                <th className="py-2 px-2">IV (%)</th>
                <th className="py-2 px-2">Volume</th>
                <th className="py-2 px-2">Chg in OI</th>
                <th className="py-2 px-2">OI (Contracts)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {optionChain.rows.map((row) => {
                const isATM = Math.abs(row.strikePrice - 24200) < 50;
                return (
                  <tr
                    key={row.strikePrice}
                    className={`hover:bg-white/5 transition ${
                      isATM ? 'bg-amber-500/10 font-bold border-y-2 border-amber-500/40' : ''
                    }`}
                  >
                    {/* Calls Side */}
                    <td className="py-2.5 px-2 text-rose-300">{(row.callOI / 1000).toFixed(1)}k</td>
                    <td className={`py-2.5 px-2 ${row.callChangeOI >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {row.callChangeOI >= 0 ? '+' : ''}
                      {(row.callChangeOI / 1000).toFixed(1)}k
                    </td>
                    <td className="py-2.5 px-2 text-slate-400">{row.callIV}%</td>
                    <td className="py-2.5 px-2 text-slate-300">{(row.callVolume / 1000).toFixed(1)}k</td>
                    <td className="py-2.5 px-2 border-r border-white/10 font-bold text-white bg-rose-950/20">
                      ₹{row.callLTP.toFixed(2)}
                    </td>

                    {/* Strike Price */}
                    <td className="py-2.5 px-3 bg-slate-950/80 text-amber-300 font-bold text-sm">
                      {row.strikePrice.toLocaleString('en-IN')}
                      {isATM && <span className="ml-1.5 text-[9px] bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded-full font-sans">ATM</span>}
                    </td>

                    {/* Puts Side */}
                    <td className="py-2.5 px-2 border-l border-white/10 font-bold text-white bg-emerald-950/20">
                      ₹{row.putLTP.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-2 text-slate-400">{row.putIV}%</td>
                    <td className="py-2.5 px-2 text-slate-300">{(row.putVolume / 1000).toFixed(1)}k</td>
                    <td className={`py-2.5 px-2 ${row.putChangeOI >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {row.putChangeOI >= 0 ? '+' : ''}
                      {(row.putChangeOI / 1000).toFixed(1)}k
                    </td>
                    <td className="py-2.5 px-2 text-emerald-300">{(row.putOI / 1000).toFixed(1)}k</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
