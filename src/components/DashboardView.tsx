"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BellRing,
  Bitcoin,
  BookmarkCheck,
  Building2,
  Calculator,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApex } from "@/context/ApexContext";
import {
  ASSET_CLASS_LABELS,
  getModelStrategyHistory,
  RATING_META,
} from "@/data/mockData";
import { Sparkline } from "@/components/Sparkline";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import { Timeframe } from "@/types/investment";

const TIMEFRAMES: Timeframe[] = ["1D", "1W", "1M", "1Y", "ALL"];

export function DashboardView() {
  const {
    assets,
    watchlistIds,
    alerts,
    currency,
    usdToCzk,
    lang,
    theme,
    userProfile,
    openAssetDetail,
    openDcaCalculator,
    openAiChat,
    setActiveTab,
    setSearchQuery,
  } = useApex();
  const isEn = lang === "en";

  const [timeframe, setTimeframe] = useState<Timeframe>("1Y");

  const topPicks = useMemo(() => {
    return [...assets]
      .sort((a, b) => b.apexScore - a.apexScore)
      .slice(0, 3);
  }, [assets]);

  const strongBuyCount = useMemo(
    () => assets.filter((a) => a.rating === "STRONG_BUY").length,
    [assets]
  );

  const buyCount = useMemo(
    () => assets.filter((a) => a.rating === "BUY").length,
    [assets]
  );

  const antigravityAssets = useMemo(
    () => assets.filter((a) => a.assetClass === "antigravity"),
    [assets]
  );

  const watchlistAssets = useMemo(
    () => assets.filter((a) => watchlistIds.includes(a.id)),
    [assets, watchlistIds]
  );

  const modelHistory = useMemo(
    () => getModelStrategyHistory(timeframe),
    [timeframe]
  );

  const quickActions = [
    {
      label: isEn ? "AI Advisor" : "AI Poradce",
      sub: isEn ? "What to buy" : "Co koupit teď",
      icon: Sparkles,
      onClick: () => setActiveTab("advisor"),
    },
    {
      label: isEn ? "Top Stocks" : "Top Akcie",
      sub: "NVDA, MSFT",
      icon: TrendingUp,
      onClick: () => openAssetDetail("nvda"),
    },
    {
      label: isEn ? "Crypto" : "Krypto analýza",
      sub: "BTC, ETH, SOL",
      icon: Bitcoin,
      onClick: () => openAssetDetail("btc"),
    },
    {
      label: "AI Chat",
      sub: isEn ? "Ask advisor" : "Zeptej se poradce",
      icon: MessageSquare,
      onClick: () => openAiChat(),
    },
    {
      label: isEn ? "DCA Calc" : "DCA Kalkulačka",
      sub: isEn ? "Compound growth" : "Složené úročení",
      icon: Calculator,
      onClick: () => openDcaCalculator(),
    },
    {
      label: isEn ? "My Strategy" : "Moje strategie",
      sub: isEn ? `${watchlistIds.length} watched` : `${watchlistIds.length} sledovaných`,
      icon: BookmarkCheck,
      onClick: () => setActiveTab("portfolio"),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Hero: Daily Advisor Verdict + Quick Advisory Actions */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-[#111827] xl:col-span-7">
          <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-500/15" />

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" />
                {isEn ? "Daily AI Advisor Overview" : "Denní přehled AI poradce"}
              </div>
              <h1 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {userProfile.name.trim()
                  ? isEn
                    ? `Welcome back, ${userProfile.name.trim()}`
                    : `Vítej zpět, ${userProfile.name.trim()}`
                  : isEn
                  ? "Top Opportunities Today"
                  : "Nejlepší příležitosti dnešního dne"}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {isEn ? "Market sentiment is " : "Tržní nálada je "}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {isEn ? "moderately bullish (74/100)" : "mírně býčí (74/100)"}
                </strong>
                .{" "}
                {isEn
                  ? "Tracking 60 real assets at live FX "
                  : "Sledujeme 60 reálných aktiv s aktuálním kurzem "}
                <strong className="tabular-nums">
                  1 USD = {usdToCzk.toFixed(2)} Kč
                </strong>
                .
                {!userProfile.name.trim() && (
                  <>
                    {" "}
                    <button
                      onClick={() => setActiveTab("settings")}
                      className="font-semibold text-emerald-600 underline hover:text-emerald-500 dark:text-emerald-400"
                    >
                      {isEn ? "Set your investor name" : "Vyplň si jméno investora"}
                    </button>
                  </>
                )}
              </p>
            </div>

            <button
              onClick={() => setActiveTab("advisor")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-500"
            >
              {isEn ? "Open AI Advisor" : "Otevřít AI poradce"}
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          {/* Signal Counters */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-3 dark:bg-emerald-500/10">
              <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                SILNÝ NÁKUP
              </div>
              <div className="mt-0.5 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {strongBuyCount} tipy
              </div>
            </div>
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/8 p-3 dark:bg-cyan-500/10">
              <div className="text-[11px] font-medium text-cyan-700 dark:text-cyan-400">
                KOUPIT
              </div>
              <div className="mt-0.5 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {buyCount} tipů
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Sledované tipy
              </div>
              <div className="mt-0.5 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {watchlistIds.length} aktiv
              </div>
            </div>
          </div>
        </div>

        {/* Quick Advisory Actions */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827] xl:col-span-5">
          <div className="mb-3.5 flex items-center justify-between">
            <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Rychlá navigace poradce
            </h2>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
              Analýzy v reálném čase
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {quickActions.map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.label}
                  onClick={act.onClick}
                  className="group flex flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-3.5 text-center transition hover:border-emerald-500/50 hover:bg-emerald-500/5 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10"
                >
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-700 shadow-xs transition group-hover:scale-105 group-hover:text-emerald-600 dark:bg-slate-800 dark:text-slate-200 dark:group-hover:text-emerald-400">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {act.label}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {act.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* TOP 3 "Co se teď nejvíc vyplatí koupit" */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
              {isEn
                ? "TOP 3: Best Opportunities Right Now"
                : "TOP 3: Co se právě teď nejvíc vyplatí koupit"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Nejlépe hodnocené příležitosti podle Apex AI Skóre
            </p>
          </div>
          <button
            onClick={() => setActiveTab("advisor")}
            className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Všechna doporučení →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {topPicks.map((asset, idx) => {
            const upside = ((asset.targetPrice - asset.price) / asset.price) * 100;
            const ratingMeta = RATING_META[asset.rating];
            return (
              <button
                key={asset.id}
                onClick={() => openAssetDetail(asset.id)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition hover:border-emerald-500/50 hover:shadow-md dark:border-slate-800/80 dark:bg-[#111827]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-white"
                        style={{ backgroundColor: asset.accentColor }}
                      >
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {asset.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {asset.symbol} · {ASSET_CLASS_LABELS[asset.assetClass]}
                        </div>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold",
                        ratingMeta.badgeClass
                      )}
                    >
                      {ratingMeta.label}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {asset.advisorSummary}
                  </p>
                </div>

                <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div>
                    <div className="text-[10px] text-slate-400">
                      Potenciál (12M)
                    </div>
                    <div className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {formatPercent(upside)} (cíl{" "}
                      {formatCurrency(asset.targetPrice, currency)})
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400">Skóre</div>
                    <div className="font-display text-base font-bold tabular-nums text-slate-900 dark:text-white">
                      {asset.apexScore}/100
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Antigravity Architecture — Fractional Real Estate Opportunities */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
              Nemovitostní fondy (REIT) · Pravidelné dividendy
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Reálné veřejně obchodované REIT fondy (datacentra, 5G věže,
              logistika, komerční nemovitosti)
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveTab("markets");
            }}
            className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Zobrazit analýzy →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {antigravityAssets.map((asset, idx) => (
            <button
              key={asset.id}
              onClick={() => openAssetDetail(asset.id)}
              className="group flex items-center gap-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 text-left transition hover:border-emerald-500/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-emerald-500/40"
            >
              <div
                className={cn(
                  "flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm transition group-hover:scale-105",
                  idx === 0
                    ? "from-sky-500 via-cyan-500 to-emerald-500"
                    : idx === 1
                    ? "from-indigo-500 via-blue-500 to-cyan-500"
                    : "from-emerald-500 via-teal-500 to-slate-700"
                )}
              >
                <Building2 className="h-7 w-7 stroke-[1.6]" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                  {asset.name}
                </div>
                <div className="mt-0.5 text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  Výnos {asset.yieldApy}% APY
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                  {asset.stability && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <ShieldCheck className="h-3 w-3 text-emerald-500" />
                      Stabilita {asset.stability}%
                    </span>
                  )}
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    · Skóre {asset.apexScore}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Model Strategy Performance + Watchlist */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Model Strategy Performance Graph */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827] xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
                Historická úspěšnost doporučení Apex AI
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Modelový index doporučených tipů (základ 100) vs. S&P 500
              </p>
            </div>

            <div className="flex items-center rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                    timeframe === tf
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-emerald-400"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  )}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={modelHistory}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="apexModelFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={theme === "dark" ? "#1E293B" : "#E2E8F0"}
                />
                <XAxis
                  dataKey="label"
                  tick={{
                    fontSize: 11,
                    fill: theme === "dark" ? "#94A3B8" : "#64748B",
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide domain={["dataMin - 4", "dataMax + 4"]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === "dark" ? "#0F172A" : "#FFFFFF",
                    borderColor: theme === "dark" ? "#1E293B" : "#E2E8F0",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number, name: string) => [
                    `${(value - 100 >= 0 ? "+" : "")}${(value - 100).toFixed(1)} %`,
                    name === "apexModel"
                      ? "Doporučení Apex AI"
                      : "Index S&P 500",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="sp500"
                  stroke="#64748B"
                  strokeWidth={1.6}
                  strokeDasharray="4 4"
                  fill="none"
                />
                <Area
                  type="monotone"
                  dataKey="apexModel"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#apexModelFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Watchlist with Ratings */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827] xl:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
                Tvoje sledovaná aktiva
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Aktuální kurzy a verdikt poradce
              </p>
            </div>
            <button
              onClick={() => setActiveTab("markets")}
              className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Všechny trhy
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {watchlistAssets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <BookmarkCheck className="h-8 w-8 text-slate-300 dark:text-slate-700" />
                <div className="mt-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Zatím nesleduješ žádná aktiva
                </div>
                <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                  Vyber si z 60 možností v AI Poradci nebo na Trzích a ulož si
                  vlastní strategii.
                </p>
                <button
                  onClick={() => setActiveTab("advisor")}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Vybrat tipy v AI Poradci
                </button>
              </div>
            ) : (
              watchlistAssets.slice(0, 6).map((asset) => {
                const up = asset.change24h >= 0;
                const ratingMeta = RATING_META[asset.rating];
                return (
                  <button
                    key={asset.id}
                    onClick={() => openAssetDetail(asset.id)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                        style={{ backgroundColor: asset.accentColor }}
                      >
                        {asset.symbol.slice(0, 4)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {asset.name}
                        </div>
                        <span
                          className={cn(
                            "mt-0.5 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold",
                            ratingMeta.badgeClass
                          )}
                        >
                          {ratingMeta.label}
                        </span>
                      </div>
                    </div>

                    <div className="hidden sm:block">
                      <Sparkline
                        data={asset.sparkline}
                        positive={up}
                        width={68}
                        height={22}
                      />
                    </div>

                    <div className="text-right tabular-nums">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(asset.price, currency)}
                      </div>
                      <div
                        className={cn(
                          "text-xs font-semibold",
                          up
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        )}
                      >
                        {formatPercent(asset.change24h)}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Market Signals / Alerts */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
            <BellRing className="h-3.5 w-3.5 text-emerald-500" />
            Aktuální signály a upozornění poradce
          </h2>
          <span className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Pravidelně aktualizováno
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {alerts.map((al) => (
            <button
              key={al.id}
              onClick={() => al.assetId && openAssetDetail(al.assetId)}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-left transition hover:border-emerald-500/40 dark:border-slate-800/80 dark:bg-slate-900/50"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {al.title}
                </span>
                <span className="shrink-0 text-[10px] text-slate-400">
                  {al.time}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {al.message}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
