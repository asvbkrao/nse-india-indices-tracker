import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  PieChart,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  Filter,
  Bot,
  Layers,
  ChevronRight,
  Info,
  Maximize2,
  Minimize2,
  Sparkles,
} from 'lucide-react';
import { StockQuote, IndexData } from '../types';

export interface SectorMetric {
  sector: string;
  pChange: number;
  change: number;
  stocksCount: number;
  totalTurnoverCr: number;
  advances: number;
  declines: number;
  unchanged: number;
  topGainer: StockQuote | null;
  topLoser: StockQuote | null;
  stocks: StockQuote[];
  benchmarkIndex?: IndexData;
}

interface SectorPerformanceWidgetProps {
  stocks: StockQuote[];
  indices?: IndexData[];
  onSelectStock: (symbol: string) => void;
  onOpenAIAnalyst: (prompt: string) => void;
}

type SortOrder = 'desc' | 'asc' | 'alpha' | 'turnover';

// Normalization map to group various industry strings into clean standard sectors
const mapIndustryToSector = (industry: string): string => {
  const ind = industry.toLowerCase();
  if (ind.includes('bank') || ind.includes('financial') || ind.includes('housing fin') || ind.includes('nbfc')) {
    return 'Banking & Financials';
  }
  if (ind.includes('it ') || ind.includes('software') || ind.includes('tech') || ind.includes('digital')) {
    return 'IT & Software';
  }
  if (ind.includes('auto') || ind.includes('vehicle') || ind.includes('tyre')) {
    return 'Automotive';
  }
  if (ind.includes('oil') || ind.includes('gas') || ind.includes('refin') || ind.includes('petro')) {
    return 'Oil, Gas & Energy';
  }
  if (ind.includes('fmcg') || ind.includes('consumer') || ind.includes('food') || ind.includes('beverage')) {
    return 'FMCG & Consumer';
  }
  if (ind.includes('pharma') || ind.includes('health') || ind.includes('biotech') || ind.includes('lab')) {
    return 'Pharma & Healthcare';
  }
  if (ind.includes('metal') || ind.includes('steel') || ind.includes('mining') || ind.includes('aluminum')) {
    return 'Metals & Mining';
  }
  if (ind.includes('construct') || ind.includes('infra') || ind.includes('engineering') || ind.includes('capital goods')) {
    return 'Construction & Infra';
  }
  if (ind.includes('telecom') || ind.includes('communication')) {
    return 'Telecommunications';
  }
  if (ind.includes('power') || ind.includes('energy') || ind.includes('utility')) {
    return 'Power & Utilities';
  }
  if (ind.includes('chem') || ind.includes('fertilizer')) {
    return 'Chemicals & Materials';
  }
  return 'Diversified & Others';
};

export const SectorPerformanceWidget: React.FC<SectorPerformanceWidgetProps> = ({
  stocks,
  indices = [],
  onSelectStock,
  onOpenAIAnalyst,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [selectedSectorName, setSelectedSectorName] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'chart' | 'cards'>('chart');
  const [hoveredSector, setHoveredSector] = useState<SectorMetric | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  // Derive sector metrics from stock quotes
  const sectorMetrics = useMemo<SectorMetric[]>(() => {
    const groups: Record<string, StockQuote[]> = {};

    stocks.forEach((stock) => {
      const sector = mapIndustryToSector(stock.industry || '');
      if (!groups[sector]) groups[sector] = [];
      groups[sector].push(stock);
    });

    return Object.entries(groups).map(([sector, sectorStocks]) => {
      const totalPChange = sectorStocks.reduce((sum, s) => sum + s.pChange, 0);
      const avgPChange = Number((totalPChange / sectorStocks.length).toFixed(2));

      const totalChange = sectorStocks.reduce((sum, s) => sum + s.change, 0);
      const avgChange = Number((totalChange / sectorStocks.length).toFixed(2));

      const totalTurnoverCr = Number(
        sectorStocks.reduce((sum, s) => sum + (s.turnoverCr || 0), 0).toFixed(2)
      );

      const advances = sectorStocks.filter((s) => s.pChange > 0).length;
      const declines = sectorStocks.filter((s) => s.pChange < 0).length;
      const unchanged = sectorStocks.filter((s) => s.pChange === 0).length;

      const sortedByGain = [...sectorStocks].sort((a, b) => b.pChange - a.pChange);
      const topGainer = sortedByGain[0] || null;
      const topLoser = sortedByGain[sortedByGain.length - 1] || null;

      // Match corresponding benchmark index if exists
      const benchmarkIndex = indices.find((idx) => {
        const idxSym = idx.symbol.toUpperCase();
        if (sector.includes('Banking') && idxSym.includes('BANK')) return true;
        if (sector.includes('IT') && idxSym.includes('IT')) return true;
        if (sector.includes('Auto') && idxSym.includes('AUTO')) return true;
        if (sector.includes('FMCG') && idxSym.includes('FMCG')) return true;
        return false;
      });

      return {
        sector,
        pChange: avgPChange,
        change: avgChange,
        stocksCount: sectorStocks.length,
        totalTurnoverCr,
        advances,
        declines,
        unchanged,
        topGainer,
        topLoser,
        stocks: sectorStocks,
        benchmarkIndex,
      };
    });
  }, [stocks, indices]);

  // Filter & sort sectors
  const processedSectors = useMemo(() => {
    let result = sectorMetrics.filter((sec) =>
      sec.sector.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortOrder === 'desc') {
      result.sort((a, b) => b.pChange - a.pChange);
    } else if (sortOrder === 'asc') {
      result.sort((a, b) => a.pChange - b.pChange);
    } else if (sortOrder === 'alpha') {
      result.sort((a, b) => a.sector.localeCompare(b.sector));
    } else if (sortOrder === 'turnover') {
      result.sort((a, b) => b.totalTurnoverCr - a.totalTurnoverCr);
    }

    return result;
  }, [sectorMetrics, searchTerm, sortOrder]);

  // Render D3 Horizontal Bar Chart
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || processedSectors.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const containerWidth = containerRef.current.clientWidth || 700;
    const barHeight = 36;
    const marginTop = 30;
    const marginRight = 75;
    const marginBottom = 30;
    const marginLeft = 150;
    const height = processedSectors.length * barHeight + marginTop + marginBottom;

    svg.attr('width', containerWidth).attr('height', height);

    const innerWidth = containerWidth - marginLeft - marginRight;
    const innerHeight = height - marginTop - marginBottom;

    // Calculate domain bounds
    const maxVal = d3.max(processedSectors, (d: SectorMetric) => Math.abs(d.pChange)) || 2;
    const xDomainBound = Math.max(maxVal * 1.2, 1.5);

    const xScale = d3
      .scaleLinear()
      .domain([-xDomainBound, xDomainBound])
      .range([0, innerWidth]);

    const yScale = d3
      .scaleBand()
      .domain(processedSectors.map((d) => d.sector))
      .range([0, innerHeight])
      .padding(0.25);

    const g = svg.append('g').attr('transform', `translate(${marginLeft},${marginTop})`);

    // Define SVG Gradients for green and red bars
    const defs = svg.append('defs');

    // Positive Gradient (Emerald/Green)
    const posGrad = defs
      .append('linearGradient')
      .attr('id', 'pos-bar-grad')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');
    posGrad.append('stop').attr('offset', '0%').attr('stop-color', '#059669');
    posGrad.append('stop').attr('offset', '100%').attr('stop-color', '#10B981');

    // Negative Gradient (Rose/Red)
    const negGrad = defs
      .append('linearGradient')
      .attr('id', 'neg-bar-grad')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');
    negGrad.append('stop').attr('offset', '0%').attr('stop-color', '#F43F5E');
    negGrad.append('stop').attr('offset', '100%').attr('stop-color', '#E11D48');

    // Grid lines for X axis
    const xTicks = xScale.ticks(6);
    g.selectAll('.grid-line')
      .data(xTicks)
      .enter()
      .append('line')
      .attr('class', 'grid-line')
      .attr('x1', (d) => xScale(d))
      .attr('x2', (d) => xScale(d))
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', 'rgba(255, 255, 255, 0.06)')
      .attr('stroke-dasharray', '3,3');

    // Center Zero Line
    const zeroX = xScale(0);
    g.append('line')
      .attr('x1', zeroX)
      .attr('x2', zeroX)
      .attr('y1', -10)
      .attr('y2', innerHeight + 10)
      .attr('stroke', 'rgba(255, 255, 255, 0.35)')
      .attr('stroke-width', 1.5);

    // Render Sector Name Labels on Y-Axis
    g.selectAll<SVGTextElement, SectorMetric>('.sector-label')
      .data(processedSectors)
      .enter()
      .append('text')
      .attr('class', 'sector-label')
      .attr('x', -12)
      .attr('y', (d: SectorMetric) => (yScale(d.sector) || 0) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', 'end')
      .attr('fill', (d: SectorMetric) => (d.sector === selectedSectorName ? '#F59E0B' : '#E2E8F0'))
      .attr('font-size', '12px')
      .attr('font-weight', (d: SectorMetric) => (d.sector === selectedSectorName ? '700' : '600'))
      .attr('cursor', 'pointer')
      .text((d: SectorMetric) => d.sector)
      .on('click', (_: MouseEvent, d: SectorMetric) => {
        setSelectedSectorName((prev) => (prev === d.sector ? null : d.sector));
      });

    // Render Bars
    g.selectAll<SVGRectElement, SectorMetric>('.sector-bar')
      .data(processedSectors)
      .enter()
      .append('rect')
      .attr('class', 'sector-bar')
      .attr('y', (d: SectorMetric) => yScale(d.sector) || 0)
      .attr('height', yScale.bandwidth())
      .attr('x', (d: SectorMetric) => (d.pChange >= 0 ? zeroX : xScale(d.pChange)))
      .attr('width', 0) // Start for animation
      .attr('rx', 4)
      .attr('fill', (d: SectorMetric) => (d.pChange >= 0 ? 'url(#pos-bar-grad)' : 'url(#neg-bar-grad)'))
      .attr('stroke', (d: SectorMetric) => (d.sector === selectedSectorName ? '#F59E0B' : 'transparent'))
      .attr('stroke-width', 2)
      .attr('cursor', 'pointer')
      .on('mouseenter', (event: MouseEvent, d: SectorMetric) => {
        setHoveredSector(d);
        const [x, y] = d3.pointer(event, containerRef.current);
        setTooltipPos({ x, y });
      })
      .on('mousemove', (event: MouseEvent) => {
        const [x, y] = d3.pointer(event, containerRef.current);
        setTooltipPos({ x, y });
      })
      .on('mouseleave', () => {
        setHoveredSector(null);
        setTooltipPos(null);
      })
      .on('click', (_: MouseEvent, d: SectorMetric) => {
        setSelectedSectorName((prev) => (prev === d.sector ? null : d.sector));
      })
      .transition()
      .duration(650)
      .ease(d3.easeCubicOut)
      .attr('width', (d: SectorMetric) => Math.abs(xScale(d.pChange) - zeroX));

    // Render Percentage Value Badges next to bars
    g.selectAll<SVGTextElement, SectorMetric>('.value-label')
      .data(processedSectors)
      .enter()
      .append('text')
      .attr('class', 'value-label')
      .attr('y', (d: SectorMetric) => (yScale(d.sector) || 0) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('x', (d: SectorMetric) => {
        const barEndX = d.pChange >= 0 ? xScale(d.pChange) + 8 : xScale(d.pChange) - 8;
        return barEndX;
      })
      .attr('text-anchor', (d: SectorMetric) => (d.pChange >= 0 ? 'start' : 'end'))
      .attr('fill', (d: SectorMetric) => (d.pChange >= 0 ? '#34D399' : '#F87171'))
      .attr('font-size', '11px')
      .attr('font-weight', '700')
      .attr('font-family', 'monospace')
      .text((d: SectorMetric) => `${d.pChange >= 0 ? '+' : ''}${d.pChange.toFixed(2)}%`);

    // Top X Axis Scale Legend
    const xAxis = d3
      .axisTop(xScale)
      .ticks(6)
      .tickFormat((v: d3.NumberValue) => {
        const num = Number(v);
        return `${num > 0 ? '+' : ''}${num}%`;
      });

    const xAxisGroup = g
      .append('g')
      .attr('class', 'x-axis')
      .call(xAxis);

    xAxisGroup.selectAll('text').attr('fill', '#94A3B8').attr('font-size', '10px');
    xAxisGroup.selectAll('line').attr('stroke', 'rgba(255, 255, 255, 0.15)');
    xAxisGroup.select('.domain').attr('stroke', 'rgba(255, 255, 255, 0.15)');
  }, [processedSectors, selectedSectorName]);

  // Selected Sector details
  const selectedSector = useMemo(() => {
    if (!selectedSectorName) return null;
    return sectorMetrics.find((s) => s.sector === selectedSectorName) || null;
  }, [selectedSectorName, sectorMetrics]);

  return (
    <div className="bg-slate-900/90 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-5 shadow-2xl relative overflow-hidden">
      {/* Glow Accent */}
      <div className="absolute -top-12 -left-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header & Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <PieChart className="w-4 h-4" />
            </span>
            <h3 className="text-lg font-bold text-white tracking-tight">Sector Performance Index</h3>
            <span className="bg-white/10 text-slate-300 border border-white/10 text-[10px] font-mono px-2 py-0.5 rounded-full">
              D3.js Bar Visualization
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Real-time percentage gain/loss breakdown across major Indian industry sectors
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Tab View Switcher */}
          <div className="flex bg-slate-950/80 p-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setActiveTab('chart')}
              className={`px-3 py-1 rounded-lg font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'chart'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PieChart className="w-3.5 h-3.5" />
              <span>D3 Bar Chart</span>
            </button>
            <button
              onClick={() => setActiveTab('cards')}
              className={`px-3 py-1 rounded-lg font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'cards'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Grid View</span>
            </button>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1 bg-slate-950/80 border border-white/10 rounded-xl px-2 py-1 text-xs text-slate-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="bg-transparent text-white outline-none font-semibold cursor-pointer py-0.5 pr-1"
            >
              <option value="desc" className="bg-slate-900 text-white">
                Top Gainers First
              </option>
              <option value="asc" className="bg-slate-900 text-white">
                Top Losers First
              </option>
              <option value="turnover" className="bg-slate-900 text-white">
                By Highest Turnover
              </option>
              <option value="alpha" className="bg-slate-900 text-white">
                Alphabetical (A-Z)
              </option>
            </select>
          </div>

          {/* AI Sector Insights Button */}
          <button
            onClick={() =>
              onOpenAIAnalyst(
                'Provide a comprehensive sector rotation analysis for the Indian stock market today. Highlight top performing sectors, key market drivers, and laggard industries.'
              )
            }
            className="text-xs bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 font-semibold cursor-pointer shadow-md"
          >
            <Bot className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI Sector Rotation</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'chart' ? (
        <div className="space-y-4">
          <div
            ref={containerRef}
            className="w-full bg-slate-950/70 border border-white/10 rounded-xl p-4 overflow-x-auto relative"
          >
            {/* Instruction Banner */}
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2 px-2 font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                <span>Positive Movement</span>
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block ml-2"></span>
                <span>Negative Movement</span>
              </div>
              <span>Click any bar or label to view constituents</span>
            </div>

            {/* D3 SVG Canvas */}
            <svg ref={svgRef} className="w-full h-auto block select-none"></svg>

            {/* Custom Floating Tooltip */}
            {hoveredSector && tooltipPos && (
              <div
                className="absolute z-30 bg-slate-900/95 border border-indigo-500/40 rounded-xl p-3 shadow-2xl text-xs space-y-2 pointer-events-none min-w-[220px]"
                style={{
                  left: `${Math.min(tooltipPos.x + 15, (containerRef.current?.clientWidth || 600) - 240)}px`,
                  top: `${tooltipPos.y + 10}px`,
                }}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <span className="font-bold text-white text-sm">{hoveredSector.sector}</span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded-full text-[11px] ${
                      hoveredSector.pChange >= 0
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {hoveredSector.pChange >= 0 ? '+' : ''}
                    {hoveredSector.pChange}%
                  </span>
                </div>

                <div className="space-y-1 font-mono text-[11px] text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total Turnover:</span>
                    <span className="text-white">₹{hoveredSector.totalTurnoverCr.toLocaleString('en-IN')} Cr</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Breadth (Adv/Dec):</span>
                    <span className="text-emerald-400 font-bold">
                      {hoveredSector.advances} A / <span className="text-rose-400">{hoveredSector.declines} D</span>
                    </span>
                  </div>
                  {hoveredSector.topGainer && (
                    <div className="flex justify-between pt-1 border-t border-white/5">
                      <span className="text-slate-400">Top Gainer:</span>
                      <span className="text-emerald-300 font-bold">
                        {hoveredSector.topGainer.symbol} (+{hoveredSector.topGainer.pChange}%)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Grid / Card View Mode */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {processedSectors.map((sec) => {
            const isPos = sec.pChange >= 0;
            const isSelected = sec.sector === selectedSectorName;

            return (
              <div
                key={sec.sector}
                onClick={() => setSelectedSectorName((prev) => (prev === sec.sector ? null : sec.sector))}
                className={`p-4 rounded-xl border transition-all cursor-pointer space-y-3 relative group ${
                  isSelected
                    ? 'bg-indigo-950/40 border-amber-500/60 shadow-xl'
                    : 'bg-slate-950/60 border-white/10 hover:border-white/20 hover:bg-slate-900/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-amber-300 transition">
                      {sec.sector}
                    </h4>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {sec.stocksCount} Equities Tracked
                    </span>
                  </div>
                  <span
                    className={`font-mono font-bold text-xs px-2.5 py-1 rounded-full ${
                      isPos
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {isPos ? '+' : ''}
                    {sec.pChange}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-slate-900/60 p-2.5 rounded-lg border border-white/5">
                  <div>
                    <div className="text-slate-400 text-[10px]">Turnover</div>
                    <div className="text-white font-semibold">₹{sec.totalTurnoverCr.toLocaleString('en-IN')} Cr</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-[10px]">Adv / Dec</div>
                    <div className="font-semibold text-emerald-400">
                      {sec.advances} / <span className="text-rose-400">{sec.declines}</span>
                    </div>
                  </div>
                </div>

                {sec.topGainer && (
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/5">
                    <span className="text-slate-400">Top Gainer:</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectStock(sec.topGainer!.symbol);
                      }}
                      className="text-amber-300 hover:underline font-mono font-semibold cursor-pointer"
                    >
                      {sec.topGainer.symbol} (+{sec.topGainer.pChange}%)
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Sector Constituents Drawer / Detail Expansion */}
      {selectedSector && (
        <div className="bg-slate-950 border border-amber-500/40 rounded-xl p-4 space-y-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-bold text-white text-base flex items-center gap-2">
                  {selectedSector.sector}
                  <span className="text-xs text-slate-400 font-normal font-mono">
                    ({selectedSector.stocksCount} Stocks)
                  </span>
                </h4>
                <p className="text-xs text-slate-400">
                  Individual stock performance within the {selectedSector.sector} sector
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  onOpenAIAnalyst(
                    `Analyze the ${selectedSector.sector} sector in India. What are the key growth drivers, quarterly earnings trends, and top stock picks?`
                  )
                }
                className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-lg hover:bg-indigo-500/30 transition flex items-center gap-1 cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5 text-indigo-400" />
                <span>AI Sector Brief</span>
              </button>
              <button
                onClick={() => setSelectedSectorName(null)}
                className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/10 transition cursor-pointer"
              >
                Close ✕
              </button>
            </div>
          </div>

          {/* Stocks Grid inside Sector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {selectedSector.stocks.map((stk) => {
              const isPos = stk.pChange >= 0;
              return (
                <div
                  key={stk.symbol}
                  onClick={() => onSelectStock(stk.symbol)}
                  className="bg-slate-900/80 border border-white/10 hover:border-amber-400/50 p-3 rounded-xl transition cursor-pointer group hover:bg-slate-900"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-white text-xs group-hover:text-amber-300 transition">
                        {stk.symbol}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[120px]">
                        {stk.companyName}
                      </div>
                    </div>
                    <span
                      className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-md ${
                        isPos
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {isPos ? '+' : ''}
                      {stk.pChange}%
                    </span>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between text-xs font-mono">
                    <span className="text-white font-bold">
                      ₹{stk.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Vol: {(stk.volume / 100000).toFixed(1)}L
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
