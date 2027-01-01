"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  INITIAL_ALERTS,
  INITIAL_ASSETS,
  INITIAL_WATCHLIST_IDS,
} from "@/data/mockData";
import { Currency, USD_TO_CZK } from "@/lib/utils";
import {
  AdvisorRating,
  Asset,
  CandlePoint,
  MarketAlert,
  NavTab,
} from "@/types/investment";

export type AdvisorSubTab = "picks" | "chat" | "dca";
export type Language = "cs" | "en";
export type AiProvider = "gemini" | "openai";

interface LiveQuotePayload {
  price: number;
  change24h?: number;
  high52w?: number;
  low52w?: number;
  candles?: CandlePoint[];
  live?: boolean;
}

function recalibrateAssetWithLiveData(
  asset: Asset,
  q: LiveQuotePayload
): Asset {
  const livePrice = q.price;
  const nextCandles =
    q.candles && q.candles.length >= 5 ? q.candles : asset.candles;
  const nextSparkline =
    nextCandles.length >= 5
      ? nextCandles.slice(-14).map((c) => c.close)
      : [...asset.sparkline.slice(0, -1), livePrice];

  // Update 52-week high/low using real exchange meta or real candles
  const candleMax = Math.max(...nextCandles.map((c) => c.high), livePrice);
  const candleMin = Math.min(...nextCandles.map((c) => c.low), livePrice);
  const high52w = q.high52w ?? Math.max(candleMax, livePrice * 1.05);
  const low52w = q.low52w ?? Math.min(candleMin, livePrice * 0.85);

  // Recalibrate 12M targetPrice realistically relative to livePrice & 52w range
  const ratioFromBaseline = livePrice / (asset.price || livePrice);
  let targetPrice = asset.targetPrice;
  if (Math.abs(ratioFromBaseline - 1) > 0.12) {
    // Grounded 12M target based on asset class & 52-week range
    const expectedUpside =
      asset.assetClass === "bonds"
        ? 0.05
        : asset.assetClass === "commodities"
        ? 0.14
        : asset.assetClass === "etf"
        ? 0.13
        : asset.riskLevel === "Vyšší"
        ? 0.22
        : 0.16;
    const midpointTarget = ((livePrice + high52w) / 2) * (1 + expectedUpside * 0.6);
    targetPrice = Number(
      Math.max(
        livePrice * (1 + expectedUpside * 0.5),
        Math.min(livePrice * 1.38, midpointTarget)
      ).toFixed(livePrice < 10 ? 3 : 2)
    );
  }

  // Recompute dynamic Apex Score from 52W position + baseline quality + yield
  const span = Math.max(0.01, high52w - low52w);
  const posIn52w = Math.max(0, Math.min(1, (livePrice - low52w) / span));
  const discountBonus = Math.round((0.55 - posIn52w) * 14);
  const nextScore = Math.max(
    45,
    Math.min(97, asset.apexScore + discountBonus)
  );

  let nextRating: AdvisorRating = asset.rating;
  if (nextScore >= 89) nextRating = "STRONG_BUY";
  else if (nextScore >= 79) nextRating = "BUY";
  else if (nextScore >= 70) nextRating = "HOLD";
  else nextRating = "WAIT";

  return {
    ...asset,
    price: livePrice,
    change24h:
      typeof q.change24h === "number" ? q.change24h : asset.change24h,
    high52w: Number(high52w.toFixed(livePrice < 10 ? 3 : 2)),
    low52w: Number(low52w.toFixed(livePrice < 10 ? 3 : 2)),
    targetPrice,
    apexScore: nextScore,
    rating: nextRating,
    candles: nextCandles,
    sparkline: nextSparkline,
  };
}

interface ApexContextValue {
  assets: Asset[];
  liveSymbols: string[];
  usdToCzk: number;
  eurToUsd: number;
  fxLive: boolean;
  lastUpdated: string | null;
  isRefreshing: boolean;
  refreshMarketData: () => Promise<void>;
  watchlistIds: string[];
  toggleWatchlist: (assetId: string) => void;
  alerts: MarketAlert[];
  currency: Currency;
  setCurrency: (c: Currency) => void;
  lang: Language;
  setLang: (l: Language) => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
  setTheme: (t: "dark" | "light") => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  advisorSubTab: AdvisorSubTab;
  setAdvisorSubTab: (sub: AdvisorSubTab) => void;
  openDcaCalculator: () => void;
  openAiChat: () => void;
  selectedAssetId: string | null;
  setSelectedAssetId: (id: string | null) => void;
  openAssetDetail: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  liveSimulation: boolean;
  setLiveSimulation: (v: boolean) => void;
  isLoading: boolean;
  userProfile: {
    name: string;
    tier: string;
  };
  updateUserProfile: (data: { name: string }) => void;
  aiProvider: AiProvider;
  aiApiKey: string;
  saveAiConfig: (provider: AiProvider, key: string) => void;
  clearAiKey: () => void;
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;
}

const ApexContext = createContext<ApexContextValue | null>(null);

export function ApexProvider({ children }: { children: React.ReactNode }) {
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [liveSymbols, setLiveSymbols] = useState<string[]>([]);
  const [usdToCzk, setUsdToCzk] = useState<number>(USD_TO_CZK);
  const [eurToUsd, setEurToUsd] = useState<number>(1.08);
  const [fxLive, setFxLive] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [watchlistIds, setWatchlistIds] = useState<string[]>(
    INITIAL_WATCHLIST_IDS
  );
  const [alerts, setAlerts] = useState<MarketAlert[]>(INITIAL_ALERTS);
  const [currency, setCurrency] = useState<Currency>("CZK");
  const [lang, setLangState] = useState<Language>("cs");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [advisorSubTab, setAdvisorSubTab] = useState<AdvisorSubTab>("picks");
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [liveSimulation, setLiveSimulation] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userProfile, setUserProfile] = useState({
    name: "",
    tier: "Investiční Poradce",
  });
  const [aiProvider, setAiProvider] = useState<AiProvider>("gemini");
  const [aiApiKey, setAiApiKey] = useState<string>("");

  useEffect(() => {
    try {
      const savedName = window.localStorage.getItem("apex_investor_name_v1");
      if (savedName !== null) {
        setUserProfile((prev) => ({ ...prev, name: savedName }));
      }
      const savedWatchlist = window.localStorage.getItem("apex_watchlist_v1");
      if (savedWatchlist) {
        const parsed = JSON.parse(savedWatchlist);
        if (Array.isArray(parsed)) {
          setWatchlistIds(parsed);
        }
      }
      const savedLang = window.localStorage.getItem("apex_lang_v1");
      if (savedLang === "en" || savedLang === "cs") {
        setLangState(savedLang);
      }
      const savedProvider = window.localStorage.getItem("apex_ai_provider_v1");
      if (savedProvider === "gemini" || savedProvider === "openai") {
        setAiProvider(savedProvider);
      }
      const savedAiKey = window.localStorage.getItem("apex_ai_key_v1");
      if (savedAiKey) {
        setAiApiKey(savedAiKey);
      }
    } catch {
      // ignore
    }
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem("apex_lang_v1", next);
    } catch {
      // ignore
    }
  }, []);

  const refreshMarketData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/market-data", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (typeof data.usdToCzk === "number" && data.usdToCzk > 0) {
        setUsdToCzk(data.usdToCzk);
        setFxLive(Boolean(data.fxLive));
      }
      if (typeof data.eurToUsd === "number" && data.eurToUsd > 0) {
        setEurToUsd(data.eurToUsd);
      }
      if (data.quotes && typeof data.quotes === "object") {
        const updatedSyms = Object.keys(data.quotes);
        setLiveSymbols(updatedSyms);
        setAssets(() =>
          INITIAL_ASSETS.map((baseAsset) => {
            const q = data.quotes[baseAsset.symbol];
            if (!q || typeof q.price !== "number") return baseAsset;
            return recalibrateAssetWithLiveData(baseAsset, q);
          })
        );
      }
      setLastUpdated(
        new Date().toLocaleTimeString("cs-CZ", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    } catch {
      // keep existing catalog prices if offline
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshMarketData();
      if (active) setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshMarketData]);

  useEffect(() => {
    if (!liveSimulation) return;
    const interval = setInterval(() => {
      refreshMarketData();
    }, 60_000);
    return () => clearInterval(interval);
  }, [liveSimulation, refreshMarketData]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const toggleWatchlist = useCallback((assetId: string) => {
    setWatchlistIds((prev) => {
      const next = prev.includes(assetId)
        ? prev.filter((id) => id !== assetId)
        : [...prev, assetId];
      try {
        window.localStorage.setItem("apex_watchlist_v1", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const openAssetDetail = useCallback((id: string) => {
    setSelectedAssetId(id);
    setActiveTab("markets");
  }, []);

  const openDcaCalculator = useCallback(() => {
    setAdvisorSubTab("dca");
    setActiveTab("advisor");
  }, []);

  const openAiChat = useCallback(() => {
    setAdvisorSubTab("chat");
    setActiveTab("advisor");
  }, []);

  const updateUserProfile = useCallback((data: { name: string }) => {
    const trimmed = data.name.trim();
    setUserProfile((prev) => ({ ...prev, name: trimmed }));
    try {
      window.localStorage.setItem("apex_investor_name_v1", trimmed);
    } catch {
      // ignore
    }
  }, []);

  const saveAiConfig = useCallback((provider: AiProvider, key: string) => {
    const trimmed = key.trim();
    setAiProvider(provider);
    setAiApiKey(trimmed);
    try {
      window.localStorage.setItem("apex_ai_provider_v1", provider);
      if (trimmed) {
        window.localStorage.setItem("apex_ai_key_v1", trimmed);
      } else {
        window.localStorage.removeItem("apex_ai_key_v1");
      }
    } catch {
      // ignore
    }
  }, []);

  const clearAiKey = useCallback(() => {
    setAiApiKey("");
    try {
      window.localStorage.removeItem("apex_ai_key_v1");
    } catch {
      // ignore
    }
  }, []);

  const markAlertRead = useCallback((id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, read: true } : a))
    );
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, []);

  return (
    <ApexContext.Provider
      value={{
        assets,
        liveSymbols,
        usdToCzk,
        eurToUsd,
        fxLive,
        lastUpdated,
        isRefreshing,
        refreshMarketData,
        watchlistIds,
        toggleWatchlist,
        alerts,
        currency,
        setCurrency,
        lang,
        setLang,
        theme,
        toggleTheme,
        setTheme,
        activeTab,
        setActiveTab,
        advisorSubTab,
        setAdvisorSubTab,
        openDcaCalculator,
        openAiChat,
        selectedAssetId,
        setSelectedAssetId,
        openAssetDetail,
        searchQuery,
        setSearchQuery,
        liveSimulation,
        setLiveSimulation,
        isLoading,
        userProfile,
        updateUserProfile,
        aiProvider,
        aiApiKey,
        saveAiConfig,
        clearAiKey,
        markAlertRead,
        markAllAlertsRead,
      }}
    >
      {children}
    </ApexContext.Provider>
  );
}

export function useApex() {
  const ctx = useContext(ApexContext);
  if (!ctx) throw new Error("useApex must be used inside ApexProvider");
  return ctx;
}
