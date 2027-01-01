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
import { Currency } from "@/lib/utils";
import { Asset, MarketAlert, NavTab } from "@/types/investment";

interface ApexContextValue {
  assets: Asset[];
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
  advisorSubTab: "picks" | "dca";
  setAdvisorSubTab: (sub: "picks" | "dca") => void;
  openDcaCalculator: () => void;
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
  const [watchlistIds, setWatchlistIds] = useState<string[]>(
    INITIAL_WATCHLIST_IDS
  );
  const [alerts, setAlerts] = useState<MarketAlert[]>(INITIAL_ALERTS);
  const [currency, setCurrency] = useState<Currency>("CZK");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [advisorSubTab, setAdvisorSubTab] = useState<"picks" | "dca">("picks");
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [liveSimulation, setLiveSimulation] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userProfile, setUserProfile] = useState({
    name: "",
    tier: "AI Poradce PRO",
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

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 350);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    if (!liveSimulation) return;
    const interval = setInterval(() => {
      setAssets((prev) =>
        prev.map((asset) => {
          const vol =
            asset.assetClass === "crypto"
              ? 0.004
              : asset.assetClass === "bonds"
              ? 0.0005
              : 0.0018;
          const pctDelta = (Math.random() - 0.492) * vol;
          const nextPrice = Math.max(
            0.01,
            Number((asset.price * (1 + pctDelta)).toFixed(2))
          );
          const nextChange = Number(
            (asset.change24h + pctDelta * 100).toFixed(2)
          );
          const nextSparkline = [...asset.sparkline.slice(1), nextPrice];
          return {
            ...asset,
            price: nextPrice,
            change24h: nextChange,
            sparkline: nextSparkline,
          };
        })
      );
    }, 3500);
    return () => clearInterval(interval);
  }, [liveSimulation]);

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
