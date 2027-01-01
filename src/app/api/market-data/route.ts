import { NextResponse } from "next/server";

export const revalidate = 60;

interface CandleOut {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface LiveQuote {
  price: number;
  change24h: number;
  high52w?: number;
  low52w?: number;
  candles?: CandleOut[];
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

const YAHOO_SYMBOL_MAP: Record<string, string> = {
  NVDA: "NVDA",
  MSFT: "MSFT",
  TSM: "TSM",
  AMZN: "AMZN",
  GOOGL: "GOOGL",
  ASML: "ASML",
  LLY: "LLY",
  CEZ: "CEZ.PR",
  KOMB: "KOMB.PR",
  MONET: "MONET.PR",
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
  MC: "MC.PA",
  VWCE: "VWCE.DE",
  EUNL: "EUNL.DE",
  SXR8: "SXR8.DE",
  EXS1: "EXS1.DE",
  EIMI: "EIMI.L",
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
  US10Y: "IEF",
  DE10Y: "EUNH.DE",
  GOLD: "GC=F",
  SLV: "SLV",
  COPX: "COPX",
  URA: "URA",
  USO: "USO",
};

async function fetchFxRates(): Promise<{
  usdToCzk: number;
  eurToUsd: number;
  live: boolean;
}> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const data = await res.json();
      const czk = data?.rates?.CZK;
      const eur = data?.rates?.EUR;
      if (typeof czk === "number" && czk > 0) {
        const eurToUsd =
          typeof eur === "number" && eur > 0 ? Number((1 / eur).toFixed(4)) : 1.08;
        return {
          usdToCzk: Number(czk.toFixed(4)),
          eurToUsd,
          live: true,
        };
      }
    }
  } catch {
    // fallback
  }
  return { usdToCzk: 23.45, eurToUsd: 1.08, live: false };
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

    // Fetch 30-day OHLC candles for each crypto in parallel
    await Promise.all(
      Object.entries(COINGECKO_MAP).map(async ([sym, cgId]) => {
        if (!quotes[sym]) return;
        try {
          const ohlcRes = await fetch(
            `https://api.coingecko.com/api/v3/coins/${cgId}/ohlc?vs_currency=usd&days=30`,
            {
              next: { revalidate: 300 },
              signal: AbortSignal.timeout(4000),
              headers: { Accept: "application/json" },
            }
          );
          if (!ohlcRes.ok) return;
          const rows = await ohlcRes.json();
          if (Array.isArray(rows) && rows.length > 0) {
            // Aggregate to ~30 daily-like candles
            const step = Math.max(1, Math.floor(rows.length / 30));
            const candles: CandleOut[] = [];
            for (let i = 0; i < rows.length; i += step) {
              const [ts, o, h, l, c] = rows[i];
              const d = new Date(ts);
              candles.push({
                date: `${d.getDate()}.${d.getMonth() + 1}.`,
                open: Number(o.toFixed(o < 10 ? 3 : 2)),
                high: Number(h.toFixed(h < 10 ? 3 : 2)),
                low: Number(l.toFixed(l < 10 ? 3 : 2)),
                close: Number(c.toFixed(c < 10 ? 3 : 2)),
                volume: 0,
              });
            }
            quotes[sym].candles = candles.slice(-30);
          }
        } catch {
          // ignore per-coin ohlc failure
        }
      })
    );
  } catch {
    // ignore
  }
  return quotes;
}

async function fetchSingleYahooChart(
  ourSym: string,
  yahooSym: string,
  fxUsdToCzk: number,
  fxEurToUsd: number
): Promise<[string, LiveQuote] | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      yahooSym
    )}?range=1mo&interval=1d`;
    const res = await fetch(url, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4500),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ApexInvestment/1.0)",
        Accept: "application/json",
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const result = data?.chart?.result?.[0];
    const meta = result?.meta;
    const rawPrice = meta?.regularMarketPrice;
    if (typeof rawPrice !== "number" || !Number.isFinite(rawPrice)) return null;

    let conv = 1;
    if (meta?.currency === "CZK" && fxUsdToCzk > 0) {
      conv = 1 / fxUsdToCzk;
    } else if (meta?.currency === "EUR") {
      conv = fxEurToUsd;
    }

    // Parse real 30-day OHLC candles
    const timestamps: number[] = result?.timestamp || [];
    const quote = result?.indicators?.quote?.[0];
    const candles: CandleOut[] = [];
    if (quote && Array.isArray(timestamps)) {
      for (let i = 0; i < timestamps.length; i++) {
        const o = quote.open?.[i];
        const h = quote.high?.[i];
        const l = quote.low?.[i];
        const c = quote.close?.[i];
        const v = quote.volume?.[i] ?? 0;
        if (
          typeof o === "number" &&
          typeof h === "number" &&
          typeof l === "number" &&
          typeof c === "number"
        ) {
          const d = new Date(timestamps[i] * 1000);
          candles.push({
            date: `${d.getDate()}.${d.getMonth() + 1}.`,
            open: Number((o * conv).toFixed(2)),
            high: Number((h * conv).toFixed(2)),
            low: Number((l * conv).toFixed(2)),
            close: Number((c * conv).toFixed(2)),
            volume: Math.round(v),
          });
        }
      }
    }

    const priceUsd = rawPrice * conv;
    // Use yesterday's close (second-to-last daily candle), NOT meta.chartPreviousClose (which is 1 month ago on range=1mo)
    const prevDayCloseUsd =
      candles.length >= 2 && candles[candles.length - 2].close > 0
        ? candles[candles.length - 2].close
        : priceUsd;
    const changePct =
      prevDayCloseUsd > 0 ? ((priceUsd - prevDayCloseUsd) / prevDayCloseUsd) * 100 : 0;

    const high52w =
      typeof meta?.fiftyTwoWeekHigh === "number"
        ? Number((meta.fiftyTwoWeekHigh * conv).toFixed(2))
        : undefined;
    const low52w =
      typeof meta?.fiftyTwoWeekLow === "number"
        ? Number((meta.fiftyTwoWeekLow * conv).toFixed(2))
        : undefined;

    return [
      ourSym,
      {
        price: Number(priceUsd.toFixed(2)),
        change24h: Number(changePct.toFixed(2)),
        high52w,
        low52w,
        candles: candles.length >= 5 ? candles : undefined,
        live: true,
      },
    ];
  } catch {
    return null;
  }
}

async function fetchYahooQuotes(
  fxUsdToCzk: number,
  fxEurToUsd: number
): Promise<Record<string, LiveQuote>> {
  const quotes: Record<string, LiveQuote> = {};
  const entries = Object.entries(YAHOO_SYMBOL_MAP);
  const results = await Promise.all(
    entries.map(([ourSym, yahooSym]) =>
      fetchSingleYahooChart(ourSym, yahooSym, fxUsdToCzk, fxEurToUsd)
    )
  );
  for (const item of results) {
    if (item) quotes[item[0]] = item[1];
  }
  return quotes;
}

export async function GET() {
  const fx = await fetchFxRates();
  const [cryptoQuotes, stockQuotes] = await Promise.all([
    fetchCryptoQuotes(),
    fetchYahooQuotes(fx.usdToCzk, fx.eurToUsd),
  ]);

  const quotes: Record<string, LiveQuote> = {
    ...stockQuotes,
    ...cryptoQuotes,
  };

  return NextResponse.json({
    usdToCzk: fx.usdToCzk,
    eurToUsd: fx.eurToUsd,
    fxLive: fx.live,
    liveCount: Object.keys(quotes).length,
    updatedAt: new Date().toISOString(),
    quotes,
  });
}
