import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles, RefreshCw, Zap, TrendingUp, HelpCircle, CheckCircle2 } from 'lucide-react';
import { IndexData, OptionChainSummary, MarketStatus } from '../types';
import { MiniD3LineChart, TimeSeriesPoint, SeriesInfo } from './MiniD3LineChart';

interface AIMarketAnalystProps {
  initialPrompt?: string;
  indices: IndexData[];
  optionChain: OptionChainSummary;
  marketStatus: MarketStatus | null;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  chartData?: {
    title?: string;
    series?: SeriesInfo[];
    data: TimeSeriesPoint[];
  };
}

interface PresetQuery {
  label: string;
  prompt: string;
}

// Helper to extract embedded ```chart ... ``` JSON block from markdown text
function parseChartFromMarkdown(text: string): {
  cleanText: string;
  chartData?: { title?: string; series?: SeriesInfo[]; data: TimeSeriesPoint[] };
} {
  const chartRegex = /```chart\s*([\s\S]*?)\s*```/i;
  const match = text.match(chartRegex);

  if (match) {
    try {
      const parsed = JSON.parse(match[1]);
      if (parsed && Array.isArray(parsed.data) && parsed.data.length >= 2) {
        const cleanText = text.replace(chartRegex, '').trim();
        return {
          cleanText,
          chartData: {
            title: parsed.title || 'Market Trend Analysis',
            series: parsed.series,
            data: parsed.data,
          },
        };
      }
    } catch (e) {
      console.warn('Failed to parse embedded chart JSON:', e);
    }
  }

  return { cleanText: text };
}

export const AIMarketAnalyst: React.FC<AIMarketAnalystProps> = ({
  initialPrompt,
  indices,
  optionChain,
  marketStatus,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Hello! I am your **NSE India & NSE Indices AI Analyst** powered by Gemini 3.6.

I can help you with:
- **NIFTY Index Analytics & Sector Weightages** (e.g., Nifty 50, Nifty Bank, Nifty IT)
- **F&O Option Chain Sentiment & Max Pain Analysis**
- **Blue-Chip Stock Fundamental & Technical Summaries**
- **Index Rebalancing Rules & Methodology from nseindices.com**

How can I assist your market research today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      chartData: {
        title: 'NIFTY 50 vs BANK NIFTY Benchmark Comparison (D3 Multi-Series)',
        series: [
          { key: 'nifty', name: 'NIFTY 50', color: '#10B981' },
          { key: 'bankNifty', name: 'BANK NIFTY', color: '#6366F1' },
        ],
        data: [
          { label: '29 Jul', nifty: 24120, bankNifty: 51200 },
          { label: '30 Jul', nifty: 24190, bankNifty: 51380 },
          { label: '31 Jul', nifty: 24280, bankNifty: 51650 },
          { label: '01 Aug', nifty: 24240, bankNifty: 51520 },
          { label: '02 Aug', nifty: 24350, bankNifty: 51800 },
          { label: '05 Aug', nifty: 24410, bankNifty: 51950 },
          { label: '06 Aug', nifty: 24490, bankNifty: 52120 },
          { label: '07 Aug', nifty: 24540, bankNifty: 52300 },
          { label: '08 Aug', nifty: 24610, bankNifty: 52480 },
        ],
      },
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const processedPromptRef = useRef<string | undefined>(undefined);

  const presetQueries: PresetQuery[] = [
    {
      label: '📈 52-Week High Breakout Screening',
      prompt: 'Perform a 52-Week High Breakout screening analysis on current NSE stocks to identify momentum breakout candidates.',
    },
    {
      label: '💰 High Dividend Yield & Low Valuation Scanner',
      prompt: 'Scan and analyze high dividend yield stocks with attractive low valuation (P/E and P/B) multiples in the NSE market.',
    },
    {
      label: '🎯 FII / DII Institutional Flow Sentiment Analysis',
      prompt: 'Analyze recent FII and DII institutional net capital flows and their sentiment impact on Indian equity markets.',
    },
    {
      label: '📉 Volatility & Put-Call Ratio (PCR) Outlook',
      prompt: 'Evaluate current market volatility (India VIX) and Put-Call Ratio (PCR) to determine market direction and option sentiment.',
    },
    {
      label: '🛡️ Low Beta Defensive Stocks Analysis',
      prompt: 'Identify and analyze low-beta defensive stocks suitable for capital protection during market pullbacks.',
    },
    {
      label: '⚡ NIFTY 50 Outlook & Resistance',
      prompt: 'Analyze NIFTY 50 outlook & key resistance levels based on current data.',
    },
    {
      label: '📊 NIFTY BANK vs NIFTY IT',
      prompt: 'Compare fundamental performance of NIFTY BANK vs NIFTY IT.',
    },
  ];

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputPrompt;
    if (!textToSend.trim() || isLoading) return;

    const uniqueId = `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const userMsg: ChatMessage = {
      id: uniqueId,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInputPrompt('');
    setIsLoading(true);

    try {
      const context = {
        nifty50: indices.find((i) => i.symbol === 'NIFTY 50'),
        niftyBank: indices.find((i) => i.symbol === 'NIFTY BANK'),
        optionChainPCR: optionChain.pcr,
        maxPain: optionChain.maxPainStrike,
        marketState: marketStatus?.marketState,
      };

      const res = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          context,
        }),
      });

      const data = await res.json();

      if (data.analysis) {
        // Extract embedded chart block if present
        const { cleanText, chartData: markdownChartData } = parseChartFromMarkdown(data.analysis);
        const finalChartData = markdownChartData || data.chartData;

        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          sender: 'ai',
          text: cleanText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          chartData: finalChartData,
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error(data.error || 'Failed to get analysis');
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        sender: 'ai',
        text: `⚠️ **Analysis Error**: ${err.message || 'Unable to connect to Gemini AI server. Please verify your GEMINI_API_KEY setting.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePresetSelect = (item: PresetQuery) => {
    setInputPrompt(item.prompt);
    handleSend(item.prompt);
  };

  useEffect(() => {
    if (initialPrompt && initialPrompt !== processedPromptRef.current) {
      processedPromptRef.current = initialPrompt;
      setInputPrompt(initialPrompt);
      handleSend(initialPrompt);
    }
  }, [initialPrompt]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-2 shadow-xl">
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-0.5 rounded-full">
            Gemini 3.6 Flash Server Engine
          </span>
          <span className="text-xs text-slate-400">nseindia & nseindices Expert System</span>
        </div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2 mt-1.5">
          <Bot className="w-5 h-5 text-indigo-400" /> AI Market Analyst & Financial Copilot
        </h2>
        <p className="text-xs text-slate-300">
          Ask questions about Indian stock market quotes, NIFTY index weighting rules, option chain resistance, and technical insights.
        </p>
      </div>

      {/* Main Chat Container */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl flex flex-col h-[550px]">
        {/* Preset Prompt Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2.5 border-b border-white/10 shrink-0">
          <span className="text-[10px] font-bold uppercase text-slate-400 shrink-0">Prompts:</span>
          {presetQueries.map((item, i) => (
            <button
              key={i}
              onClick={() => handlePresetSelect(item)}
              disabled={isLoading}
              className="px-3.5 py-1.5 rounded-full bg-slate-950/80 hover:bg-white/10 border border-indigo-500/30 text-xs text-indigo-300 hover:text-white transition whitespace-nowrap shrink-0 disabled:opacity-50 shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {messages.map((msg) => {
            const isAI = msg.sender === 'ai';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
              >
                {isAI && (
                  <div className="w-8 h-8 rounded-xl bg-indigo-600/80 border border-indigo-400/30 flex items-center justify-center text-white shrink-0 mt-0.5 shadow-md">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    isAI
                      ? 'bg-slate-950/70 backdrop-blur-md border border-white/10 text-slate-200'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium shadow-md'
                  }`}
                >
                  <div className="whitespace-pre-wrap font-sans space-y-1">
                    {msg.text}
                  </div>

                  {/* Render mini D3.js line chart alongside AI response when time-series data is provided */}
                  {isAI && msg.chartData && msg.chartData.data && (
                    <div className="mt-3 border-t border-white/10 pt-2">
                      <MiniD3LineChart
                        title={msg.chartData.title}
                        series={msg.chartData.series}
                        data={msg.chartData.data}
                        height={180}
                      />
                    </div>
                  )}

                  <div
                    className={`text-[9px] mt-1.5 font-mono ${
                      isAI ? 'text-slate-500' : 'text-blue-200'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>

                {!isAI && (
                  <div className="w-8 h-8 rounded-xl bg-blue-600/80 border border-blue-400/30 flex items-center justify-center text-white shrink-0 mt-0.5 font-bold text-xs shadow-md">
                    You
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-950/70 backdrop-blur-md border border-white/10 text-slate-400 rounded-2xl px-4 py-3 text-xs flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                <span>Gemini is analyzing market data and generating response...</span>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input Bar */}
        <div className="border-t border-white/10 pt-3.5 flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask AI Market Analyst about any NSE stock, index, option chain..."
            disabled={isLoading}
            className="flex-1 bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500/60 transition disabled:opacity-50"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !inputPrompt.trim()}
            className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold px-4 py-2.5 rounded-xl text-xs shadow-lg transition disabled:opacity-50 flex items-center gap-1.5 shrink-0 border border-white/10"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>
        </div>
      </div>
    </div>
  );
};
