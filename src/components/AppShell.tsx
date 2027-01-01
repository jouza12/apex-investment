"use client";

import React, { useState } from "react";
import {
  Bell,
  BookmarkCheck,
  Check,
  LayoutDashboard,
  Moon,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Sun,
  TrendingUp,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useApex } from "@/context/ApexContext";
import { ApexLogo } from "@/components/ApexLogo";
import { cn } from "@/lib/utils";
import { NavTab } from "@/types/investment";

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  labelEn: string;
  mobileLabel: string;
  mobileLabelEn: string;
  icon: React.ElementType;
}[] = [
  {
    id: "dashboard",
    label: "Přehled & Tipy dne",
    labelEn: "Overview & Picks",
    mobileLabel: "Domů",
    mobileLabelEn: "Home",
    icon: LayoutDashboard,
  },
  {
    id: "advisor",
    label: "AI Poradce",
    labelEn: "AI Advisor",
    mobileLabel: "Poradce",
    mobileLabelEn: "Advisor",
    icon: Sparkles,
  },
  {
    id: "markets",
    label: "Trhy & Analýzy",
    labelEn: "Markets & Ratings",
    mobileLabel: "Trhy",
    mobileLabelEn: "Markets",
    icon: TrendingUp,
  },
  {
    id: "portfolio",
    label: "Sledovaná strategie",
    labelEn: "Watchlist Strategy",
    mobileLabel: "Strategie",
    mobileLabelEn: "Strategy",
    icon: BookmarkCheck,
  },
  {
    id: "settings",
    label: "Nastavení",
    labelEn: "Settings",
    mobileLabel: "Více",
    mobileLabelEn: "More",
    icon: Settings,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeTab,
    setActiveTab,
    setSelectedAssetId,
    openAssetDetail,
    theme,
    toggleTheme,
    currency,
    setCurrency,
    lang,
    setLang,
    searchQuery,
    setSearchQuery,
    alerts,
    markAlertRead,
    markAllAlertsRead,
    userProfile,
    liveSimulation,
    setLiveSimulation,
    liveSymbols,
    usdToCzk,
    lastUpdated,
    isRefreshing,
    refreshMarketData,
  } = useApex();

  const isEn = lang === "en";
  const [alertsOpen, setAlertsOpen] = useState(false);
  const unreadCount = alerts.filter((a) => !a.read).length;

  const handleNavClick = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab !== "markets") {
      setSelectedAssetId(null);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim().length > 0 && activeTab !== "markets") {
      setActiveTab("markets");
      setSelectedAssetId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-900 transition-colors duration-200 dark:bg-[#0B0F19] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#0E1422] lg:flex">
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5">
          <ApexLogo className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <div className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              APEX INVESTMENT
            </div>
            <div className="truncate text-[10px] font-medium tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
              {isEn ? "AI Investment Advisor" : "AI Investiční Poradce"}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                  isActive
                    ? "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
                )}
              >
                <Icon
                  className={cn(
                    "h-4.5 w-4.5",
                    isActive
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-slate-400 dark:text-slate-500"
                  )}
                />
                <span>{isEn ? item.labelEn : item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Live Feed Status Footer (no money/deposit box) */}
        <div className="border-t border-slate-200/80 p-4 dark:border-slate-800/80">
          <div className="mb-3 rounded-xl border border-emerald-500/20 bg-emerald-500/6 p-3 dark:bg-emerald-500/10">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              {isEn ? "No deposits required" : "Bez vkládání peněz"}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              {isEn
                ? "Purely advisory & analytical app. Helps you choose what is worth buying now."
                : "Čistě poradenská a analytická aplikace. Pomáhá vybrat, co se teď vyplatí koupit."}
            </p>
          </div>

          <div className="mb-2 flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] text-slate-600 dark:bg-slate-900/60 dark:text-slate-400">
            <div>
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                1 USD = {usdToCzk.toFixed(2)} Kč
              </div>
              <div className="text-[10px]">
                {liveSymbols.length > 0
                  ? `${isEn ? "Live data" : "Živá data"}: ${liveSymbols.length}/60${lastUpdated ? ` · ${lastUpdated}` : ""}`
                  : isEn
                  ? "Reference market data"
                  : "Referenční tržní data"}
              </div>
            </div>
            <button
              onClick={() => refreshMarketData()}
              title="Obnovit tržní kurzy"
              className="rounded-md p-1.5 text-emerald-600 transition hover:bg-emerald-500/10 dark:text-emerald-400"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
              />
            </button>
          </div>

          <button
            onClick={() => setLiveSimulation(!liveSimulation)}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60"
          >
            <span className="flex items-center gap-2">
              {liveSimulation ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-subtle" />
                  <Wifi className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Auto-obnovení (60s)</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  <WifiOff className="h-3.5 w-3.5 text-slate-400" />
                  <span>Auto-obnovení vyp.</span>
                </>
              )}
            </span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {liveSimulation ? "ON" : "OFF"}
            </span>
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B0F19]/85">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
            {/* Mobile brand */}
            <div className="flex items-center gap-2.5 lg:hidden">
              <ApexLogo className="h-8 w-8" />
              <div>
                <div className="font-display text-xs font-bold tracking-tight text-slate-900 dark:text-white">
                  APEX INVESTMENT
                </div>
                <div className="text-[9px] font-medium tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                  AI Investiční Poradce
                </div>
              </div>
            </div>

            {/* Search bar */}
            <div className="relative hidden max-w-md flex-1 sm:block">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={
                  isEn
                    ? "Search asset for analysis (NVDA, BTC, VWCE, EQIX)..."
                    : "Hledat aktivum pro analýzu (NVDA, BTC, VWCE, EQIX)..."
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-emerald-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-emerald-500/70 dark:focus:bg-slate-900"
              />
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Language toggle (CZ / EN) */}
              <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900">
                {(["cs", "en"] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={cn(
                      "rounded-lg px-2 py-1 uppercase transition",
                      lang === l
                        ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-emerald-400"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    )}
                  >
                    {l === "cs" ? "CZ" : "EN"}
                  </button>
                ))}
              </div>

              {/* Currency toggle */}
              <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900">
                {(["CZK", "USD"] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 transition",
                      currency === c
                        ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                aria-label="Přepnout motiv"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-600" />
                )}
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setAlertsOpen((o) => !o)}
                  aria-label="Signály poradce"
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {alertsOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setAlertsOpen(false)}
                    />
                    <div className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-[#111827]">
                      <div className="mb-2 flex items-center justify-between px-1">
                        <span className="text-xs font-semibold text-slate-900 dark:text-white">
                          Signály AI poradce
                        </span>
                        <button
                          onClick={markAllAlertsRead}
                          className="flex items-center gap-1 text-[11px] font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                        >
                          <Check className="h-3 w-3" />
                          Označit vše
                        </button>
                      </div>
                      <div className="max-h-72 space-y-1.5 overflow-y-auto">
                        {alerts.map((alert) => (
                          <button
                            key={alert.id}
                            onClick={() => {
                              markAlertRead(alert.id);
                              if (alert.assetId) {
                                openAssetDetail(alert.assetId);
                                setAlertsOpen(false);
                              }
                            }}
                            className={cn(
                              "w-full rounded-xl p-2.5 text-left transition",
                              alert.read
                                ? "bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50"
                                : "bg-emerald-500/8 hover:bg-emerald-500/12 dark:bg-emerald-500/10"
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {alert.title}
                              </span>
                              <span className="shrink-0 text-[10px] text-slate-400">
                                {alert.time}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {alert.message}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Profile Pill */}
              <button
                onClick={() => handleNavClick("settings")}
                className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pr-3 pl-1.5 text-xs font-semibold text-slate-800 transition hover:border-emerald-500/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:flex"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 text-[10px] font-bold text-white">
                  {userProfile.name.trim()
                    ? userProfile.name
                        .trim()
                        .split(/\s+/)
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)
                    : "AI"}
                </span>
                <span>{userProfile.name.trim() || userProfile.tier}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#0E1422]/95 lg:hidden">
        <div className="grid grid-cols-5 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition",
                  isActive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-slate-500 dark:text-slate-400"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{isEn ? item.mobileLabelEn : item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
