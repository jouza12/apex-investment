export type AssetClass =
  | "antigravity"
  | "stocks"
  | "crypto"
  | "etf"
  | "bonds"
  | "commodities";

export type AdvisorRating = "STRONG_BUY" | "BUY" | "HOLD" | "WAIT";

export type RiskLevel = "Nízké" | "Střední" | "Vyšší";

export interface CandlePoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  assetClass: AssetClass;
  price: number;
  change24h: number;
  marketCap: number;
  volume24h: number;
  peRatio: number | null;
  high52w: number;
  low52w: number;
  stability?: number;
  location?: string;
  yieldApy?: number;
  description: string;
  sparkline: number[];
  candles: CandlePoint[];
  accentColor: string;
  // Advisor intelligence fields
  rating: AdvisorRating;
  apexScore: number; // 0 - 100
  targetPrice: number;
  riskLevel: RiskLevel;
  horizon: string;
  advisorSummary: string;
  bullReasons: string[];
  riskFactors: string[];
}

export interface MarketAlert {
  id: string;
  title: string;
  message: string;
  time: string;
  severity: "positive" | "warning" | "info";
  read: boolean;
  assetId?: string;
}

export type Timeframe = "1D" | "1W" | "1M" | "1Y" | "ALL";

export type NavTab =
  | "dashboard"
  | "advisor"
  | "markets"
  | "portfolio"
  | "settings";
