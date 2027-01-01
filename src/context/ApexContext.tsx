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
import { Asset, MarketAlert, NavTab } from "@/types/investment";

export type AdvisorSubTab = "picks" | "chat" | "dca";

interface ApexContextValue {
  assets: Asset[];
  liveSymbols: string[];
  usdToCzk: number;
  fxLive: boolean;
  lastUpdated: string | null;
  isRefreshing: boolean;
  refreshMarketData: () => Promise<void>;
  watchlistIds: string[];
  toggleWatchlist: (assetId: string) => void;
  alerts: MarketAlert[];
  currency: Currency;
  setCurrency: (c: Currency) => void;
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
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;
}

const ApexContext = createContext<ApexContextValue | null>(null);

export function ApexProvider({ children }: { children: React.ReactNode }) {
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [liveSymbols, setLiveSymbols] = useState<string[]>([]);
  const [usdToCzk, setUsdToCzk] = useState<number>(USD_TO_CZK);
  const [fxLive, setFxLive] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [watchlistIds, setWatchlistIds] = useState<string[]>(
    INITIAL_WATCHLIST_IDS
  );
  const [alerts, setAlerts] = useState<MarketAlert[]>(INITIAL_ALERTS);
  const [currency, setCurrency] = useState<Currency>("CZK");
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
      if (data.quotes && typeof data.quotes === "object") {
        const updatedSyms = Object.keys(data.quotes);
        setLiveSymbols(updatedSyms);
        setAssets((prev) =>
          prev.map((asset) => {
            const q = data.quotes[asset.symbol];
            if (!q || typeof q.price !== "number") return asset;
            const nextSparkline = [
              ...asset.sparkline.slice(0, -1),
              q.price,
            ];
            return {
              ...asset,
              price: q.price,
              change24h:
                typeof q.change24h === "number" ? q.change24h : asset.change24h,
              sparkline: nextSparkline,
            };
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

  // Real periodic refresh every 60s (NO Math.random fake ticks!)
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
        fxLive,
        lastUpdated,
        isRefreshing,
        refreshMarketData,
        watchlistIds,
        toggleWatchlist,
        alerts,
        currency,
        setCurrency,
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
