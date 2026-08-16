import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { TrendingUp, TrendingDown, Layers, Eye, EyeOff } from 'lucide-react';

export interface SeriesInfo {
  key: string;
  name: string;
  color: string;
}

export interface TimeSeriesPoint {
  label: string;
  value?: number;
  [key: string]: number | string | undefined;
}

export interface MiniD3LineChartProps {
  title?: string;
  data: TimeSeriesPoint[];
  series?: SeriesInfo[];
  yLabel?: string;
  height?: number;
  lineColor?: string;
}

const DEFAULT_COLORS = ['#10B981', '#6366F1', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6'];

export const MiniD3LineChart: React.FC<MiniD3LineChartProps> = ({
  title,
  data,
  series: customSeries,
  yLabel,
  height = 210,
  lineColor,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Normalize series
  const normalizedSeries = useMemo<SeriesInfo[]>(() => {
    if (customSeries && customSeries.length > 0) {
      return customSeries;
    }

    if (!data || data.length === 0) return [];

    // Auto detect keys from first data point
    const keys = Object.keys(data[0]).filter((k) => k !== 'label');
    if (keys.length === 0) return [];

    return keys.map((key, index) => {
      let name = key.charAt(0).toUpperCase() + key.slice(1);
      if (key === 'value') name = 'Primary Metric';
      else if (key === 'nifty') name = 'NIFTY 50';
      else if (key === 'bankNifty') name = 'BANK NIFTY';
      else if (key === 'fii') name = 'FII Flow';
      else if (key === 'dii') name = 'DII Flow';
      else if (key === 'putOI') name = 'Put Open Interest';
      else if (key === 'callOI') name = 'Call Open Interest';

      return {
        key,
        name,
        color: lineColor && index === 0 ? lineColor : DEFAULT_COLORS[index % DEFAULT_COLORS.length],
      };
    });
  }, [data, customSeries, lineColor]);

  // Hidden series keys for interactive toggle
  const [hiddenKeys, setHiddenKeys] = useState<Record<string, boolean>>({});
  // Hovered series key for visual emphasis
  const [hoveredSeriesKey, setHoveredSeriesKey] = useState<string | null>(null);
  // Hovered point detail for crosshair tooltip
  const [hoveredDataPoint, setHoveredDataPoint] = useState<{
    label: string;
    values: { key: string; name: string; value: number; color: string }[];
    x: number;
  } | null>(null);

  const activeSeries = useMemo(() => {
    return normalizedSeries.filter((s) => !hiddenKeys[s.key]);
  }, [normalizedSeries, hiddenKeys]);

  const toggleSeries = (key: string) => {
    setHiddenKeys((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Prevent hiding all series
      const remainingVisible = normalizedSeries.filter((s) => !next[s.key]);
      if (remainingVisible.length === 0) return prev;
      return next;
    });
  };

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !data || data.length < 2 || activeSeries.length === 0) {
      return;
    }

    const containerWidth = containerRef.current.clientWidth || 400;
    const margin = { top: 15, right: 25, bottom: 30, left: 45 };
    const width = containerWidth - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg
      .attr('width', containerWidth)
      .attr('height', height)
      .attr('viewBox', `0 0 ${containerWidth} ${height}`);

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale
    const xScale = d3
      .scalePoint<string>()
      .domain(data.map((d) => d.label))
      .range([0, width])
      .padding(0.1);

    // Compute min and max across all active series
    let allValues: number[] = [];
    data.forEach((d) => {
      activeSeries.forEach((s) => {
        const val = Number(d[s.key]);
        if (!isNaN(val)) allValues.push(val);
      });
    });

    if (allValues.length === 0) allValues = [0, 100];

    const minVal = d3.min(allValues) ?? 0;
    const maxVal = d3.max(allValues) ?? 100;
    const rangeSpan = Math.abs(maxVal - minVal) || Math.abs(maxVal) || 10;
    const padding = rangeSpan * 0.12;

    const yScale = d3
      .scaleLinear()
      .domain([minVal - padding, maxVal + padding])
      .range([chartHeight, 0]);

    // Gridlines
    const yTicks = yScale.ticks(4);
    const gridGroup = g.append('g').attr('class', 'grid');

    yTicks.forEach((tick) => {
      gridGroup
        .append('line')
        .attr('x1', 0)
        .attr('x2', width)
        .attr('y1', yScale(tick))
        .attr('y2', yScale(tick))
        .attr('stroke', 'rgba(255, 255, 255, 0.07)')
        .attr('stroke-dasharray', '2 2');

      gridGroup
        .append('text')
        .attr('x', -8)
        .attr('y', yScale(tick) + 3)
        .attr('fill', '#94A3B8')
        .attr('font-size', '9px')
        .attr('font-family', 'monospace')
        .attr('text-anchor', 'end')
        .text(tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick.toFixed(1));
    });

    // X Axis labels
    const labelStep = Math.max(1, Math.floor(data.length / 4));
    data.forEach((d, i) => {
      if (i === 0 || i === data.length - 1 || i % labelStep === 0) {
        const xPos = xScale(d.label) ?? 0;
        g.append('text')
          .attr('x', xPos)
          .attr('y', chartHeight + 18)
          .attr('fill', '#94A3B8')
          .attr('font-size', '9px')
          .attr('font-family', 'monospace')
          .attr('text-anchor', i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle')
          .text(d.label);
      }
    });

    // Render Series Lines & Areas
    const defs = svg.append('defs');

    activeSeries.forEach((s) => {
      const gradientId = `grad-${s.key}-${Math.random().toString(36).substring(2, 7)}`;
      const grad = defs
        .append('linearGradient')
        .attr('id', gradientId)
        .attr('x1', '0%')
        .attr('y1', '0%')
        .attr('x2', '0%')
        .attr('y2', '100%');

      grad
        .append('stop')
        .attr('offset', '0%')
        .attr('stop-color', s.color)
        .attr('stop-opacity', activeSeries.length > 1 ? 0.15 : 0.35);

      grad
        .append('stop')
        .attr('offset', '100%')
        .attr('stop-color', s.color)
        .attr('stop-opacity', 0.0);

      // Area generator
      const areaGen = d3
        .area<TimeSeriesPoint>()
        .x((d) => xScale(d.label) ?? 0)
        .y0(chartHeight)
        .y1((d) => yScale(Number(d[s.key]) || 0))
        .curve(d3.curveMonotoneX);

      // Line generator
      const lineGen = d3
        .line<TimeSeriesPoint>()
        .x((d) => xScale(d.label) ?? 0)
        .y((d) => yScale(Number(d[s.key]) || 0))
        .curve(d3.curveMonotoneX);

      const isDimmed = hoveredSeriesKey !== null && hoveredSeriesKey !== s.key;

      // Draw Area
      g.append('path')
        .datum(data)
        .attr('fill', `url(#${gradientId})`)
        .attr('d', areaGen)
        .attr('opacity', isDimmed ? 0.05 : 1)
        .style('transition', 'opacity 0.2s');

      // Draw Line
      const path = g
        .append('path')
        .datum(data)
        .attr('fill', 'none')
        .attr('stroke', s.color)
        .attr('stroke-width', hoveredSeriesKey === s.key ? 3.5 : 2.5)
        .attr('stroke-linejoin', 'round')
        .attr('stroke-linecap', 'round')
        .attr('opacity', isDimmed ? 0.25 : 1)
        .attr('d', lineGen)
        .style('transition', 'all 0.2s');

      // Animate path draw
      const totalLen = path.node()?.getTotalLength() || 0;
      path
        .attr('stroke-dasharray', `${totalLen} ${totalLen}`)
        .attr('stroke-dashoffset', totalLen)
        .transition()
        .duration(650)
        .ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0);

      // Draw Dots
      g.selectAll(`.dot-${s.key}`)
        .data(data)
        .enter()
        .append('circle')
        .attr('class', `dot-${s.key}`)
        .attr('cx', (d: any) => xScale(d.label) ?? 0)
        .attr('cy', (d: any) => yScale(Number(d[s.key]) || 0))
        .attr('r', hoveredSeriesKey === s.key ? 4 : 3)
        .attr('fill', '#0F172A')
        .attr('stroke', s.color)
        .attr('stroke-width', 2)
        .attr('opacity', isDimmed ? 0.2 : 1);
    });

    // Crosshair Line
    const crosshair = g
      .append('line')
      .attr('stroke', 'rgba(255, 255, 255, 0.3)')
      .attr('stroke-dasharray', '3 3')
      .style('opacity', 0);

    // Hover Circles for each active series
    const hoverCircles = activeSeries.map((s) => {
      return g
        .append('circle')
        .attr('r', 5)
        .attr('fill', s.color)
        .attr('stroke', '#FFFFFF')
        .attr('stroke-width', 2)
        .style('opacity', 0);
    });

    // Overlay for hover events
    const overlay = g
      .append('rect')
      .attr('width', width)
      .attr('height', chartHeight)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair');

    overlay
      .on('mousemove', (event) => {
        const [mouseX] = d3.pointer(event);
        let closestPoint = data[0];
        let minDistance = Infinity;

        data.forEach((d) => {
          const px = xScale(d.label) ?? 0;
          const dist = Math.abs(px - mouseX);
          if (dist < minDistance) {
            minDistance = dist;
            closestPoint = d;
          }
        });

        const cx = xScale(closestPoint.label) ?? 0;

        crosshair
          .attr('x1', cx)
          .attr('x2', cx)
          .attr('y1', 0)
          .attr('y2', chartHeight)
          .style('opacity', 1);

        const pointValues = activeSeries.map((s, idx) => {
          const val = Number(closestPoint[s.key]) || 0;
          const cy = yScale(val);
          hoverCircles[idx].attr('cx', cx).attr('cy', cy).style('opacity', 1);
          return { key: s.key, name: s.name, value: val, color: s.color };
        });

        setHoveredDataPoint({
          label: closestPoint.label,
          values: pointValues,
          x: cx + margin.left,
        });
      })
      .on('mouseleave', () => {
        crosshair.style('opacity', 0);
        hoverCircles.forEach((circle) => circle.style('opacity', 0));
        setHoveredDataPoint(null);
      });
  }, [data, activeSeries, height, hoveredSeriesKey]);

  if (!data || data.length < 2) return null;

  return (
    <div
      ref={containerRef}
      className="my-3 bg-slate-950/85 border border-indigo-500/30 rounded-xl p-3.5 shadow-xl relative overflow-hidden space-y-3"
    >
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            <Layers className="w-3.5 h-3.5" />
          </span>
          <h4 className="text-xs font-bold text-white tracking-wide">
            {title || 'Market Time-Series Visualizer'}
          </h4>
        </div>

        {/* Multi-series Count Indicator */}
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
          <span>Series count:</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-white/10 font-bold text-indigo-300">
            {activeSeries.length} / {normalizedSeries.length} Active
          </span>
        </div>
      </div>

      {/* CLEAR INTERACTIVE LEGEND BAR */}
      <div className="bg-slate-900/90 border border-white/10 rounded-lg p-2 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
          Legend:
        </span>

        {normalizedSeries.map((s) => {
          const isHidden = !!hiddenKeys[s.key];
          const isHovered = hoveredSeriesKey === s.key;

          // Compute latest value and change for this series
          const firstVal = Number(data[0][s.key]) || 0;
          const lastVal = Number(data[data.length - 1][s.key]) || 0;
          const diff = lastVal - firstVal;
          const pDiff = (diff / (Math.abs(firstVal) || 1)) * 100;
          const isPos = diff >= 0;

          return (
            <button
              key={s.key}
              onClick={() => toggleSeries(s.key)}
              onMouseEnter={() => setHoveredSeriesKey(s.key)}
              onMouseLeave={() => setHoveredSeriesKey(null)}
              className={`flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] font-mono transition-all cursor-pointer border ${
                isHidden
                  ? 'bg-slate-950/40 border-slate-800 text-slate-500 line-through opacity-60'
                  : isHovered
                  ? 'bg-white/15 border-white/30 text-white shadow-md scale-[1.02]'
                  : 'bg-slate-950/80 border-white/10 text-slate-200 hover:border-white/20'
              }`}
              title={isHidden ? `Click to show ${s.name}` : `Click to hide ${s.name}`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                style={{ backgroundColor: isHidden ? '#475569' : s.color }}
              />
              <span className="font-semibold tracking-tight">{s.name}</span>

              {!isHidden && (
                <span className="flex items-center gap-1 font-bold text-[10px]">
                  <span className="text-white">
                    {lastVal >= 1000 ? lastVal.toLocaleString('en-IN') : lastVal.toFixed(1)}
                  </span>
                  <span className={isPos ? 'text-emerald-400' : 'text-rose-400'}>
                    ({isPos ? '+' : ''}
                    {pDiff.toFixed(1)}%)
                  </span>
                </span>
              )}

              <span className="ml-0.5 opacity-60 hover:opacity-100">
                {isHidden ? <EyeOff className="w-3 h-3 text-slate-500" /> : <Eye className="w-3 h-3 text-slate-400" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* SVG Canvas Area */}
      <div className="relative">
        <svg ref={svgRef} className="w-full overflow-visible" />

        {/* Multi-series Hover Tooltip Badge */}
        {hoveredDataPoint && (
          <div
            className="absolute z-30 pointer-events-none bg-slate-900/95 border border-indigo-500/40 text-white rounded-xl p-2.5 shadow-2xl transition-all duration-75 transform -translate-x-1/2 -translate-y-full mb-3 min-w-[140px]"
            style={{ left: `${hoveredDataPoint.x}px`, top: `20px` }}
          >
            <div className="text-[10px] text-slate-400 font-mono pb-1 border-b border-white/10 font-bold">
              {hoveredDataPoint.label}
            </div>
            <div className="space-y-1 mt-1.5">
              {hoveredDataPoint.values.map((v) => (
                <div key={v.key} className="flex items-center justify-between text-[11px] font-mono gap-3">
                  <span className="flex items-center gap-1 text-slate-300">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: v.color }} />
                    {v.name}:
                  </span>
                  <span className="font-bold text-white">
                    {yLabel || ''} {v.value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
