import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { StockQuote } from './src/types';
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
  generateHistoricalPoints,
} from './src/data/mockNSEData';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client safely
const getGeminiClient = () => {
  if (!process.env.GEMINI_API_KEY) return null;
  try {
    return new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    return null;
  }
};

// Fallback rule-based commentary when Gemini API Key is not set or fails
function generateOfflineAnalysis(prompt: string, context: any): {
  analysis: string;
  chartData?: {
    title: string;
    series?: { key: string; name: string; color: string }[];
    data: any[];
  };
} {
  const p = prompt.toLowerCase();
  
  if (p.includes('52-week high') || p.includes('breakout')) {
    return {
      analysis: `### 📈 52-Week High Breakout Analysis (Offline Mode)

**Key Takeaways:**
- **Momentum Strength:** Equities approaching or breaking 52-week highs display strong institutional accumulation and momentum.
- **Volume Conformation:** Ensure delivery percentage exceeds **50%** on breakout candles to avoid false breakouts.
- **Watchlist Candidates:** Stocks like *BHARTIARTL*, *TATASTEEL*, and *RELIANCE* are showing steady higher-high structure.
- **Risk Management:** Maintain trailing stop-loss near the 20-day exponential moving average (EMA).`,
      chartData: {
        title: 'Breakout Index vs 20-Day Exponential Moving Average',
        series: [
          { key: 'price', name: 'NIFTY Index Price', color: '#10B981' },
          { key: 'ema20', name: '20-Day EMA Support', color: '#6366F1' },
        ],
        data: [
          { label: 'Day 1', price: 24120, ema20: 23980 },
          { label: 'Day 2', price: 24180, ema20: 24020 },
          { label: 'Day 3', price: 24210, ema20: 24070 },
          { label: 'Day 4', price: 24200, ema20: 24110 },
          { label: 'Day 5', price: 24290, ema20: 24160 },
          { label: 'Day 6', price: 24350, ema20: 24210 },
          { label: 'Day 7', price: 24410, ema20: 24260 },
          { label: 'Day 8', price: 24480, ema20: 24320 },
          { label: 'Day 9', price: 24520, ema20: 24380 },
          { label: 'Day 10', price: 24580, ema20: 24430 },
        ],
      },
    };
  }

  if (p.includes('dividend') || p.includes('valuation')) {
    return {
      analysis: `### 💰 High Dividend Yield & Low Valuation Scanner (Offline Mode)

**Market Overview:**
- **Income Generation:** High dividend yield companies (> 2.5%) with low P/E (< 20) offer strong downside buffer during volatile markets.
- **Top Dividend Yielders:**
  - **COALINDIA:** Yield ~7.2% | P/E ~8.2 | P/B ~2.1
  - **ONGC:** Yield ~5.8% | P/E ~7.1 | Low leverage
  - **POWERGRID:** Steady cash flow & high dividend payout ratio
- **Valuation Insight:** Low Price-to-Book ratio (< 2.0) coupled with consistent return on equity (> 15%) indicates potential deep-value bargains.`,
      chartData: {
        title: 'High Dividend Basket vs NIFTY 50 Benchmark',
        series: [
          { key: 'divBasket', name: 'Dividend Yield Basket', color: '#F59E0B' },
          { key: 'nifty', name: 'NIFTY 50 Index', color: '#10B981' },
        ],
        data: [
          { label: '29 Jul', divBasket: 1240, nifty: 24120 },
          { label: '30 Jul', divBasket: 1245, nifty: 24190 },
          { label: '31 Jul', divBasket: 1252, nifty: 24280 },
          { label: '01 Aug', divBasket: 1248, nifty: 24240 },
          { label: '02 Aug', divBasket: 1260, nifty: 24350 },
          { label: '05 Aug', divBasket: 1268, nifty: 24410 },
          { label: '06 Aug', divBasket: 1275, nifty: 24490 },
          { label: '07 Aug', divBasket: 1282, nifty: 24540 },
          { label: '08 Aug', divBasket: 1290, nifty: 24610 },
        ],
      },
    };
  }

  if (p.includes('fii') || p.includes('dii') || p.includes('flow')) {
    return {
      analysis: `### 🎯 FII / DII Institutional Flow Sentiment Analysis (Offline Mode)

**Institutional Activity Snapshot:**
- **FII Trend:** Foreign Institutional Investors (FIIs) net buyers in recent trading sessions with continuous inflows into BFSI and Auto.
- **DII Counterbalance:** Domestic Mutual Funds (DIIs) provide strong structural liquidity floor via monthly SIP flows (~₹21,000+ Cr).
- **Market Impact:** Combined net positive institutional flow supports key index support zones (NIFTY ~24,200).`,
      chartData: {
        title: 'FII vs DII Capital Flows Comparison (₹ Cr)',
        series: [
          { key: 'fii', name: 'FII Net Flow (Cr ₹)', color: '#10B981' },
          { key: 'dii', name: 'DII Net Flow (Cr ₹)', color: '#6366F1' },
        ],
        data: [
          { label: 'Mon', fii: -420, dii: 850 },
          { label: 'Tue', fii: 180, dii: 620 },
          { label: 'Wed', fii: 550, dii: 710 },
          { label: 'Thu', fii: 920, dii: 840 },
          { label: 'Fri', fii: 1240, dii: 990 },
          { label: 'Mon', fii: 1650, dii: 1120 },
          { label: 'Tue', fii: 2180, dii: 1300 },
        ],
      },
    };
  }

  if (p.includes('pcr') || p.includes('vix') || p.includes('volatility') || p.includes('options')) {
    return {
      analysis: `### 📉 Volatility & Option Chain (PCR) Outlook (Offline Mode)

**Options Market Metrics:**
- **Nifty PCR (Put-Call Ratio):** Hovering around **1.21**, indicating healthy bullish sentiment without extreme overbought congestion.
- **Max Pain Level:** Situated around **24,500 Strike**, representing the key expiry magnet.
- **India VIX:** Trading at comfortable levels (~13.5), suggesting low immediate downside tail risk and stable premium decay for option sellers.`,
      chartData: {
        title: 'NIFTY Put Open Interest vs Call Open Interest',
        series: [
          { key: 'putOI', name: 'Put Open Interest (Lakhs)', color: '#10B981' },
          { key: 'callOI', name: 'Call Open Interest (Lakhs)', color: '#EC4899' },
        ],
        data: [
          { label: 'Day 1', putOI: 42.5, callOI: 44.8 },
          { label: 'Day 2', putOI: 44.1, callOI: 45.0 },
          { label: 'Day 3', putOI: 46.8, callOI: 45.2 },
          { label: 'Day 4', putOI: 48.2, callOI: 44.6 },
          { label: 'Day 5', putOI: 50.1, callOI: 44.1 },
          { label: 'Day 6', putOI: 52.4, callOI: 43.8 },
          { label: 'Day 7', putOI: 54.8, callOI: 43.2 },
          { label: 'Day 8', putOI: 56.2, callOI: 42.8 },
        ],
      },
    };
  }

  if (p.includes('beta') || p.includes('defensive')) {
    return {
      analysis: `### 🛡️ Low Beta Defensive Stocks Analysis (Offline Mode)

**Capital Preservation Strategy:**
- **Defensive Sectors:** IT, FMCG, and Pharma historical beta < 0.8 provides capital preservation during broad market corrections.
- **Key Defensive Heavyweights:** *TCS*, *HINDUNILVR*, *SUNPHARMA*, and *ITC*.
- **Strategy:** Allocate 20-30% of equity portfolio towards low-beta high-ROCE compounders when broad market PE exceeds historical average.`,
      chartData: {
        title: 'Defensive Sectors (IT & FMCG) Relative Performance',
        series: [
          { key: 'fmcg', name: 'NIFTY FMCG Index', color: '#06B6D4' },
          { key: 'it', name: 'NIFTY IT Index', color: '#8B5CF6' },
        ],
        data: [
          { label: 'Wk 1', fmcg: 1420, it: 34100 },
          { label: 'Wk 2', fmcg: 1435, it: 34450 },
          { label: 'Wk 3', fmcg: 1442, it: 34800 },
          { label: 'Wk 4', fmcg: 1460, it: 35120 },
          { label: 'Wk 5', fmcg: 1485, it: 35600 },
          { label: 'Wk 6', fmcg: 1510, it: 36100 },
        ],
      },
    };
  }

  return {
    analysis: `### ⚡ Market Commentary & Technical Outlook (Offline Mode)

**NSE India Market Highlights:**
- **NIFTY 50 Overview:** Trading with positive momentum backed by strong domestic fund inflows and steady earnings quality.
- **Key Resistance Levels:** 24,650 and 24,800.
- **Crucial Support Zones:** 24,200 and 23,950.
- **Sectoral Focus:** Private Banks, Automotive, and Capital Goods lead relative strength.
- *Note: To enable live real-time Gemini AI insights, configure GEMINI_API_KEY in your .env file.*`,
    chartData: {
      title: 'NIFTY 50 vs BANK NIFTY 10-Day Market Trend Points',
      series: [
        { key: 'nifty', name: 'NIFTY 50', color: '#10B981' },
        { key: 'bankNifty', name: 'BANK NIFTY', color: '#6366F1' },
      ],
      data: [
        { label: '29 Jul', nifty: 24200, bankNifty: 51200 },
        { label: '30 Jul', nifty: 24280, bankNifty: 51380 },
        { label: '31 Jul', nifty: 24350, bankNifty: 51650 },
        { label: '01 Aug', nifty: 24310, bankNifty: 51520 },
        { label: '02 Aug', nifty: 24420, bankNifty: 51800 },
        { label: '05 Aug', nifty: 24490, bankNifty: 51950 },
        { label: '06 Aug', nifty: 24540, bankNifty: 52120 },
        { label: '07 Aug', nifty: 24590, bankNifty: 52300 },
        { label: '08 Aug', nifty: 24620, bankNifty: 52480 },
      ],
    },
  };
}

// Helper for NSE request simulation & live fetching with headers
const NSE_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36',
  'Accept': '*/*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Referer': 'https://www.nseindia.com/',
};

// State for dynamically updated prices
let currentIndices = [...NSE_INDICES];
let currentStocks = [...POPULAR_STOCKS];
let marketStatus = { ...INITIAL_MARKET_STATUS };

// Periodic minor fluctuation simulation to mimic live market updates
setInterval(() => {
  if (marketStatus.marketState === 'Open') {
    currentIndices = currentIndices.map((idx) => {
      const deltaPercent = (Math.random() - 0.48) * 0.15; // small fluctuation
      const newPrice = Math.round((idx.lastPrice * (1 + deltaPercent / 100)) * 100) / 100;
      const change = Math.round((newPrice - idx.previousClose) * 100) / 100;
      const pChange = Math.round((change / idx.previousClose) * 10000) / 100;
      const sparkline = [...(idx.sparkline || [idx.lastPrice]), newPrice].slice(-10);
      return {
        ...idx,
        lastPrice: newPrice,
        change,
        pChange,
        sparkline,
        high: Math.max(idx.high, newPrice),
        low: Math.min(idx.low, newPrice),
      };
    });

    currentStocks = currentStocks.map((stk) => {
      const deltaPercent = (Math.random() - 0.48) * 0.25;
      const newPrice = Math.round((stk.lastPrice * (1 + deltaPercent / 100)) * 100) / 100;
      const change = Math.round((newPrice - stk.previousClose) * 100) / 100;
      const pChange = Math.round((change / stk.previousClose) * 10000) / 100;
      return {
        ...stk,
        lastPrice: newPrice,
        change,
        pChange,
        high: Math.max(stk.high, newPrice),
        low: Math.min(stk.low, newPrice),
      };
    });
  }
}, 5000);

// --- API ENDPOINTS ---

// 1. Market Status
app.get('/api/nse/market-status', (req, res) => {
  res.json(marketStatus);
});

// Update Market Regime (e.g. Sideways, Flat, High Volatility, Trending Bullish, Trending Bearish)
app.post('/api/nse/market-regime', (req, res) => {
  const { regime } = req.body;
  if (regime && MARKET_REGIMES_DATA[regime]) {
    marketStatus = { ...MARKET_REGIMES_DATA[regime] };
    res.json({ success: true, marketStatus });
  } else {
    res.status(400).json({ error: 'Invalid regime specified' });
  }
});

// High Volatility Stocks Endpoint
app.get('/api/nse/high-volatility-stocks', (req, res) => {
  const volatile = currentStocks
    .filter(
      (s) =>
        s.volatilityRank === 'Extreme' ||
        s.volatilityRank === 'High' ||
        (s.beta && s.beta >= 1.5) ||
        (s.intradayRangePercent && s.intradayRangePercent >= 3.5)
    )
    .sort((a, b) => (b.intradayRangePercent || 0) - (a.intradayRangePercent || 0));
  res.json(volatile);
});

// 2. All Indices (NSE India & NSE Indices)
app.get('/api/nse/all-indices', (req, res) => {
  res.json(currentIndices);
});

// 3. Single Index Details & Factsheet (nseindices.com)
app.get('/api/nse/index-details/:symbol', (req, res) => {
  const symbol = decodeURIComponent(req.params.symbol).toUpperCase();
  const index = currentIndices.find((i) => i.symbol.toUpperCase() === symbol) || currentIndices[0];
  const factsheet = INDEX_FACTSHEETS[index.symbol] || INDEX_FACTSHEETS['NIFTY 50'];
  const sectorWeightages = index.symbol.includes('BANK')
    ? [
        { sector: 'Private Banks', weightagePercent: 78.5, color: '#3B82F6', topStock: 'HDFCBANK' },
        { sector: 'Public Sector Banks', weightagePercent: 21.5, color: '#10B981', topStock: 'SBIN' },
      ]
    : NIFTY_50_SECTOR_WEIGHTAGES;

  const history = generateHistoricalPoints(index.lastPrice, 30);

  res.json({
    index,
    factsheet,
    sectorWeightages,
    history,
  });
});

// 4. All Popular Stocks / Screener (nseindia.com)
app.get('/api/nse/stocks', (req, res) => {
  const { query, sector } = req.query;
  let filtered = [...currentStocks];

  if (query && typeof query === 'string') {
    const q = query.trim().toUpperCase();
    filtered = filtered.filter(
      (s) => s.symbol.toUpperCase().includes(q) || s.companyName.toUpperCase().includes(q)
    );
  }

  if (sector && typeof sector === 'string' && sector !== 'All') {
    filtered = filtered.filter((s) => s.industry.toLowerCase().includes(sector.toLowerCase()));
  }

  res.json(filtered);
});

// Mutual Funds Endpoint (ET Mutual Funds Screener)
app.get('/api/mutual-funds', (req, res) => {
  const { category, search } = req.query;
  let list = [...MUTUAL_FUNDS_DATA];

  if (category && typeof category === 'string' && category !== 'All') {
    list = list.filter((m) => m.category.toLowerCase() === category.toLowerCase());
  }

  if (search && typeof search === 'string' && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (m) =>
        m.schemeName.toLowerCase().includes(q) ||
        m.amcName.toLowerCase().includes(q) ||
        m.subCategory.toLowerCase().includes(q)
    );
  }

  res.json(list);
});

// 5. Stock Quote Detail & Chart
app.get('/api/nse/stock/:symbol', (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const stock = currentStocks.find((s) => s.symbol === symbol);

  if (!stock) {
    // Generate a quick quote for any searched valid ticker
    const fallbackStock: StockQuote = {
      symbol,
      companyName: `${symbol} India Ltd.`,
      industry: 'Diversified',
      lastPrice: 1250.0,
      change: 15.5,
      pChange: 1.25,
      open: 1240.0,
      high: 1262.0,
      low: 1235.0,
      previousClose: 1234.5,
      volume: 4500000,
      turnoverCr: 562.5,
      yearHigh: 1450.0,
      yearLow: 920.0,
      marketCapCr: 125000,
      peRatio: 22.4,
      pbRatio: 3.2,
      dividendYield: 1.2,
      deliveryPercent: 52.0,
      isNifty50: false,
    };
    const history = generateHistoricalPoints(fallbackStock.lastPrice, 30);
    return res.json({ stock: fallbackStock, history });
  }

  const history = generateHistoricalPoints(stock.lastPrice, 30);
  res.json({ stock, history });
});

// 6. Option Chain (NSE F&O)
app.get('/api/nse/option-chain', (req, res) => {
  const symbol = (req.query.symbol as string || 'NIFTY').toUpperCase();
  // Return current NIFTY option chain
  res.json(OPTION_CHAIN_NIFTY);
});

// 7. FII / DII Flow
app.get('/api/nse/fii-dii', (req, res) => {
  res.json(FII_DII_RECORDS);
});

// 8. Corporate Actions & Calendar
app.get('/api/nse/corporate-actions', (req, res) => {
  res.json(CORPORATE_ACTIONS);
});

// 9. Gemini AI Market Commentary Endpoint
app.post('/api/gemini/analyze', async (req, res) => {
  try {
    const { prompt, context } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const client = getGeminiClient();

    if (!client) {
      // Offline fallback response when GEMINI_API_KEY is missing
      const offlineResult = generateOfflineAnalysis(prompt, context);
      return res.json({ analysis: offlineResult.analysis, chartData: offlineResult.chartData });
    }

    const systemInstruction = `You are an expert Indian Stock Market Analyst specializing in NSE India (nseindia.com) and NSE Indices (nseindices.com).
Provide crisp, actionable, structured insights in Markdown format.
Focus on index methodology, Nifty 50 constituents, option chain PCR/Max Pain analysis, FII/DII institutional flows, sectoral rotation, valuation metrics (P/E, P/B), and technical levels. Keep responses objective, informative, educational, and professional.

If relevant market trend or time-series data is discussed, append an embedded chart JSON block at the end of your response using exact format:
\`\`\`chart
{
  "title": "Chart Title Here",
  "data": [
    { "label": "Day 1", "value": 24100 },
    { "label": "Day 2", "value": 24200 }
  ]
}
\`\`\``;

    const userPrompt = context
      ? `Current NSE Market Snapshot: ${JSON.stringify(context)}\n\nUser Question: ${prompt}`
      : prompt;

    const response = await client.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ analysis: response.text });
  } catch (err: any) {
    console.warn('Gemini API Warning/Fallback:', err?.message || err);
    // Provide intelligent offline response on API failure/quota limit
    const fallback = generateOfflineAnalysis(req.body?.prompt || '', req.body?.context);
    res.json({ analysis: fallback.analysis, chartData: fallback.chartData });
  }
});

// Vite Middleware Integration
async function startServer() {
  try {
    if (process.env.NODE_ENV !== 'production') {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`NSE Tracker Server running on http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('Error starting server:', err);
    process.exit(1);
  }
}

startServer();
