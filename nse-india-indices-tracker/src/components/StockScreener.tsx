import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Filter,
  Sparkles,
  Play,
  RotateCcw,
  Bookmark,
  Check,
  Copy,
  Download,
  Layers,
  Flame,
  ArrowUpDown,
  AlertCircle,
  Trash2,
  Plus,
  Zap,
  Code,
  BookOpen,
  Info,
  CheckCircle2,
  Star,
  BarChart2,
  X,
  Building2,
} from 'lucide-react';
import { StockQuote } from '../types';
import { StockCompareModal } from './StockCompareModal';
import {
  PREBUILT_SCREENS,
  SCREENER_METRICS,
  evaluateScreenerQuery,
  PrebuiltScreen,
} from '../utils/screenerEngine';

interface StockScreenerProps {
  stocks: StockQuote[];
  watchlist?: string[];
  onToggleWatchlist?: (symbol: string) => void;
  onAddBatchToWatchlist?: (symbols: string[]) => void;
  onSelectStock: (symbol: string) => void;
  onOpenAIAnalyst: (prompt: string) => void;
}

interface SavedScreen {
  id: string;
  title: string;
  formula: string;
  createdAt: string;
}

export const StockScreener: React.FC<StockScreenerProps> = ({
  stocks,
  watchlist = [],
  onToggleWatchlist,
  onAddBatchToWatchlist,
  onSelectStock,
  onOpenAIAnalyst,
}) => {
  // Mode Selection: 'builder' (Query Editor + Explore Hub) or 'quick' (Simple Filters)
  const [activeTab, setActiveTab] = useState<'builder' | 'explore' | 'quick'>('builder');

  // Query State
  const [query, setQuery] = useState<string>('Market Cap > 10000 AND P/E Ratio < 30');
  const [appliedQuery, setAppliedQuery] = useState<string>('Market Cap > 10000 AND P/E Ratio < 30');
  const [queryError, setQueryError] = useState<string | null>(null);

  // Quick Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [nifty50Only, setNifty50Only] = useState(false);
  const [sortBy, setSortBy] = useState<'marketCap' | 'change' | 'volume' | 'pe' | 'delivery' | 'dy'>('marketCap');

  // Category filter for explore hub
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Saved Screens in localStorage
  const [savedScreens, setSavedScreens] = useState<SavedScreen[]>([]);
  const [newScreenName, setNewScreenName] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [copiedFormula, setCopiedFormula] = useState(false);

  // AI Prompt Generator Modal State
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiUserPrompt, setAiUserPrompt] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Stock Compare State
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>(['RELIANCE', 'TCS']);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [compareNotice, setCompareNotice] = useState<string | null>(null);

  // Batch Watchlist Checkbox Selection State
  const [selectedCheckboxSymbols, setSelectedCheckboxSymbols] = useState<string[]>([]);
  const [batchNotice, setBatchNotice] = useState<string | null>(null);

  const handleToggleCompare = (symbol: string) => {
    if (selectedForCompare.includes(symbol)) {
      setSelectedForCompare((prev) => prev.filter((s) => s !== symbol));
    } else {
      if (selectedForCompare.length >= 3) {
        setCompareNotice('You can select a maximum of 3 stocks for comparison.');
        setTimeout(() => setCompareNotice(null), 3000);
      } else {
        setSelectedForCompare((prev) => [...prev, symbol]);
      }
    }
  };

  // Focus ref for query textarea
  const queryInputRef = useRef<HTMLTextAreaElement>(null);

  // Load saved screens from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('nse_screener_saved_queries');
      if (stored) {
        setSavedScreens(JSON.parse(stored));
      } else {
        // Initial defaults
        const defaultSaved: SavedScreen[] = [
          {
            id: 'saved-1',
            title: 'High Delivery Value Compounders',
            formula: 'Market Cap > 15000 AND P/E Ratio < 25 AND Delivery % > 50',
            createdAt: 'Saved',
          },
          {
            id: 'saved-2',
            title: 'High Yield Cash Cows',
            formula: 'Dividend Yield > 1.2 AND P/E Ratio < 30',
            createdAt: 'Saved',
          },
        ];
        setSavedScreens(defaultSaved);
        localStorage.setItem('nse_screener_saved_queries', JSON.stringify(defaultSaved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Dynamically compute unique industries from stocks list
  const availableIndustries = Array.from(
    new Set<string>(stocks.map((s) => s.industry).filter((ind): ind is string => Boolean(ind)))
  ).sort();
  const industries = ['All', ...availableIndustries];

  // Stock count mapping per industry
  const industryStockCounts: Record<string, number> = {};
  stocks.forEach((stock) => {
    if (stock.industry) {
      industryStockCounts[stock.industry] = (industryStockCounts[stock.industry] || 0) + 1;
    }
  });

  // Execute formula evaluation on stocks
  let filtered = stocks.filter((s) => {
    // 1. Text search
    const matchesSearch =
      s.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.companyName.toLowerCase().includes(searchTerm.toLowerCase());
    
    // 2. Industry dropdown
    const matchesIndustry =
      selectedIndustry === 'All' || s.industry === selectedIndustry;

    // 3. Nifty50 toggle
    const matchesNifty = !nifty50Only || s.isNifty50;

    if (!matchesSearch || !matchesIndustry || !matchesNifty) return false;

    // 4. Custom query formula evaluation
    if (activeTab === 'builder' || appliedQuery) {
      const result = evaluateScreenerQuery(appliedQuery, s);
      return result.matches;
    }

    return true;
  });

  // Sort
  filtered.sort((a, b) => {
    if (sortBy === 'marketCap') return b.marketCapCr - a.marketCapCr;
    if (sortBy === 'change') return b.pChange - a.pChange;
    if (sortBy === 'volume') return b.volume - a.volume;
    if (sortBy === 'pe') return a.peRatio - b.peRatio;
    if (sortBy === 'delivery') return b.deliveryPercent - a.deliveryPercent;
    if (sortBy === 'dy') return b.dividendYield - a.dividendYield;
    return 0;
  });

  // Batch Watchlist Checkbox Selection Helpers
  const isAllFilteredSelected =
    filtered.length > 0 && filtered.every((stk) => selectedCheckboxSymbols.includes(stk.symbol));

  const isSomeFilteredSelected =
    filtered.some((stk) => selectedCheckboxSymbols.includes(stk.symbol)) && !isAllFilteredSelected;

  const handleToggleSelectAll = () => {
    if (isAllFilteredSelected) {
      const filteredSet = new Set(filtered.map((s) => s.symbol));
      setSelectedCheckboxSymbols((prev) => prev.filter((sym) => !filteredSet.has(sym)));
    } else {
      const allFilteredSyms = filtered.map((s) => s.symbol);
      setSelectedCheckboxSymbols((prev) => Array.from(new Set([...prev, ...allFilteredSyms])));
    }
  };

  const handleToggleRowCheckbox = (symbol: string) => {
    setSelectedCheckboxSymbols((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    );
  };

  const handleBatchAddToWatchlist = () => {
    if (selectedCheckboxSymbols.length === 0) return;

    if (onAddBatchToWatchlist) {
      onAddBatchToWatchlist(selectedCheckboxSymbols);
    } else if (onToggleWatchlist) {
      selectedCheckboxSymbols.forEach((sym) => {
        if (!watchlist.includes(sym)) {
          onToggleWatchlist(sym);
        }
      });
    }

    const newAdditions = selectedCheckboxSymbols.filter((sym) => !watchlist.includes(sym));
    if (newAdditions.length > 0) {
      setBatchNotice(`Added ${newAdditions.length} stock${newAdditions.length > 1 ? 's' : ''} to Watchlist!`);
    } else {
      setBatchNotice(`All ${selectedCheckboxSymbols.length} selected stocks are already in your Watchlist.`);
    }

    setTimeout(() => setBatchNotice(null), 3500);
    setSelectedCheckboxSymbols([]);
  };

  // Handle Run Query
  const handleRunQuery = () => {
    setQueryError(null);
    if (!query.trim()) {
      setAppliedQuery('');
      return;
    }

    // Validate on first stock as test
    if (stocks.length > 0) {
      const testResult = evaluateScreenerQuery(query, stocks[0]);
      if (testResult.error) {
        setQueryError(testResult.error);
        return;
      }
    }

    setAppliedQuery(query);
  };

  // Insert Ratio shortcut into textarea
  const insertToken = (token: string) => {
    if (!queryInputRef.current) {
      setQuery((prev) => (prev ? `${prev} ${token}` : token));
      return;
    }

    const textarea = queryInputRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const textBefore = query.substring(0, start);
    const textAfter = query.substring(end);

    const spaceBefore = textBefore.endsWith(' ') || textBefore.length === 0 ? '' : ' ';
    const spaceAfter = textAfter.startsWith(' ') || textAfter.length === 0 ? '' : ' ';

    const newQuery = `${textBefore}${spaceBefore}${token}${spaceAfter}${textAfter}`;
    setQuery(newQuery);

    setTimeout(() => {
      textarea.focus();
      const newPos = start + spaceBefore.length + token.length + spaceAfter.length;
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  };

  // Run a pre-built screen
  const runPrebuiltScreen = (screen: PrebuiltScreen) => {
    setQuery(screen.formula);
    setAppliedQuery(screen.formula);
    setQueryError(null);
    setActiveTab('builder');
  };

  // Save screen
  const handleSaveScreen = () => {
    if (!newScreenName.trim() || !query.trim()) return;
    const newScreen: SavedScreen = {
      id: `saved-${Date.now()}`,
      title: newScreenName.trim(),
      formula: query.trim(),
      createdAt: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
    };

    const updated = [newScreen, ...savedScreens];
    setSavedScreens(updated);
    try {
      localStorage.setItem('nse_screener_saved_queries', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    setNewScreenName('');
    setShowSaveModal(false);
  };

  // Delete saved screen
  const handleDeleteSavedScreen = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedScreens.filter((s) => s.id !== id);
    setSavedScreens(updated);
    try {
      localStorage.setItem('nse_screener_saved_queries', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
  };

  // Copy formula
  const handleCopyFormula = () => {
    navigator.clipboard.writeText(query);
    setCopiedFormula(true);
    setTimeout(() => setCopiedFormula(false), 2000);
  };

  // Export results to CSV
  const handleExportCSV = () => {
    const headers = ['Symbol', 'Company', 'Industry', 'LTP (INR)', 'Change (%)', 'Market Cap (Cr)', 'P/E', 'P/B', 'Dividend Yield (%)', 'Delivery (%)'];
    const rows = filtered.map((s) => [
      s.symbol,
      `"${s.companyName.replace(/"/g, '""')}"`,
      `"${s.industry}"`,
      s.lastPrice,
      s.pChange,
      s.marketCapCr,
      s.peRatio,
      s.pbRatio,
      s.dividendYield,
      s.deliveryPercent,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `nse_screener_results_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // AI Query Generator simulation / helper
  const handleGenerateAIQuery = () => {
    if (!aiUserPrompt.trim()) return;
    setIsAiGenerating(true);

    setTimeout(() => {
      const lower = aiUserPrompt.toLowerCase();
      let generated = 'Market Cap > 10000 AND P/E Ratio < 25';

      if (lower.includes('dividend') || lower.includes('yield') || lower.includes('income')) {
        generated = 'Dividend Yield > 1.2 AND P/E Ratio < 25 AND Market Cap > 5000';
      } else if (lower.includes('breakout') || lower.includes('high') || lower.includes('momentum')) {
        generated = 'LTP > 0.92 * 52W High AND Change % > 0.5 AND Volume > 2000000';
      } else if (lower.includes('bluechip') || lower.includes('large cap') || lower.includes('leader')) {
        generated = 'Market Cap > 50000 AND Delivery % > 45 AND NIFTY 50';
      } else if (lower.includes('bank') || lower.includes('financial')) {
        generated = 'P/E Ratio < 20 AND Delivery % > 50 AND Market Cap > 20000';
      } else if (lower.includes('value') || lower.includes('undervalued') || lower.includes('bargain')) {
        generated = 'P/E Ratio < 18 AND P/B Ratio < 3.0 AND Delivery % > 40';
      }

      setQuery(generated);
      setAppliedQuery(generated);
      setIsAiGenerating(false);
      setShowAIModal(false);
      setAiUserPrompt('');
      setActiveTab('builder');
    }, 600);
  };

  const categories = ['All', 'Popular', 'Valuation', 'Growth & Momentum', 'High Yield', 'Institutional'];

  return (
    <div className="space-y-6">
      {/* Top Screener Header Banner */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-0.5 rounded-full flex items-center gap-1">
                <Flame className="w-3 h-3 text-emerald-400" /> Screener.in Explorer Engine
              </span>
              <span className="text-xs text-slate-400">Mainboard Listed Indian Equities</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1.5 flex items-center gap-2">
              Custom Equity Screener & Query Builder
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Create custom screens with financial ratio formulas or explore curated thematic screeners across Indian markets.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAIModal(true)}
              className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-lg transition flex items-center gap-2 border border-white/10"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
              <span>✨ Ask AI to Write Query</span>
            </button>

            <div className="text-right pl-3 border-l border-white/10 hidden sm:block">
              <span className="text-[10px] text-slate-400 uppercase font-mono">Matched Stocks</span>
              <div className="text-xl font-bold font-mono text-emerald-400">{filtered.length} Equities</div>
            </div>
          </div>
        </div>

        {/* View Mode Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="flex items-center bg-slate-950/80 backdrop-blur-md p-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setActiveTab('builder')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-semibold transition ${
                activeTab === 'builder'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Custom Query Builder</span>
            </button>

            <button
              onClick={() => setActiveTab('explore')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-semibold transition ${
                activeTab === 'explore'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Explore Screen Hub ({PREBUILT_SCREENS.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('quick')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-semibold transition ${
                activeTab === 'quick'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Quick Dropdown Filters</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500/60"
            >
              <option value="marketCap" className="bg-slate-900">Market Cap (High → Low)</option>
              <option value="change" className="bg-slate-900">Top Gainers (% Change)</option>
              <option value="pe" className="bg-slate-900">Lowest P/E Ratio</option>
              <option value="delivery" className="bg-slate-900">Highest Delivery %</option>
              <option value="dy" className="bg-slate-900">Highest Dividend Yield</option>
              <option value="volume" className="bg-slate-900">Highest Volume</option>
            </select>
          </div>
        </div>
      </div>

      {/* TAB 1: CUSTOM QUERY BUILDER (Screener.in code box) */}
      {activeTab === 'builder' && (
        <div className="space-y-4">
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Query Expression Editor
                </h3>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-mono">
                  Screener Formula Syntax
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyFormula}
                  className="text-xs bg-slate-950/80 hover:bg-white/10 border border-white/10 text-slate-300 px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                  title="Copy query to clipboard"
                >
                  {copiedFormula ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedFormula ? 'Copied!' : 'Copy'}</span>
                </button>

                <button
                  onClick={() => setShowSaveModal(true)}
                  className="text-xs bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 text-indigo-300 px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                  title="Save query to custom library"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Save Screen</span>
                </button>

                <button
                  onClick={() => {
                    setQuery('');
                    setAppliedQuery('');
                    setQueryError(null);
                  }}
                  className="text-xs bg-slate-950/80 hover:bg-rose-500/20 border border-white/10 text-slate-400 hover:text-rose-300 px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                  title="Clear formula"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Formula Code Input Area */}
            <div className="relative">
              <textarea
                ref={queryInputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setQueryError(null);
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    handleRunQuery();
                  }
                }}
                placeholder="Write your custom query formula here e.g. Market Cap > 10000 AND P/E Ratio < 25 AND Delivery % > 50"
                rows={3}
                className="w-full bg-slate-950/90 border border-white/15 rounded-xl p-4 font-mono text-sm text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition shadow-inner leading-relaxed"
              />
              <div className="absolute right-3 bottom-3 text-[10px] text-slate-500 font-mono pointer-events-none">
                Press <kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">Ctrl</kbd> + <kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">Enter</kbd> to run
              </div>
            </div>

            {/* Quick Insert Ratio Pills */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-semibold text-slate-300">Quick Insert Ratios & Operators:</span>
                <span>Click pill to add to query</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                {SCREENER_METRICS.map((m) => (
                  <button
                    key={m.name}
                    onClick={() => insertToken(m.shortCode)}
                    className="px-2.5 py-1 rounded-lg bg-slate-950/80 hover:bg-blue-600/20 border border-white/10 hover:border-blue-500/40 text-slate-300 hover:text-blue-300 text-[11px] transition flex items-center gap-1 shadow-sm"
                    title={m.description}
                  >
                    <Plus className="w-3 h-3 text-slate-500" />
                    <span>{m.shortCode}</span>
                  </button>
                ))}

                <span className="text-slate-600 px-1">|</span>

                {['AND', 'OR', '>', '<', '>=', '<=', '='].map((op) => (
                  <button
                    key={op}
                    onClick={() => insertToken(op)}
                    className="px-2 py-1 rounded-lg bg-indigo-950/40 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-[11px] transition font-bold"
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>

            {/* Query Validation Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
              {queryError ? (
                <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-xl font-mono">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{queryError}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl font-mono">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Query Active • {filtered.length} stock{filtered.length === 1 ? '' : 's'} matched formula
                  </span>
                </div>
              )}

              <button
                onClick={handleRunQuery}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-2 rounded-xl text-xs shadow-lg transition flex items-center gap-2 shadow-blue-600/20"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>RUN THIS QUERY</span>
              </button>
            </div>
          </div>

          {/* Saved Screens Section */}
          {savedScreens.length > 0 && (
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Bookmark className="w-3.5 h-3.5 text-indigo-400" /> My Saved Custom Screeners ({savedScreens.length})
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {savedScreens.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setQuery(s.formula);
                      setAppliedQuery(s.formula);
                      setQueryError(null);
                    }}
                    className="group bg-slate-950/70 hover:bg-white/10 border border-white/10 rounded-xl p-3 cursor-pointer transition flex flex-col justify-between space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-xs text-white group-hover:text-blue-300 transition">
                        {s.title}
                      </span>
                      <button
                        onClick={(e) => handleDeleteSavedScreen(s.id, e)}
                        className="text-slate-500 hover:text-rose-400 p-1 rounded transition"
                        title="Delete saved screen"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-[11px] font-mono text-emerald-400 truncate bg-slate-900/80 px-2 py-1 rounded border border-white/5">
                      {s.formula}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: EXPLORE SCREEN HUB (Screener.in /explore page) */}
      {activeTab === 'explore' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Screener.in Curated Explore Gallery
              </h3>
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-slate-950/80 text-slate-300 hover:bg-white/10 border border-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PREBUILT_SCREENS.filter(
              (s) => selectedCategory === 'All' || s.category === selectedCategory
            ).map((screen) => {
              // Calculate matching count for preview
              const count = stocks.filter((stk) => evaluateScreenerQuery(screen.formula, stk).matches).length;

              return (
                <div
                  key={screen.id}
                  className="bg-white/5 backdrop-blur-md border border-white/10 hover:border-blue-500/40 rounded-2xl p-5 space-y-4 shadow-xl transition flex flex-col justify-between group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2.5 py-0.5 rounded-full font-mono">
                        {screen.badge || screen.category}
                      </span>

                      <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        {count} Stock{count === 1 ? '' : 's'}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white group-hover:text-blue-300 transition">
                      {screen.title}
                    </h4>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {screen.description}
                    </p>

                    <div className="bg-slate-950/80 p-2.5 rounded-xl border border-white/10 font-mono text-[11px] text-emerald-300 break-all">
                      {screen.formula}
                    </div>
                  </div>

                  <button
                    onClick={() => runPrebuiltScreen(screen)}
                    className="w-full bg-slate-950/80 hover:bg-blue-600 text-slate-200 hover:text-white border border-white/10 hover:border-blue-500 font-semibold py-2 px-4 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-md"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Run Screen in Query Builder</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: QUICK DROPDOWN FILTERS */}
      {activeTab === 'quick' && (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter company or symbol..."
                className="w-full bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500/60"
              />
            </div>

            {/* Industry Dropdown */}
            <div>
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="w-full bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500/60"
              >
                {industries.map((ind) => (
                  <option key={ind} value={ind} className="bg-slate-900 text-white">
                    {ind}
                  </option>
                ))}
              </select>
            </div>

            {/* Nifty 50 Toggle */}
            <button
              onClick={() => setNifty50Only(!nifty50Only)}
              className={`flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition border ${
                nifty50Only
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-white/20 shadow-lg shadow-blue-500/20'
                  : 'bg-slate-950/80 text-slate-300 border-white/10 hover:bg-white/10'
              }`}
            >
              <span>NIFTY 50 Constituents Only</span>
              {nifty50Only && <span className="bg-white/20 px-1.5 py-0.2 rounded-full text-[10px]">Active</span>}
            </button>
          </div>
        </div>
      )}

      {/* SECTOR & INDUSTRY FILTERING BAR */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Building2 className="w-4 h-4" />
            </span>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                Industry / Sector Filter
                <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-normal px-2 py-0.5 rounded-full lowercase font-sans">
                  {industries.length - 1} sectors available
                </span>
              </h4>
            </div>
          </div>

          {/* Quick Dropdown & Clear Sector Filter */}
          <div className="flex items-center gap-2">
            <div className="relative min-w-[180px]">
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="w-full bg-slate-950/80 backdrop-blur-md border border-white/15 focus:border-blue-500/60 rounded-xl px-3 py-1.5 text-xs text-white outline-none cursor-pointer"
              >
                {industries.map((ind) => {
                  const count = ind === 'All' ? stocks.length : (industryStockCounts[ind] || 0);
                  return (
                    <option key={ind} value={ind} className="bg-slate-900 text-white">
                      {ind} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            {selectedIndustry !== 'All' && (
              <button
                onClick={() => setSelectedIndustry('All')}
                className="text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 px-2.5 py-1.5 rounded-xl transition flex items-center gap-1 font-semibold cursor-pointer"
                title="Reset sector filter to All"
              >
                <X className="w-3.5 h-3.5" /> Clear Sector
              </button>
            )}
          </div>
        </div>

        {/* Tag-Based Sector Pill Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-white/10">
          {industries.map((ind) => {
            const isActive = selectedIndustry === ind;
            const count = ind === 'All' ? stocks.length : (industryStockCounts[ind] || 0);

            return (
              <button
                key={ind}
                onClick={() => setSelectedIndustry(ind)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 border flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-400/60 shadow-lg shadow-blue-600/30 font-bold scale-[1.02]'
                    : 'bg-slate-950/60 hover:bg-white/10 text-slate-300 border-white/10 hover:border-white/20'
                }`}
              >
                <span>{ind === 'All' ? 'All Sectors' : ind}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-900 text-slate-400 border border-white/5'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FILTERED RESULTS TABLE HEADER BAR */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Screener Results ({filtered.length} Listed Stocks)
            </h3>
          </div>

          {appliedQuery && activeTab === 'builder' && (
            <span className="text-[11px] font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2.5 py-0.5 rounded-full truncate max-w-md hidden md:inline-block">
              Filter: {appliedQuery}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Batch Watchlist Action Button in Header Bar */}
          {selectedCheckboxSymbols.length > 0 && (
            <button
              onClick={handleBatchAddToWatchlist}
              className="text-xs bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 shadow-lg shadow-amber-500/20 cursor-pointer animate-pulse"
              title={`Add ${selectedCheckboxSymbols.length} selected stock(s) to Watchlist`}
            >
              <Star className="w-3.5 h-3.5 fill-slate-950" />
              <span>Add ({selectedCheckboxSymbols.length}) to Watchlist</span>
            </button>
          )}

          {/* Internal table search filter */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search results..."
              className="bg-slate-950/80 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500/60 w-36 sm:w-48"
            />
          </div>

          <button
            onClick={() => setShowCompareModal(true)}
            disabled={selectedForCompare.length === 0}
            className={`text-xs px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 font-semibold cursor-pointer border ${
              selectedForCompare.length > 0
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white border-indigo-400/50 shadow-md shadow-indigo-600/20'
                : 'bg-slate-950/80 border-white/10 text-slate-500 opacity-60 cursor-not-allowed'
            }`}
            title="Compare up to 3 selected stocks side-by-side in a comparative bar chart"
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Compare ({selectedForCompare.length}/3)</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="text-xs bg-slate-950/80 hover:bg-white/10 border border-white/10 text-slate-300 px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            title="Export filtered stock results to CSV file"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {/* Stocks Table */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
            <h4 className="text-base font-bold text-white">No Stocks Matched Your Criteria</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Try relaxing your query numerical bounds (e.g. increase P/E limit or lower Delivery %) or reset filters.
            </p>
            <button
              onClick={() => {
                setQuery('Market Cap > 5000');
                setAppliedQuery('Market Cap > 5000');
                setSearchTerm('');
                setSelectedIndustry('All');
                setNifty50Only(false);
              }}
              className="mt-2 text-xs bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-4 rounded-xl transition shadow-md"
            >
              Reset Screener Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-950/60 border-b border-white/10 text-slate-400 uppercase font-semibold text-[10px] tracking-wider font-mono">
                  <th className="py-3.5 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={isAllFilteredSelected}
                      ref={(input) => {
                        if (input) input.indeterminate = isSomeFilteredSelected;
                      }}
                      onChange={handleToggleSelectAll}
                      className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-amber-500/40 focus:ring-offset-0 cursor-pointer accent-amber-500"
                      title={
                        isAllFilteredSelected
                          ? 'Deselect all filtered stocks'
                          : 'Select all filtered stocks'
                      }
                    />
                  </th>
                  <th className="py-3.5 px-3 w-12 text-center">Compare</th>
                  <th className="py-3.5 px-4">Symbol & Company</th>
                  <th className="py-3.5 px-4">Industry</th>
                  <th className="py-3.5 px-4 text-right">LTP (₹)</th>
                  <th className="py-3.5 px-4 text-right">Change (%)</th>
                  <th className="py-3.5 px-4 text-right">Market Cap (₹ Cr)</th>
                  <th className="py-3.5 px-4 text-right">P/E Ratio</th>
                  <th className="py-3.5 px-4 text-right">P/B</th>
                  <th className="py-3.5 px-4 text-right">Div Yield %</th>
                  <th className="py-3.5 px-4 text-right">Delivery %</th>
                  <th className="py-3.5 px-4 text-center">52W Range</th>
                  <th className="py-3.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((stk) => {
                  const isPos = stk.change >= 0;
                  const isCompared = selectedForCompare.includes(stk.symbol);
                  const isChecked = selectedCheckboxSymbols.includes(stk.symbol);
                  const yearRangePercent =
                    stk.yearHigh > stk.yearLow
                      ? Math.round(((stk.lastPrice - stk.yearLow) / (stk.yearHigh - stk.yearLow)) * 100)
                      : 50;

                  return (
                    <tr
                      key={stk.symbol}
                      onClick={() => onSelectStock(stk.symbol)}
                      className={`hover:bg-white/5 cursor-pointer transition group ${
                        isChecked
                          ? 'bg-amber-500/10'
                          : isCompared
                          ? 'bg-indigo-950/20'
                          : ''
                      }`}
                    >
                      <td className="py-3.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleRowCheckbox(stk.symbol)}
                          className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-amber-500/40 focus:ring-offset-0 cursor-pointer accent-amber-500"
                          title={
                            isChecked
                              ? `Deselect ${stk.symbol}`
                              : `Select ${stk.symbol} for batch watchlist`
                          }
                        />
                      </td>
                      <td className="py-3.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleToggleCompare(stk.symbol)}
                          className={`p-1.5 rounded-lg border transition cursor-pointer ${
                            isCompared
                              ? 'bg-indigo-600 text-white border-indigo-400 shadow-md shadow-indigo-600/30'
                              : 'bg-slate-900 border-white/10 text-slate-500 hover:text-white hover:border-white/30'
                          }`}
                          title={
                            isCompared
                              ? 'Remove from side-by-side compare'
                              : 'Select stock for side-by-side compare (max 3)'
                          }
                        >
                          <BarChart2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          {onToggleWatchlist && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleWatchlist(stk.symbol);
                              }}
                              className={`p-1 rounded-md transition cursor-pointer ${
                                watchlist.includes(stk.symbol)
                                  ? 'text-amber-400 bg-amber-500/20 hover:bg-amber-500/30'
                                  : 'text-slate-600 hover:text-amber-300 hover:bg-white/10'
                              }`}
                              title={watchlist.includes(stk.symbol) ? 'Remove from Watchlist' : 'Add to Watchlist'}
                            >
                              <Star className={`w-3.5 h-3.5 ${watchlist.includes(stk.symbol) ? 'fill-amber-400' : ''}`} />
                            </button>
                          )}
                          <span className="font-bold text-white text-sm group-hover:text-blue-300 transition font-mono">
                            {stk.symbol}
                          </span>
                          {stk.isNifty50 && (
                            <span className="text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.2 rounded-full">
                              NIFTY50
                            </span>
                          )}
                          {stk.volatilityRank && (stk.volatilityRank === 'Extreme' || stk.volatilityRank === 'High') && (
                            <span className="text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.2 rounded-full flex items-center gap-0.5">
                              <Flame className="w-2.5 h-2.5 text-amber-400" />
                              {stk.volatilityRank === 'Extreme' ? 'Extreme Vol' : 'High Vol'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                          {stk.companyName}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-300 truncate max-w-[140px]">
                        {stk.industry}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-white text-sm">
                        ₹{stk.lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs ${
                            isPos
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {isPos ? '+' : ''}
                          {stk.pChange}%
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-slate-200">
                        ₹{stk.marketCapCr.toLocaleString('en-IN')}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-slate-200">
                        {stk.peRatio}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-slate-300">
                        {stk.pbRatio}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-blue-400">
                        {stk.dividendYield}%
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-emerald-400 font-semibold">
                        {stk.deliveryPercent}%
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="w-24 mx-auto space-y-1">
                          <div className="flex justify-between text-[9px] font-mono text-slate-400">
                            <span>{stk.yearLow}</span>
                            <span>{stk.yearHigh}</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-950/60 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500 rounded-full"
                              style={{ width: `${yearRangePercent}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() =>
                            onOpenAIAnalyst(
                              `Provide a fundamental and technical outlook for ${stk.companyName} (${stk.symbol}).`
                            )
                          }
                          className="p-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 border border-indigo-500/30 transition shadow-md"
                          title="Analyze with AI"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SAVE SCREEN MODAL */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-950/90 backdrop-blur-2xl border border-white/15 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-indigo-400" /> Save Custom Screener
              </h3>
              <button
                onClick={() => setShowSaveModal(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Save your current formula to your local screener library for quick execution later.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">Screener Title</label>
              <input
                type="text"
                value={newScreenName}
                onChange={(e) => setNewScreenName(e.target.value)}
                placeholder="e.g. My High Delivery Value Breakouts"
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1 font-mono text-xs bg-slate-900 p-3 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-500 uppercase font-sans">Formula</span>
              <div className="text-emerald-300 truncate">{query}</div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSaveModal(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-white/10 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveScreen}
                disabled={!newScreenName.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md transition"
              >
                Save Screen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI QUERY GENERATOR MODAL */}
      {showAIModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-950/90 backdrop-blur-2xl border border-indigo-500/30 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" /> AI Screener Query Assistant
              </h3>
              <button
                onClick={() => setShowAIModal(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Describe what kind of stocks you are looking for in plain English, and AI will convert it into a Screener formula.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">Describe Your Criteria</label>
              <textarea
                value={aiUserPrompt}
                onChange={(e) => setAiUserPrompt(e.target.value)}
                placeholder="e.g. Find large cap bluechip companies with low PE below 25, dividend yield higher than 1%, and strong delivery percentage."
                rows={3}
                className="w-full bg-slate-900 border border-white/15 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] text-slate-400">Examples:</span>
              {[
                'High dividend yield cash cows',
                '52-week high breakout stocks',
                'Undervalued banking stocks',
              ].map((ex) => (
                <button
                  key={ex}
                  onClick={() => setAiUserPrompt(ex)}
                  className="text-[10px] bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-full transition"
                >
                  {ex}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAIModal(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-white/10 transition"
              >
                Cancel
              </button>

              <button
                onClick={handleGenerateAIQuery}
                disabled={isAiGenerating || !aiUserPrompt.trim()}
                className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:opacity-50 text-white font-semibold px-5 py-2 rounded-xl text-xs shadow-lg transition flex items-center gap-2"
              >
                {isAiGenerating ? (
                  <>
                    <Zap className="w-3.5 h-3.5 animate-spin text-indigo-200" />
                    <span>Generating Formula...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Screener Query</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING COMPARE DOCK BAR */}
      {selectedForCompare.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/90 backdrop-blur-xl border border-indigo-500/40 rounded-2xl px-5 py-3 shadow-2xl flex flex-wrap items-center justify-between gap-4 max-w-2xl w-[90%]">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <BarChart2 className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
                Compare Selected ({selectedForCompare.length}/3)
              </div>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {selectedForCompare.map((sym) => (
                  <span
                    key={sym}
                    className="inline-flex items-center gap-1 bg-slate-950 border border-white/15 px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold text-slate-200"
                  >
                    {sym}
                    <button
                      onClick={() => handleToggleCompare(sym)}
                      className="hover:text-rose-400 text-slate-400 cursor-pointer ml-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedForCompare([])}
              className="text-[11px] text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/5 transition font-semibold cursor-pointer"
            >
              Clear
            </button>
            <button
              onClick={() => setShowCompareModal(true)}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Compare Side-by-Side</span>
            </button>
          </div>
        </div>
      )}

      {/* COMPARE WARNING TOAST */}
      {compareNotice && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-amber-500/90 text-slate-950 font-bold px-4 py-2 rounded-xl shadow-xl text-xs flex items-center gap-2 border border-amber-300">
          <AlertCircle className="w-4 h-4" />
          <span>{compareNotice}</span>
        </div>
      )}

      {/* FLOATING BATCH WATCHLIST DOCK BAR */}
      {selectedCheckboxSymbols.length > 0 && (
        <div
          className={`fixed ${
            selectedForCompare.length > 0 ? 'bottom-24' : 'bottom-6'
          } left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 backdrop-blur-xl border border-amber-500/50 rounded-2xl px-5 py-3 shadow-2xl flex flex-wrap items-center justify-between gap-4 max-w-2xl w-[90%] transition-all`}
        >
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </span>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
                {selectedCheckboxSymbols.length} Stock{selectedCheckboxSymbols.length > 1 ? 's' : ''} Selected
              </div>
              <div className="text-[11px] text-slate-400">
                Click button to add all selected stocks to your Watchlist in 1 click
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedCheckboxSymbols([])}
              className="text-[11px] text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/5 transition font-semibold cursor-pointer"
            >
              Clear
            </button>
            <button
              onClick={handleBatchAddToWatchlist}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl transition shadow-lg shadow-amber-500/20 flex items-center gap-1.5 cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
              <span>Add All ({selectedCheckboxSymbols.length}) to Watchlist</span>
            </button>
          </div>
        </div>
      )}

      {/* BATCH WATCHLIST NOTICE TOAST */}
      {batchNotice && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-500 text-slate-950 font-bold px-4 py-3 rounded-2xl shadow-2xl text-xs flex items-center gap-2.5 border border-emerald-300 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-4 h-4 text-slate-950" />
          <span>{batchNotice}</span>
        </div>
      )}

      {/* STOCK COMPARE MODAL */}
      {showCompareModal && (
        <StockCompareModal
          selectedSymbols={selectedForCompare}
          stocks={stocks}
          onClose={() => setShowCompareModal(false)}
          onRemoveStock={(sym) =>
            setSelectedForCompare((prev) => prev.filter((s) => s !== sym))
          }
          onSelectStock={onSelectStock}
          onOpenAIAnalyst={onOpenAIAnalyst}
        />
      )}
    </div>
  );
};
