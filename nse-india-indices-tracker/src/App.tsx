import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { MarketOverview } from './components/MarketOverview';
import { IndicesExplorer } from './components/IndicesExplorer';
import { StockScreener } from './components/StockScreener';
import { CandlestickScreener } from './components/CandlestickScreener';
import { AlphaTrades } from './components/AlphaTrades';
import { OptionChainViewer } from './components/OptionChainViewer';
import { InstitutionalAndDisclosures } from './components/InstitutionalAndDisclosures';
import { MutualFundsExplorer } from './components/MutualFundsExplorer';
import { AIMarketAnalyst } from './components/AIMarketAnalyst';
import { StockDetailModal } from './components/StockDetailModal';
import {
  IndexData,
  StockQuote,
  OptionChainSummary,
  FiiDiiRecord,
  CorporateAction,
  MarketStatus,
  IndexFactsheet,
  SectorWeightage,
  MutualFundScheme,
  MarketRegimeType,
} from './types';
import {
  NSE_INDICES,
  POPULAR_STOCKS,
  NIFTY_50_SECTOR_WEIGHTAGES,
  OPTION_CHAIN_NIFTY,
  FII_DII_RECORDS,
  CORPORATE_ACTIONS,
  INDEX_FACTSHEETS,
  INITIAL_MARKET_STATUS,
  MARKET_REGIMES_DATA,
  MUTUAL_FUNDS_DATA,
} from './data/mockNSEData';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('overview');

  // Market Data States
  const [marketStatus, setMarketStatus] = useState<MarketStatus | null>(INITIAL_MARKET_STATUS);
  const [indices, setIndices] = useState<IndexData[]>(NSE_INDICES);
  const [stocks, setStocks] = useState<StockQuote[]>(POPULAR_STOCKS);
  const [optionChain, setOptionChain] = useState<OptionChainSummary>(OPTION_CHAIN_NIFTY);
  const [fiiDiiRecords, setFiiDiiRecords] = useState<FiiDiiRecord[]>(FII_DII_RECORDS);
  const [corporateActions, setCorporateActions] = useState<CorporateAction[]>(CORPORATE_ACTIONS);
  const [mutualFunds, setMutualFunds] = useState<MutualFundScheme[]>(MUTUAL_FUNDS_DATA);

  // Index Explorer Selected Details
  const [selectedIndexSymbol, setSelectedIndexSymbol] = useState<string>('NIFTY 50');
  const [factsheet, setFactsheet] = useState<IndexFactsheet | null>(INDEX_FACTSHEETS['NIFTY 50']);
  const [sectorWeightages, setSectorWeightages] = useState<SectorWeightage[]>(NIFTY_50_SECTOR_WEIGHTAGES);

  // Modal Stock Detail
  const [selectedStockModalSymbol, setSelectedStockModalSymbol] = useState<string | null>(null);

  // Watchlist State persisted in localStorage
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nse_watchlist');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load watchlist from localStorage', e);
    }
    return ['RELIANCE', 'TCS', 'HDFCBANK', 'TATAMOTORS'];
  });

  const handleToggleWatchlist = (symbol: string) => {
    setWatchlist((prev) => {
      const updated = prev.includes(symbol)
        ? prev.filter((s) => s !== symbol)
        : [...prev, symbol];
      try {
        localStorage.setItem('nse_watchlist', JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save watchlist to localStorage', e);
      }
      return updated;
    });
  };

  const handleAddBatchToWatchlist = (symbols: string[]) => {
    setWatchlist((prev) => {
      const set = new Set([...prev, ...symbols]);
      const updated = Array.from(set);
      try {
        localStorage.setItem('nse_watchlist', JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save watchlist to localStorage', e);
      }
      return updated;
    });
  };

  // AI Analyst State
  const [aiPrompt, setAiPrompt] = useState<string | undefined>(undefined);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Fetch Live Data from Backend API
  const fetchAllMarketData = async () => {
    setIsRefreshing(true);
    try {
      const [statusRes, indicesRes, stocksRes, optionRes, fiiRes, actionsRes, mfRes] =
        await Promise.all([
          fetch('/api/nse/market-status').then((r) => r.json()).catch(() => INITIAL_MARKET_STATUS),
          fetch('/api/nse/all-indices').then((r) => r.json()).catch(() => NSE_INDICES),
          fetch('/api/nse/stocks').then((r) => r.json()).catch(() => POPULAR_STOCKS),
          fetch('/api/nse/option-chain').then((r) => r.json()).catch(() => OPTION_CHAIN_NIFTY),
          fetch('/api/nse/fii-dii').then((r) => r.json()).catch(() => FII_DII_RECORDS),
          fetch('/api/nse/corporate-actions').then((r) => r.json()).catch(() => CORPORATE_ACTIONS),
          fetch('/api/mutual-funds').then((r) => r.json()).catch(() => MUTUAL_FUNDS_DATA),
        ]);

      if (statusRes) setMarketStatus(statusRes);
      if (Array.isArray(indicesRes) && indicesRes.length > 0) setIndices(indicesRes);
      if (Array.isArray(stocksRes) && stocksRes.length > 0) setStocks(stocksRes);
      if (optionRes) setOptionChain(optionRes);
      if (Array.isArray(fiiRes) && fiiRes.length > 0) setFiiDiiRecords(fiiRes);
      if (Array.isArray(actionsRes) && actionsRes.length > 0) setCorporateActions(actionsRes);
      if (Array.isArray(mfRes) && mfRes.length > 0) setMutualFunds(mfRes);
    } catch (err) {
      console.warn('API Sync notice - fallback seed data active', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllMarketData();
    const interval = setInterval(fetchAllMarketData, 10000); // 10s auto sync
    return () => clearInterval(interval);
  }, []);

  // Fetch Index Details on Selection
  useEffect(() => {
    async function fetchIndexDetails() {
      try {
        const res = await fetch(`/api/nse/index-details/${encodeURIComponent(selectedIndexSymbol)}`);
        const data = await res.json();
        if (data.factsheet) setFactsheet(data.factsheet);
        if (data.sectorWeightages) setSectorWeightages(data.sectorWeightages);
      } catch (err) {
        console.warn('Index details fallback', err);
      }
    }
    fetchIndexDetails();
  }, [selectedIndexSymbol]);

  const handleSelectStock = (symbol: string) => {
    setSelectedStockModalSymbol(symbol);
  };

  const handleSelectIndex = (symbol: string) => {
    setSelectedIndexSymbol(symbol);
    setActiveTab('indices');
  };

  const handleOpenAIAnalyst = (prompt?: string) => {
    if (prompt) setAiPrompt(prompt);
    setActiveTab('ai-analyst');
  };

  const handleRegimeChange = async (regime: MarketRegimeType) => {
    if (MARKET_REGIMES_DATA[regime]) {
      setMarketStatus(MARKET_REGIMES_DATA[regime]);
    }
    try {
      const res = await fetch('/api/nse/market-regime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ regime }),
      });
      const data = await res.json();
      if (data.marketStatus) {
        setMarketStatus(data.marketStatus);
      }
    } catch (e) {
      console.warn('Regime update API failed, using local state', e);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans antialiased selection:bg-blue-600 selection:text-white flex flex-col relative overflow-x-hidden">
      {/* Ambient Frosted Background Glowing Blurs */}
      <div className="fixed top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-600/20 rounded-full blur-[140px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-emerald-600/20 rounded-full blur-[140px] pointer-events-none z-0"></div>
      <div className="fixed top-[35%] right-[25%] w-[35%] h-[35%] bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none z-0"></div>

      {/* Header Navigation */}
      <div className="relative z-10">
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          marketStatus={marketStatus}
          indices={indices}
          onSelectStock={handleSelectStock}
          onSelectIndex={handleSelectIndex}
          onRefresh={fetchAllMarketData}
          isRefreshing={isRefreshing}
        />
      </div>

      {/* Main App Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 relative z-10">
        {activeTab === 'overview' && (
          <MarketOverview
            indices={indices}
            stocks={stocks}
            marketStatus={marketStatus}
            watchlist={watchlist}
            onToggleWatchlist={handleToggleWatchlist}
            onSelectIndex={handleSelectIndex}
            onSelectStock={handleSelectStock}
            onOpenAIAnalyst={handleOpenAIAnalyst}
            onRegimeChange={handleRegimeChange}
          />
        )}

        {activeTab === 'indices' && (
          <IndicesExplorer
            indices={indices}
            selectedIndexSymbol={selectedIndexSymbol}
            onSelectIndex={setSelectedIndexSymbol}
            factsheet={factsheet}
            sectorWeightages={sectorWeightages}
            onSelectStock={handleSelectStock}
          />
        )}

        {activeTab === 'stocks' && (
          <StockScreener
            stocks={stocks}
            watchlist={watchlist}
            onToggleWatchlist={handleToggleWatchlist}
            onAddBatchToWatchlist={handleAddBatchToWatchlist}
            onSelectStock={handleSelectStock}
            onOpenAIAnalyst={handleOpenAIAnalyst}
          />
        )}

        {activeTab === 'candlesticks' && (
          <CandlestickScreener
            stocks={stocks}
            watchlist={watchlist}
            onToggleWatchlist={handleToggleWatchlist}
            onSelectStock={handleSelectStock}
            onOpenAIAnalyst={handleOpenAIAnalyst}
          />
        )}

        {activeTab === 'alpha-trades' && (
          <AlphaTrades
            stocks={stocks}
            watchlist={watchlist}
            onToggleWatchlist={handleToggleWatchlist}
            onSelectStock={handleSelectStock}
            onOpenAIAnalyst={handleOpenAIAnalyst}
          />
        )}

        {activeTab === 'options' && (
          <OptionChainViewer
            optionChain={optionChain}
            onOpenAIAnalyst={handleOpenAIAnalyst}
          />
        )}

        {activeTab === 'institutional' && (
          <InstitutionalAndDisclosures
            fiiDiiRecords={fiiDiiRecords}
            corporateActions={corporateActions}
            onSelectStock={handleSelectStock}
          />
        )}

        {activeTab === 'mutual-funds' && (
          <MutualFundsExplorer
            funds={mutualFunds}
            onOpenAIAnalyst={handleOpenAIAnalyst}
          />
        )}

        {activeTab === 'ai-analyst' && (
          <AIMarketAnalyst
            initialPrompt={aiPrompt}
            indices={indices}
            optionChain={optionChain}
            marketStatus={marketStatus}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-white/5 backdrop-blur-md py-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <p className="text-white font-semibold">NSE India & NSE Indices Tracker</p>
            <p className="text-slate-400">
              Aggregating live stock market quotes, NIFTY index weighting methodology, derivative option chain, and AI market commentary.
            </p>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <span className="hover:underline cursor-pointer" onClick={() => setActiveTab('indices')}>
              nseindices.com
            </span>
            <span>•</span>
            <span className="hover:underline cursor-pointer" onClick={() => setActiveTab('stocks')}>
              nseindia.com
            </span>
            <span>•</span>
            <span className="text-emerald-400 font-mono font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Live Server Active
            </span>
          </div>
        </div>
      </footer>

      {/* Stock Quote Modal */}
      {selectedStockModalSymbol && (
        <StockDetailModal
          symbol={selectedStockModalSymbol}
          watchlist={watchlist}
          onToggleWatchlist={handleToggleWatchlist}
          onClose={() => setSelectedStockModalSymbol(null)}
          onOpenAIAnalyst={handleOpenAIAnalyst}
        />
      )}
    </div>
  );
}
