import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Tag,
  Clock,
  Briefcase,
  Layers,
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
  Cell,
} from 'recharts';
import { FiiDiiRecord, CorporateAction } from '../types';

interface InstitutionalAndDisclosuresProps {
  fiiDiiRecords: FiiDiiRecord[];
  corporateActions: CorporateAction[];
  onSelectStock: (symbol: string) => void;
}

export const InstitutionalAndDisclosures: React.FC<InstitutionalAndDisclosuresProps> = ({
  fiiDiiRecords,
  corporateActions,
  onSelectStock,
}) => {
  const [disclosureFilter, setDisclosureFilter] = useState<string>('All');

  const categories = ['All', 'Dividend', 'Results', 'Board Meeting', 'IPO'];

  const filteredActions =
    disclosureFilter === 'All'
      ? corporateActions
      : corporateActions.filter((a) => a.category === disclosureFilter);

  const chartData = fiiDiiRecords.slice().reverse().map((rec) => ({
    date: rec.date,
    'FII Net (₹ Cr)': rec.fiiNet,
    'DII Net (₹ Cr)': rec.diiNet,
  }));

  const latestRecord = fiiDiiRecords[0];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-0.5 rounded-full">
                Institutional & Corporate Desk
              </span>
              <span className="text-xs text-slate-400">Official Exchange Disclosures</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1.5">
              FII / DII Institutional Flows & Corporate Actions
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Monitor foreign & domestic institutional fund flows, quarterly result dates, dividend ex-dates, and upcoming IPO listings.
            </p>
          </div>

          {latestRecord && (
            <div className="bg-slate-950/60 backdrop-blur-md p-3.5 rounded-xl border border-white/10 text-xs font-mono">
              <div className="text-[10px] text-slate-400 font-sans uppercase">Latest Flow ({latestRecord.date})</div>
              <div className="flex items-center gap-4 mt-1">
                <div>
                  <span className="text-slate-400">FII Net: </span>
                  <span className={`font-bold ${latestRecord.fiiNet >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {latestRecord.fiiNet >= 0 ? '+' : ''}₹{latestRecord.fiiNet.toLocaleString('en-IN')} Cr
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">DII Net: </span>
                  <span className={`font-bold ${latestRecord.diiNet >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {latestRecord.diiNet >= 0 ? '+' : ''}₹{latestRecord.diiNet.toLocaleString('en-IN')} Cr
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FII vs DII Net Flow Chart */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-400" /> FII vs DII Daily Net Flow (In ₹ Crores)
          </h3>
          <span className="text-xs text-slate-400 font-mono">Cash Segment Activity</span>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} unit=" Cr" />
              <Tooltip
                formatter={(val: number) => [`₹${val.toLocaleString('en-IN')} Cr`, 'Net Flow']}
                contentStyle={{ backgroundColor: '#020617', borderColor: 'rgba(255,255,255,0.15)', color: '#f8fafc', borderRadius: '12px', fontSize: '12px', backdropFilter: 'blur(12px)' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="FII Net (₹ Cr)" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="DII Net (₹ Cr)" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* FII / DII Historical Table */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
        <h3 className="text-base font-bold text-white">
          Detailed Institutional Trading Breakdown
        </h3>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="bg-slate-950/60 border-b border-white/10 text-slate-400 uppercase font-semibold text-[10px]">
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3 text-right">FII Buy (₹ Cr)</th>
                <th className="py-3 px-3 text-right">FII Sell (₹ Cr)</th>
                <th className="py-3 px-3 text-right">FII Net (₹ Cr)</th>
                <th className="py-3 px-3 text-right">DII Buy (₹ Cr)</th>
                <th className="py-3 px-3 text-right">DII Sell (₹ Cr)</th>
                <th className="py-3 px-3 text-right">DII Net (₹ Cr)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {fiiDiiRecords.map((rec) => (
                <tr key={rec.date} className="hover:bg-white/5 transition">
                  <td className="py-3 px-3 font-sans font-semibold text-white">{rec.date}</td>
                  <td className="py-3 px-3 text-right text-slate-300">₹{rec.fiiGrossBuy.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right text-slate-300">₹{rec.fiiGrossSell.toLocaleString('en-IN')}</td>
                  <td className={`py-3 px-3 text-right font-bold ${rec.fiiNet >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {rec.fiiNet >= 0 ? '+' : ''}₹{rec.fiiNet.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-right text-slate-300">₹{rec.diiGrossBuy.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right text-slate-300">₹{rec.diiGrossSell.toLocaleString('en-IN')}</td>
                  <td className={`py-3 px-3 text-right font-bold ${rec.diiNet >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {rec.diiNet >= 0 ? '+' : ''}₹{rec.diiNet.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Corporate Disclosures Calendar */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">NSE Corporate Actions & Calendar</h3>
          </div>

          <div className="flex bg-slate-950/80 backdrop-blur-md p-1 rounded-xl border border-white/10 text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setDisclosureFilter(cat)}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  disclosureFilter === cat
                    ? 'bg-blue-600 text-white font-semibold shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-950/60 border-b border-white/10 text-slate-400 uppercase font-semibold text-[10px]">
                <th className="py-3 px-3">Company</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Purpose / Announcement Subject</th>
                <th className="py-3 px-3 font-mono">Ex-Date</th>
                <th className="py-3 px-3 font-mono">Record Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredActions.map((action) => (
                <tr
                  key={action.id}
                  onClick={() => onSelectStock(action.symbol)}
                  className="hover:bg-white/5 cursor-pointer transition"
                >
                  <td className="py-3 px-3">
                    <div className="font-bold text-white text-sm hover:text-blue-300 transition">{action.symbol}</div>
                    <div className="text-[11px] text-slate-400">{action.companyName}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-0.5 rounded-full">
                      {action.category}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-200">{action.purpose}</div>
                    <div className="text-[11px] text-slate-400">{action.subject}</div>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-amber-400">
                    {action.exDate}
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-300">
                    {action.recordDate || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
