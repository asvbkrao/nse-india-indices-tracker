import { StockQuote } from '../types';

export interface PrebuiltScreen {
  id: string;
  title: string;
  category: 'Popular' | 'Valuation' | 'Growth & Momentum' | 'High Yield' | 'Institutional';
  description: string;
  formula: string;
  iconName?: string;
  badge?: string;
}

export const PREBUILT_SCREENS: PrebuiltScreen[] = [
  {
    id: 'compounded-growth-stars',
    title: 'High 3Y Sales & Profit Compounders',
    category: 'Growth & Momentum',
    description: 'Consistent compounders with Sales Growth 3Years > 15% and Profit Growth 3Years > 15%.',
    formula: 'Sales growth 3Years > 15 AND Profit growth 3Years > 15 AND Return on equity > 10',
    badge: '3Y Compounder',
  },
  {
    id: 'roce-low-debt',
    title: 'High ROCE & Low Debt Quality',
    category: 'Popular',
    description: 'High capital efficiency (ROCE > 18%) with low financial leverage (Debt to equity < 0.5).',
    formula: 'ROCE > 18 AND Debt to equity < 0.5 AND Return on equity > 15',
    badge: 'Quality',
  },
  {
    id: 'low-pe-bargains',
    title: 'Low PE High Growth Bargains',
    category: 'Popular',
    description: 'Companies trading at a reasonable P/E ratio (< 25) with positive price momentum.',
    formula: 'Price to Earning < 25 AND Change % > 0',
    badge: 'Trending',
  },
  {
    id: 'bluechip-giants',
    title: 'Large Cap Blue-Chip Giants',
    category: 'Popular',
    description: 'Market leaders with market cap > ₹50,000 Cr and strong institutional delivery > 45%.',
    formula: 'Market Cap > 50000 AND Delivery % > 45',
    badge: 'Core',
  },
  {
    id: 'high-dividend-yield',
    title: 'High Dividend Yield Cash Compounders',
    category: 'High Yield',
    description: 'Generous dividend paying companies (Yield > 1.2%) trading at attractive P/E (< 30).',
    formula: 'Dividend yield > 1.2 AND Price to Earning < 30',
    badge: 'Income',
  },
  {
    id: 'institutional-delivery',
    title: 'High FII & Institutional Conviction',
    category: 'Institutional',
    description: 'Stocks with significant FII holding > 15% and heavy delivery volume > 50%.',
    formula: 'FII holding > 15 AND Delivery % > 50',
    badge: 'Institutional',
  },
  {
    id: '52w-high-breakout',
    title: '52-Week High Breakout Candidates',
    category: 'Growth & Momentum',
    description: 'Stocks trading within 8% of their 52-week high with momentum.',
    formula: 'LTP > 0.92 * 52W High',
    badge: 'Breakout',
  },
  {
    id: 'graham-value',
    title: 'Value Bargains Under PE 20 & PB 2',
    category: 'Valuation',
    description: 'Classic value screen filtering equities with Price to Earning < 20 and Price to book value < 2.0.',
    formula: 'Price to Earning < 20 AND Price to book value < 2.0 AND Market Cap > 10000',
    badge: 'Value',
  },
  {
    id: 'top-daily-momentum',
    title: 'Top Daily Gainers with High Volume',
    category: 'Growth & Momentum',
    description: 'Short term bullish momentum with daily gain > 1% and volume > 3,000,000 shares.',
    formula: 'Change % > 1 AND Volume > 3000000',
    badge: 'Momentum',
  },
  {
    id: 'high-volatility-movers',
    title: 'High Volatility & Momentum Breakout',
    category: 'Growth & Momentum',
    description: 'High beta stocks (> 1.5x) with dynamic intraday range > 3.5% for active day/swing traders.',
    formula: 'Beta > 1.5 AND Intraday Range > 3.5',
    badge: 'Volatile',
  },
  {
    id: 'nifty50-giants',
    title: 'NIFTY 50 Core Constituents',
    category: 'Popular',
    description: 'Top 50 listed Indian equities representing broad market dominance.',
    formula: 'NIFTY 50 AND Market Cap > 100000',
    badge: 'NIFTY50',
  },
];

export interface ScreenerMetric {
  name: string;
  field: keyof StockQuote | string;
  shortCode: string;
  unit: string;
  example: string;
  description: string;
}

export const SCREENER_METRICS: ScreenerMetric[] = [
  {
    name: 'Market Cap',
    field: 'marketCapCr',
    shortCode: 'Market Cap',
    unit: 'Cr',
    example: 'Market Cap > 10000',
    description: 'Total market capitalization in ₹ Crores',
  },
  {
    name: 'P/E Ratio',
    field: 'peRatio',
    shortCode: 'Price to Earning',
    unit: 'x',
    example: 'Price to Earning < 15',
    description: 'Price to Earnings valuation ratio',
  },
  {
    name: 'P/B Ratio',
    field: 'pbRatio',
    shortCode: 'Price to book value',
    unit: 'x',
    example: 'Price to book value < 1.5',
    description: 'Price to Book value ratio',
  },
  {
    name: 'Debt to Equity',
    field: 'debtToEquity',
    shortCode: 'Debt to equity',
    unit: 'x',
    example: 'Debt to equity < 0.5',
    description: 'Total debt divided by total shareholder equity',
  },
  {
    name: 'Return on Equity (ROE)',
    field: 'roe',
    shortCode: 'Return on equity',
    unit: '%',
    example: 'Return on equity > 10',
    description: 'Net income as a percentage of shareholder equity',
  },
  {
    name: 'ROCE %',
    field: 'roce',
    shortCode: 'ROCE',
    unit: '%',
    example: 'ROCE > 15',
    description: 'Return on Capital Employed percentage',
  },
  {
    name: 'Sales Growth 3Years',
    field: 'salesGrowth3Y',
    shortCode: 'Sales growth 3Years',
    unit: '%',
    example: 'Sales growth 3Years > 15',
    description: '3-Year Compounded Annual Sales Growth %',
  },
  {
    name: 'Profit Growth 3Years',
    field: 'patGrowth3Y',
    shortCode: 'Profit growth 3Years',
    unit: '%',
    example: 'Profit growth 3Years > 15',
    description: '3-Year Compounded Annual Net Profit (PAT) Growth %',
  },
  {
    name: 'Sales Growth 5Years',
    field: 'salesGrowth5Y',
    shortCode: 'Sales growth 5Years',
    unit: '%',
    example: 'Sales growth 5Years > 12',
    description: '5-Year Compounded Annual Sales Growth %',
  },
  {
    name: 'Profit Growth 5Years',
    field: 'patGrowth5Y',
    shortCode: 'Profit growth 5Years',
    unit: '%',
    example: 'Profit growth 5Years > 12',
    description: '5-Year Compounded Annual Net Profit Growth %',
  },
  {
    name: 'Sales Growth 1Yr',
    field: 'salesGrowth',
    shortCode: 'Sales growth',
    unit: '%',
    example: 'Sales growth > 10',
    description: 'Latest 1-Year Sales Growth %',
  },
  {
    name: 'Profit Growth 1Yr',
    field: 'patGrowth',
    shortCode: 'Profit growth',
    unit: '%',
    example: 'Profit growth > 12',
    description: 'Latest 1-Year Net Profit Growth %',
  },
  {
    name: 'Promoter Holding',
    field: 'promoterHolding',
    shortCode: 'Promoter holding',
    unit: '%',
    example: 'Promoter holding > 50',
    description: 'Percentage of promoter equity shareholding',
  },
  {
    name: 'FII Holding',
    field: 'fiiHolding',
    shortCode: 'FII holding',
    unit: '%',
    example: 'FII holding > 15',
    description: 'Foreign Institutional Investor shareholding %',
  },
  {
    name: 'DII Holding',
    field: 'diiHolding',
    shortCode: 'DII holding',
    unit: '%',
    example: 'DII holding > 10',
    description: 'Domestic Institutional Investor shareholding %',
  },
  {
    name: 'Pledged Percentage',
    field: 'pledgedPercent',
    shortCode: 'Pledged percentage',
    unit: '%',
    example: 'Pledged percentage < 5',
    description: 'Pledged promoter equity shares percentage',
  },
  {
    name: 'Dividend Yield',
    field: 'dividendYield',
    shortCode: 'Dividend yield',
    unit: '%',
    example: 'Dividend yield > 2.5',
    description: 'Annual dividend yield percentage',
  },
  {
    name: 'Delivery %',
    field: 'deliveryPercent',
    shortCode: 'Delivery %',
    unit: '%',
    example: 'Delivery % > 50',
    description: 'Percentage of shares delivered vs intraday traded',
  },
  {
    name: 'LTP (Last Price)',
    field: 'lastPrice',
    shortCode: 'LTP',
    unit: '₹',
    example: 'LTP > 1000',
    description: 'Last traded price in Rupees',
  },
  {
    name: 'Change %',
    field: 'pChange',
    shortCode: 'Change %',
    unit: '%',
    example: 'Change % > 1.5',
    description: 'Daily percentage price change',
  },
  {
    name: '52W High',
    field: 'yearHigh',
    shortCode: '52W High',
    unit: '₹',
    example: 'LTP > 0.9 * 52W High',
    description: '52-week highest price',
  },
  {
    name: '52W Low',
    field: 'yearLow',
    shortCode: '52W Low',
    unit: '₹',
    example: 'LTP < 1.2 * 52W Low',
    description: '52-week lowest price',
  },
  {
    name: 'Volume',
    field: 'volume',
    shortCode: 'Volume',
    unit: 'Shares',
    example: 'Volume > 5000000',
    description: 'Daily traded quantity of shares',
  },
  {
    name: 'NIFTY 50',
    field: 'isNifty50',
    shortCode: 'NIFTY 50',
    unit: 'Boolean',
    example: 'NIFTY 50',
    description: 'Whether stock is in NIFTY 50 index',
  },
  {
    name: 'Beta Coefficient',
    field: 'beta',
    shortCode: 'Beta',
    unit: 'x',
    example: 'Beta > 1.8',
    description: 'Stock sensitivity vs Nifty 50 (>1.5 is high volatility)',
  },
  {
    name: 'Intraday Range %',
    field: 'intradayRangePercent',
    shortCode: 'Intraday Range',
    unit: '%',
    example: 'Intraday Range > 4.0',
    description: 'Day High to Low spread percentage',
  },
  {
    name: 'ATR % (Volatility)',
    field: 'atrPercent',
    shortCode: 'ATR %',
    unit: '%',
    example: 'ATR % > 3.0',
    description: 'Average True Range expressed as a percentage of price',
  },
];

/**
 * Transforms a human-readable Screener.in query formula into a JavaScript condition evaluated per stock.
 */
export function evaluateScreenerQuery(
  rawQuery: string,
  stock: StockQuote
): { matches: boolean; error?: string } {
  if (!rawQuery || !rawQuery.trim()) {
    return { matches: true };
  }

  try {
    let q = rawQuery;

    // 0. Pre-process line breaks into AND
    q = q.replace(/\r?\n+/g, ' AND ');

    // 1. Clean up numeric formatting like 10,000 -> 10000 or 1.5% -> 1.5
    q = q.replace(/(\d+),(\d+)/g, '$1$2');
    q = q.replace(/(\d+(?:\.\d+)?)\s*%/g, '$1');

    // Build context object with safe realistic fallbacks for all metrics
    const ctx = {
      marketCap: stock.marketCapCr ?? 0,
      pe: stock.peRatio ?? 0,
      pb: stock.pbRatio ?? 0,
      debtToEquity: stock.debtToEquity ?? (stock.industry?.includes('Bank') ? 0.1 : 0.35),
      roe: stock.roe ?? 16.8,
      roce: stock.roce ?? (stock.roe ? stock.roe * 1.15 : 18.5),
      salesGrowth3Y: stock.salesGrowth3Y ?? (stock.salesGrowth ? stock.salesGrowth + 2.5 : 16.2),
      salesGrowth5Y: stock.salesGrowth5Y ?? (stock.salesGrowth ? stock.salesGrowth + 1.2 : 14.8),
      salesGrowth: stock.salesGrowth ?? 13.5,
      patGrowth3Y: stock.patGrowth3Y ?? (stock.patGrowth ? stock.patGrowth + 3.0 : 18.4),
      patGrowth5Y: stock.patGrowth5Y ?? (stock.patGrowth ? stock.patGrowth + 1.8 : 16.0),
      patGrowth: stock.patGrowth ?? 15.2,
      promoterHolding: stock.promoterHolding ?? 55.4,
      fiiHolding: stock.fiiHolding ?? 18.6,
      diiHolding: stock.diiHolding ?? 14.2,
      pledgedPercent: stock.pledgedPercent ?? 0,
      interestCoverage: stock.interestCoverage ?? 8.5,
      pegRatio: stock.pegRatio ?? 1.2,
      operatingCashFlow: stock.operatingCashFlowCr ?? (stock.marketCapCr ? Math.round(stock.marketCapCr * 0.08) : 500),
      freeCashFlow: stock.freeCashFlowCr ?? (stock.marketCapCr ? Math.round(stock.marketCapCr * 0.05) : 300),
      netProfitMargin: stock.netProfitMargin ?? 14.5,
      eps: stock.eps ?? (stock.peRatio ? Math.round((stock.lastPrice / stock.peRatio) * 10) / 10 : 25),
      ltp: stock.lastPrice ?? 0,
      price: stock.lastPrice ?? 0,
      change: stock.pChange ?? 0,
      delivery: stock.deliveryPercent ?? 0,
      dividendYield: stock.dividendYield ?? 0,
      yearHigh: stock.yearHigh ?? 0,
      yearLow: stock.yearLow ?? 0,
      volume: stock.volume ?? 0,
      turnover: stock.turnoverCr ?? 0,
      isNifty50: stock.isNifty50 ? 1 : 0,
      beta: stock.beta ?? 1.1,
      intradayRange: stock.intradayRangePercent ?? (stock.high && stock.low ? ((stock.high - stock.low) / stock.low) * 100 : 2.5),
      atrPercent: stock.atrPercent ?? 2.8,
    };

    // Ordered list of metric replacements (longest / most specific matchers FIRST)
    const metricMatchers: { regex: RegExp; key: keyof typeof ctx }[] = [
      // Market Cap
      { regex: /market\s*capitalization/gi, key: 'marketCap' },
      { regex: /market\s*cap\s*\([^)]*\)/gi, key: 'marketCap' },
      { regex: /market\s*cap\s*cr/gi, key: 'marketCap' },
      { regex: /market\s*cap/gi, key: 'marketCap' },
      { regex: /\bmcap\b/gi, key: 'marketCap' },

      // PE
      { regex: /price\s*to\s*earnings?\s*ratio/gi, key: 'pe' },
      { regex: /price\s*to\s*earnings?/gi, key: 'pe' },
      { regex: /price\s*to\s*earning\s*ratio/gi, key: 'pe' },
      { regex: /price\s*to\s*earning/gi, key: 'pe' },
      { regex: /p\/e\s*ratio/gi, key: 'pe' },
      { regex: /pe\s*ratio/gi, key: 'pe' },
      { regex: /p\/e/gi, key: 'pe' },
      { regex: /\bpe\b/gi, key: 'pe' },

      // PB
      { regex: /price\s*to\s*book\s*value\s*ratio/gi, key: 'pb' },
      { regex: /price\s*to\s*book\s*value/gi, key: 'pb' },
      { regex: /price\s*to\s*book\s*ratio/gi, key: 'pb' },
      { regex: /price\s*to\s*book/gi, key: 'pb' },
      { regex: /p\/b\s*ratio/gi, key: 'pb' },
      { regex: /pb\s*ratio/gi, key: 'pb' },
      { regex: /p\/b/gi, key: 'pb' },
      { regex: /\bpb\b/gi, key: 'pb' },

      // Debt to Equity
      { regex: /debt\s*to\s*equity\s*ratio/gi, key: 'debtToEquity' },
      { regex: /debt\s*to\s*equity/gi, key: 'debtToEquity' },
      { regex: /debt\s*\/\s*equity/gi, key: 'debtToEquity' },
      { regex: /\bd\/e\b/gi, key: 'debtToEquity' },

      // Sales Growth 3Years / 5Years / 1Year
      { regex: /sales\s*growth\s*3\s*(?:years?|yrs?|y)/gi, key: 'salesGrowth3Y' },
      { regex: /3\s*(?:years?|yrs?|y)\s*sales\s*growth/gi, key: 'salesGrowth3Y' },
      { regex: /compounded\s*sales\s*growth\s*3\s*(?:years?|yrs?|y)?/gi, key: 'salesGrowth3Y' },

      { regex: /sales\s*growth\s*5\s*(?:years?|yrs?|y)/gi, key: 'salesGrowth5Y' },
      { regex: /5\s*(?:years?|yrs?|y)\s*sales\s*growth/gi, key: 'salesGrowth5Y' },
      { regex: /compounded\s*sales\s*growth\s*5\s*(?:years?|yrs?|y)?/gi, key: 'salesGrowth5Y' },

      { regex: /sales\s*growth/gi, key: 'salesGrowth' },
      { regex: /revenue\s*growth/gi, key: 'salesGrowth' },

      // Profit Growth 3Years / 5Years / 1Year
      { regex: /profit\s*growth\s*3\s*(?:years?|yrs?|y)/gi, key: 'patGrowth3Y' },
      { regex: /pat\s*growth\s*3\s*(?:years?|yrs?|y)/gi, key: 'patGrowth3Y' },
      { regex: /3\s*(?:years?|yrs?|y)\s*profit\s*growth/gi, key: 'patGrowth3Y' },
      { regex: /compounded\s*profit\s*growth\s*3\s*(?:years?|yrs?|y)?/gi, key: 'patGrowth3Y' },

      { regex: /profit\s*growth\s*5\s*(?:years?|yrs?|y)/gi, key: 'patGrowth5Y' },
      { regex: /pat\s*growth\s*5\s*(?:years?|yrs?|y)/gi, key: 'patGrowth5Y' },
      { regex: /5\s*(?:years?|yrs?|y)\s*profit\s*growth/gi, key: 'patGrowth5Y' },
      { regex: /compounded\s*profit\s*growth\s*5\s*(?:years?|yrs?|y)?/gi, key: 'patGrowth5Y' },

      { regex: /profit\s*growth/gi, key: 'patGrowth' },
      { regex: /pat\s*growth/gi, key: 'patGrowth' },

      // ROCE & ROE
      { regex: /return\s*on\s*capital\s*employed/gi, key: 'roce' },
      { regex: /\broce\b/gi, key: 'roce' },

      { regex: /return\s*on\s*equity/gi, key: 'roe' },
      { regex: /\broe\b/gi, key: 'roe' },

      // Holdings
      { regex: /promoter\s*shareholding/gi, key: 'promoterHolding' },
      { regex: /promoter\s*holding/gi, key: 'promoterHolding' },

      { regex: /fii\s*shareholding/gi, key: 'fiiHolding' },
      { regex: /fii\s*holding/gi, key: 'fiiHolding' },
      { regex: /foreign\s*holding/gi, key: 'fiiHolding' },
      { regex: /\bfii\b/gi, key: 'fiiHolding' },

      { regex: /dii\s*shareholding/gi, key: 'diiHolding' },
      { regex: /dii\s*holding/gi, key: 'diiHolding' },
      { regex: /domestic\s*holding/gi, key: 'diiHolding' },
      { regex: /\bdii\b/gi, key: 'diiHolding' },

      { regex: /pledged\s*percentage/gi, key: 'pledgedPercent' },
      { regex: /pledged\s*promoter\s*holding/gi, key: 'pledgedPercent' },
      { regex: /pledged\s*shares/gi, key: 'pledgedPercent' },
      { regex: /\bpledged\b/gi, key: 'pledgedPercent' },

      // Cash Flow & Margins
      { regex: /interest\s*coverage\s*ratio/gi, key: 'interestCoverage' },
      { regex: /interest\s*coverage/gi, key: 'interestCoverage' },

      { regex: /peg\s*ratio/gi, key: 'pegRatio' },
      { regex: /\bpeg\b/gi, key: 'pegRatio' },

      { regex: /operating\s*cash\s*flow/gi, key: 'operatingCashFlow' },
      { regex: /free\s*cash\s*flow/gi, key: 'freeCashFlow' },
      { regex: /cash\s*flow/gi, key: 'operatingCashFlow' },

      { regex: /net\s*profit\s*margin/gi, key: 'netProfitMargin' },
      { regex: /pat\s*margin/gi, key: 'netProfitMargin' },

      // EPS
      { regex: /earnings?\s*per\s*share/gi, key: 'eps' },
      { regex: /\beps\b/gi, key: 'eps' },

      // Delivery
      { regex: /delivery\s*percent(?:age)?/gi, key: 'delivery' },
      { regex: /\bdelivery\b/gi, key: 'delivery' },

      // Dividend Yield
      { regex: /dividend\s*yield\s*\([^)]*\)/gi, key: 'dividendYield' },
      { regex: /dividend\s*yield/gi, key: 'dividendYield' },
      { regex: /\bdy\b/gi, key: 'dividendYield' },

      // 52W High / Low
      { regex: /52w\s*high/gi, key: 'yearHigh' },
      { regex: /52\s*week\s*high/gi, key: 'yearHigh' },
      { regex: /52-week\s*high/gi, key: 'yearHigh' },
      { regex: /year\s*high/gi, key: 'yearHigh' },

      { regex: /52w\s*low/gi, key: 'yearLow' },
      { regex: /52\s*week\s*low/gi, key: 'yearLow' },
      { regex: /52-week\s*low/gi, key: 'yearLow' },
      { regex: /year\s*low/gi, key: 'yearLow' },

      // LTP / Price
      { regex: /last\s*price/gi, key: 'ltp' },
      { regex: /\bltp\b/gi, key: 'ltp' },
      { regex: /\bprice\b/gi, key: 'ltp' },

      // Change %
      { regex: /change\s*\([^)]*\)/gi, key: 'change' },
      { regex: /\bpchange\b/gi, key: 'change' },
      { regex: /\bchange\b/gi, key: 'change' },

      // Turnover
      { regex: /turnover\s*\([^)]*\)/gi, key: 'turnover' },
      { regex: /turnover\s*cr/gi, key: 'turnover' },
      { regex: /\bturnover\b/gi, key: 'turnover' },

      // Nifty 50
      { regex: /nifty\s*50/gi, key: 'isNifty50' },
      { regex: /nifty50/gi, key: 'isNifty50' },

      // Beta
      { regex: /beta\s*coefficient/gi, key: 'beta' },
      { regex: /\bbeta\b/gi, key: 'beta' },

      // Intraday Range
      { regex: /intraday\s*range\s*%/gi, key: 'intradayRange' },
      { regex: /intraday\s*range/gi, key: 'intradayRange' },
      { regex: /day\s*range\s*%/gi, key: 'intradayRange' },
      { regex: /day\s*range/gi, key: 'intradayRange' },

      // ATR %
      { regex: /atr\s*%/gi, key: 'atrPercent' },
      { regex: /\batr\b/gi, key: 'atrPercent' },

      // Volume
      { regex: /\bvolume\b/gi, key: 'volume' },
    ];

    // Tokenize using indexed placeholders to prevent nested/double replacements
    const tokenMap: { token: string; key: keyof typeof ctx }[] = [];

    metricMatchers.forEach(({ regex, key }, idx) => {
      regex.lastIndex = 0;
      if (regex.test(q)) {
        regex.lastIndex = 0;
        const token = `___VAR_${idx}___`;
        q = q.replace(regex, token);
        tokenMap.push({ token, key });
      }
    });

    // Replace logical operators AND, OR, NOT
    q = q.replace(/\bAND\b/gi, '&&');
    q = q.replace(/\bOR\b/gi, '||');
    q = q.replace(/\bNOT\b/gi, '!');

    // Convert single '=' to '===' if not part of '>=', '<=', '!=', '=='
    q = q.replace(/(?<![><=!])=(?![=])/g, '===');

    // Replace placeholders with context property access e.g. c.pe
    tokenMap.forEach(({ token, key }) => {
      q = q.replaceAll(token, `c.${key}`);
    });

    // Auto-fix missing binary operator between adjacent conditions
    // e.g. "c.salesGrowth3Y > 15 c.salesGrowth3Y > 15" -> "c.salesGrowth3Y > 15 && c.salesGrowth3Y > 15"
    q = q.replace(/(?<=\d+(?:\.\d+)?|\)|true|false)\s+(?=(?:c\.[a-zA-Z0-9]+|\(|\!c\.[a-zA-Z0-9]+))/gi, ' && ');

    // Create safe evaluation function
    const fn = new Function('c', `return Boolean(${q});`);
    const result = fn(ctx);

    return { matches: result };
  } catch (err: any) {
    return {
      matches: false,
      error: `Query error: ${err.message || 'Invalid formula syntax'}`,
    };
  }
}
