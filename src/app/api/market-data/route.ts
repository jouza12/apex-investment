import { NextResponse } from "next/server";

export const revalidate = 60;

interface LiveQuote {
  price: number;
  change24h: number;
  live: boolean;
}

const COINGECKO_MAP: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  LINK: "chainlink",
  SOL: "solana",
  AVAX: "avalanche-2",
  XRP: "ripple",
  ADA: "cardano",
};

// Map our symbols to Yahoo Finance symbols
const YAHOO_SYMBOL_MAP: Record<string, string> = {
  NVDA: "NVDA",
  MSFT: "MSFT",
  TSM: "TSM",
  AMZN: "AMZN",
  GOOGL: "GOOGL",
  ASML: "ASML",
  LLY: "LLY",
  JPM: "JPM",
  AAPL: "AAPL",
  TSLA: "TSLA",
  META: "META",
  "BRK.B": "BRK-B",
  V: "V",
  NFLX: "NFLX",
  AMD: "AMD",
  KO: "KO",
  MCD: "MCD",
  AVGO: "AVGO",
  MA: "MA",
  COST: "COST",
  WMT: "WMT",
  JNJ: "JNJ",
  ORCL: "ORCL",
  SAP: "SAP",
  VOO: "VOO",
  VTI: "VTI",
  QQQ: "QQQ",
  SCHD: "SCHD",
  VNQ: "VNQ",
  BOTZ: "BOTZ",
  O: "O",
  PLD: "PLD",
  AMT: "AMT",
  EQIX: "EQIX",
  DLR: "DLR",
  TLT: "TLT",
  GOLD: "GC=F",
  SLV: "SLV",
  COPX: "COPX",
  URA: "URA",
  USO: "USO",
};

async function fetchFxRate(): Promise<{ rate: number; live: boolean }> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.rates?.CZK && Number.isFinite(data.rates.CZK)) {
        return { rate: Number(data.rates.CZK.toFixed(4)), live: true };
      }
    }
  } catch {
    // fallback below
  }
  return { rate: 23.45, live: false };
}

async function fetchCryptoQuotes(): Promise<Record<string, LiveQuote>> {
  const quotes: Record<string, LiveQuote> = {};
  try {
    const ids = Object.values(COINGECKO_MAP).join(",");
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`;
    const res = await fetch(url, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4500),
      headers: { Accept: "application/json" },
    });
    if (res.ok) {
      const data = await res.json();
      for (const [sym, cgId] of Object.entries(COINGECKO_MAP)) {
        const entry = data?.[cgId];
        if (entry && typeof entry.usd === "number") {
          quotes[sym] = {
            price: Number(entry.usd.toFixed(entry.usd < 10 ? 3 : 2)),
            change24h: Number((entry.usd_24h_change ?? 0).toFixed(2)),
            live: true,
          };
        }
      }
    }
  } catch {
    // ignore
  }
  return quotes;
}

async function fetchYahooQuotes(): Promise<Record<string, LiveQuote>> {
  const quotes: Record<string, LiveQuote> = {};
  try {
    const yahooSyms = Object.values(YAHOO_SYMBOL_MAP).join(",");
    const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(yahooSyms)}`;
    const res = await fetch(url, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4500),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ApexInvestment/1.0)",
        Accept: "application/json",
      },
    });
    if (res.ok) {
      const data = await res.json();
      const results = data?.quoteResponse?.result;
      if (Array.isArray(results)) {
        const reverseMap: Record<string, string> = {};
        for (const [ourSym, ySym] of Object.entries(YAHOO_SYMBOL_MAP)) {
          reverseMap[ySym] = ourSym;
        }
        for (const r of results) {
          const ourSym = reverseMap[r.symbol];
          if (ourSym && typeof r.regularMarketPrice === "number") {
            quotes[ourSym] = {
              price: Number(r.regularMarketPrice.toFixed(2)),
              change24h: Number((r.regularMarketChangePercent ?? 0).toFixed(2)),
              live: true,
            };
          }
        }
      }
    }
  } catch {
    // ignore
  }
  return quotes;
}

export async function GET() {
  const [fx, cryptoQuotes, stockQuotes] = await Promise.all([
    fetchFxRate(),
    fetchCryptoQuotes(),
    fetchYahooQuotes(),
  ]);

  const quotes: Record<string, LiveQuote> = {
    ...stockQuotes,
    ...cryptoQuotes,
  };

  return NextResponse.json({
    usdToCzk: fx.rate,
    fxLive: fx.live,
    liveCount: Object.keys(quotes).length,
    updatedAt: new Date().toISOString(),
    quotes,
  });
}
