export interface IndexData {
  symbol: string;
  name: string;
  lastPrice: number;
  change: number;
  pChange: number;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  yearHigh: number;
  yearLow: number;
  pe?: number;
  pb?: number;
  dy?: number; // Dividend yield
  category: 'Broad Market' | 'Sectoral' | 'Thematic & Strategy' | 'Fixed Income';
  description?: string;
  oneYearReturn?: number;
  threeYearReturn?: number;
  fiveYearReturn?: number;
  sparkline?: number[];
}

export interface StockQuote {
  symbol: string;
  companyName: string;
  industry: string;
  lastPrice: number;
  change: number;
  pChange: number;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  volume: number;
  turnoverCr: number;
  yearHigh: number;
  yearLow: number;
  marketCapCr: number;
  peRatio: number;
  pbRatio: number;
  dividendYield: number;
  deliveryPercent: number;
  debtToEquity?: number;
  roe?: number;
  roce?: number;
  salesGrowth?: number;
  salesGrowth3Y?: number;
  salesGrowth5Y?: number;
  patGrowth?: number;
  patGrowth3Y?: number;
  patGrowth5Y?: number;
  promoterHolding?: number;
  fiiHolding?: number;
  diiHolding?: number;
  pledgedPercent?: number;
  interestCoverage?: number;
  pegRatio?: number;
  operatingCashFlowCr?: number;
  freeCashFlowCr?: number;
  netProfitMargin?: number;
  eps?: number;
  indexWeightage?: number;
  isNifty50?: boolean;
  beta?: number;
  intradayRangePercent?: number;
  atrValue?: number;
  atrPercent?: number;
  volatilityRank?: 'Extreme' | 'High' | 'Moderate' | 'Low';
  volatilityTag?: string;
}

export interface SectorWeightage {
  sector: string;
  weightagePercent: number;
  color: string;
  topStock: string;
}

export interface OptionChainRow {
  strikePrice: number;
  callOI: number;
  callChangeOI: number;
  callLTP: number;
  callIV: number;
  callVolume: number;
  putLTP: number;
  putIV: number;
  putVolume: number;
  putOI: number;
  putChangeOI: number;
}

export interface OptionChainSummary {
  underlyingValue: number;
  underlyingSymbol: string;
  expiryDate: string;
  expiryDatesList: string[];
  totalCallOI: number;
  totalPutOI: number;
  pcr: number;
  maxPainStrike: number;
  rows: OptionChainRow[];
}

export interface FiiDiiRecord {
  date: string;
  fiiGrossBuy: number;
  fiiGrossSell: number;
  fiiNet: number;
  diiGrossBuy: number;
  diiGrossSell: number;
  diiNet: number;
}

export interface CorporateAction {
  id: string;
  symbol: string;
  companyName: string;
  purpose: string;
  subject: string;
  exDate: string;
  recordDate?: string;
  category: 'Dividend' | 'Bonus/Split' | 'Results' | 'Board Meeting' | 'IPO';
}

export interface HistoricalPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface IndexFactsheet {
  symbol: string;
  name: string;
  baseDate: string;
  baseValue: number;
  rebalancingFrequency: string;
  noOfConstituents: number;
  topHoldings: { symbol: string; companyName: string; weight: number }[];
  methodologySummary: string;
  keyBenefits: string[];
}

export type MarketRegimeType =
  | 'Sideways'
  | 'Flat'
  | 'Trending Bullish'
  | 'Trending Bearish'
  | 'High Volatility';

export interface MarketStatus {
  marketState: 'Open' | 'Closed' | 'Pre-Open' | 'Post-Close';
  tradeDate: string;
  advances: number;
  declines: number;
  unchanged: number;
  totalTradedValueCr: number;
  marketRegime: MarketRegimeType;
  regimeBadge: string;
  regimeDescription: string;
  indiaVix: {
    value: number;
    change: number;
    pChange: number;
    status: 'Subdued / Low' | 'Moderate' | 'Elevated' | 'High Volatility';
  };
  niftyRange: {
    high: number;
    low: number;
    rangePoints: number;
    rangePercent: number;
    status: 'Narrow (Sideways)' | 'Normal' | 'Expanded (Volatile)';
  };
  marketBreadthRatio: number;
  pcrRatio: number;
  keyLevels: {
    support1: number;
    support2: number;
    resistance1: number;
    resistance2: number;
    pivot: number;
  };
  regimeTactics: string[];
}

export interface MutualFundScheme {
  id: string;
  schemeName: string;
  amcName: string;
  category: 'Equity' | 'Debt' | 'Hybrid' | 'Index' | 'ELSS' | 'Sectoral';
  subCategory: string;
  nav: number;
  navChange: number;
  navpChange: number;
  ratingStars: 1 | 2 | 3 | 4 | 5;
  returns1Y: number;
  returns3Y: number;
  returns5Y: number;
  aumCr: number;
  expenseRatio: number;
  minSipAmount: number;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Very High';
  fundManager: string;
  topHoldings: { name: string; weight: number }[];
  assetAllocation: { equity: number; debt: number; cash: number };
  exitLoad: string;
}
