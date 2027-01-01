"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CandlestickChart,
  CheckCircle2,
  Gauge,
  LineChart as LineChartIcon,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingDown,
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
import { ASSET_CLASS_LABELS, RATING_META } from "@/data/mockData";
import { Sparkline } from "@/components/Sparkline";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import { Asset, AssetClass, CandlePoint } from "@/types/investment";

const FILTER_TABS: { id: "all" | AssetClass; label: string }[] = [
  { id: "all", label: "Všechna aktiva (60)" },
  { id: "stocks", label: "Akcie (28)" },
  { id: "etf", label: "ETF (11)" },
  { id: "antigravity", label: "Antigravity & REIT (5)" },
  { id: "crypto", label: "Kryptoměny (7)" },
  { id: "bonds", label: "Dluhopisy (4)" },
  { id: "commodities", label: "Komodity (5)" },
];

function CustomCandlestickChart({
  candles,
  dark,
}: {
  candles: CandlePoint[];
  dark: boolean;
}) {
  const width = 680;
  const height = 250;
  const padX = 28;
  const padY = 18;

  const minLow = Math.min(...candles.map((c) => c.low));
  const maxHigh = Math.max(...candles.map((c) => c.high));
  const range = maxHigh - minLow || 1;

  const toY = (price: number) =>
    height - padY - ((price - minLow) / range) * (height - padY * 2);

  const step = (width - padX * 2) / candles.length;
  const bodyW = Math.max(5, step * 0.56);

  return (
    <div className="h-64 w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-full w-full"
        preserveAspectRatio="none"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padY + t * (height - padY * 2);
          return (
            <line
              key={t}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke={dark ? "#1E293B" : "#E2E8F0"}
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          );
        })}

        {candles.map((c, idx) => {
          const cx = padX + idx * step + step / 2;
          const up = c.close >= c.open;
          const color = up ? "#10B981" : "#F43F5E";
          const yHigh = toY(c.high);
          const yLow = toY(c.low);
          const yOpen = toY(c.open);
          const yClose = toY(c.close);
          const top = Math.min(yOpen, yClose);
          const bodyH = Math.max(2, Math.abs(yClose - yOpen));

          return (
            <g key={c.date}>
              <line
                x1={cx}
                x2={cx}
                y1={yHigh}
                y2={yLow}
                stroke={color}
                strokeWidth="1.5"
              />
              <rect
                x={cx - bodyW / 2}
                y={top}
                width={bodyW}
                height={bodyH}
                rx="1.5"
                fill={color}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function getValuationZone(asset: Asset) {
  const buyBelow = Number((asset.targetPrice * 0.85).toFixed(2));
  const fairValue = Number((asset.targetPrice * 0.94).toFixed(2));
  const overheatedAbove = Number((asset.targetPrice * 1.03).toFixed(2));

  // Position on 0..100 scale (0 = deep discount, 50 = fair value, 100 = overheated)
  let pos: number;
  if (asset.rating === "STRONG_BUY") {
    const ratio = (asset.price - asset.low52w) / Math.max(1, asset.targetPrice - asset.low52w);
    pos = Math.max(12, Math.min(34, Math.round(ratio * 42)));
  } else if (asset.rating === "BUY") {
    const ratio = (asset.price - asset.low52w) / Math.max(1, asset.targetPrice - asset.low52w);
    pos = Math.max(26, Math.min(54, Math.round(ratio * 60)));
  } else if (asset.rating === "HOLD") {
    pos = Math.max(52, Math.min(72, Math.round((asset.price / asset.targetPrice) * 68)));
  } else {
    pos = Math.max(76, Math.min(92, Math.round((asset.price / asset.targetPrice) * 88)));
  }

  if (pos < 38) {
    return {
      pos,
      label: "Ve slevě · Výhodný nákup",
      shortLabel: "Výhodná cena",
      badgeClass:
        "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400",
      desc: "Aktuální cena leží v atraktivním nákupním pásmu s výrazným prostorem pro růst k 12M cíli.",
      buyBelow,
      fairValue,
      overheatedAbove,
    };
  }
  if (pos < 70) {
    return {
      pos,
      label: "Férová cena",
      shortLabel: "Férová cena",
      badgeClass:
        "bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400",
      desc: "Cena zhruba odpovídá vnitřní hodnotě. Vhodné spíše pro postupné pravidelné dokupování (DCA).",
      buyBelow,
      fairValue,
      overheatedAbove,
    };
  }
  return {
    pos,
    label: "Přehřáté · Počkat na pokles",
    shortLabel: "Přehřáté",
    badgeClass:
      "bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400",
    desc: "Cena se po rychlém růstu obchoduje vysoko nad krátkodobým průměrem. Poradce doporučuje vyčkat na korekci.",
    buyBelow,
    fairValue,
    overheatedAbove,
  };
}

function AssetDetailPanel({ asset }: { asset: Asset }) {
  const {
    currency,
    theme,
    watchlistIds,
    toggleWatchlist,
    setSelectedAssetId,
  } = useApex();

  const [chartMode, setChartMode] = useState<"line" | "candle">("candle");

  const up = asset.change24h >= 0;
  const upside = ((asset.targetPrice - asset.price) / asset.price) * 100;
  const ratingMeta = RATING_META[asset.rating];
  const isWatched = watchlistIds.includes(asset.id);
  const valuation = getValuationZone(asset);

  return (
    <div className="space-y-5">
      <button
        onClick={() => setSelectedAssetId(null)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Zpět na přehled trhů a analýz
      </button>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Chart & Key Indicators */}
        <div className="space-y-5 xl:col-span-8">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-sm"
                  style={{ backgroundColor: asset.accentColor }}
                >
                  {asset.symbol.slice(0, 4)}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {asset.name}
                    </h1>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {asset.symbol}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {asset.location ?? ASSET_CLASS_LABELS[asset.assetClass]}
                  </p>
                </div>
              </div>

              <div className="text-right tabular-nums">
                <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(asset.price, currency)}
                </div>
                <div
                  className={cn(
                    "mt-0.5 inline-flex items-center gap-1 text-xs font-semibold",
                    up
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  )}
                >
                  {up ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  {formatPercent(asset.change24h)} (24h)
                </div>
              </div>
            </div>

            {/* Chart Type Switcher */}
            <div className="mt-5 mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Vývoj ceny (30 dní)
              </span>
              <div className="flex items-center rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
                <button
                  onClick={() => setChartMode("candle")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                    chartMode === "candle"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-emerald-400"
                      : "text-slate-500 dark:text-slate-400"
                  )}
                >
                  <CandlestickChart className="h-3.5 w-3.5" />
                  Svíčkový
                </button>
                <button
                  onClick={() => setChartMode("line")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                    chartMode === "line"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-emerald-400"
                      : "text-slate-500 dark:text-slate-400"
                  )}
                >
                  <LineChartIcon className="h-3.5 w-3.5" />
                  Čárový
                </button>
              </div>
            </div>

            {chartMode === "candle" ? (
              <CustomCandlestickChart
                candles={asset.candles}
                dark={theme === "dark"}
              />
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={asset.candles}>
                    <defs>
                      <linearGradient id="assetArea" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor={up ? "#10B981" : "#F43F5E"}
                          stopOpacity={0.25}
                        />
                        <stop
                          offset="95%"
                          stopColor={up ? "#10B981" : "#F43F5E"}
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={theme === "dark" ? "#1E293B" : "#E2E8F0"}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{
                        fontSize: 11,
                        fill: theme === "dark" ? "#94A3B8" : "#64748B",
                      }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis hide domain={["dataMin", "dataMax"]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme === "dark" ? "#0F172A" : "#FFFFFF",
                        borderColor: theme === "dark" ? "#1E293B" : "#E2E8F0",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                      formatter={(val: number) => [
                        formatCurrency(val, currency),
                        "Cena",
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="close"
                      stroke={up ? "#10B981" : "#F43F5E"}
                      strokeWidth={2.2}
                      fill="url(#assetArea)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {asset.description}
            </p>
          </div>

          {/* Key Indicators */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-[#111827]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Tržní kapitalizace
              </div>
              <div className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(asset.marketCap, currency, { compact: true })}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-[#111827]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Objem (24h)
              </div>
              <div className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(asset.volume24h, currency, { compact: true })}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-[#111827]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {asset.stability ? "Stabilita / APY" : "P/E poměr"}
              </div>
              <div className="mt-1 flex items-center gap-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                {asset.stability ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    {asset.stability}% / {asset.yieldApy}%
                  </>
                ) : asset.peRatio ? (
                  `${asset.peRatio.toFixed(1)}x`
                ) : (
                  "N/A"
                )}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-[#111827]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                52týdenní rozpětí
              </div>
              <div className="mt-1 text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(asset.low52w, currency, { compact: true })} –{" "}
                {formatCurrency(asset.high52w, currency, { compact: true })}
              </div>
            </div>
          </div>

          {/* Visual Valuation Zone: Výhodná cena vs. Přehřáté */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gauge className="h-4.5 w-4.5 text-emerald-500" />
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Cenová zóna: Výhodná cena vs. Přehřáté
                </h2>
              </div>
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold",
                  valuation.badgeClass
                )}
              >
                {valuation.label}
              </span>
            </div>

            {/* Gradient Bar with Live Marker */}
            <div className="mt-5">
              <div className="relative h-3.5 w-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500">
                <div
                  style={{ left: `${valuation.pos}%` }}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="h-6 w-2 rounded-full bg-white shadow-md ring-2 ring-slate-900 dark:ring-white" />
                </div>
              </div>
              <div className="mt-2 flex justify-between text-[11px] font-semibold">
                <span className="text-emerald-600 dark:text-emerald-400">
                  Ve slevě (Výhodný vstup)
                </span>
                <span className="text-amber-600 dark:text-amber-400">
                  Férová cena
                </span>
                <span className="text-rose-600 dark:text-rose-400">
                  Přehřáté (Počkat)
                </span>
              </div>
            </div>

            {/* Concrete Price Thresholds */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl bg-emerald-500/8 p-3 dark:bg-emerald-500/10">
                <div className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                  Ideální vstup pod
                </div>
                <div className="mt-0.5 font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatCurrency(valuation.buyBelow, currency)}
                </div>
              </div>
              <div className="rounded-xl bg-amber-500/8 p-3 dark:bg-amber-500/10">
                <div className="text-[10px] font-medium text-amber-700 dark:text-amber-400">
                  Férová hodnota
                </div>
                <div className="mt-0.5 font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatCurrency(valuation.fairValue, currency)}
                </div>
              </div>
              <div className="rounded-xl bg-rose-500/8 p-3 dark:bg-rose-500/10">
                <div className="text-[10px] font-medium text-rose-700 dark:text-rose-400">
                  Přehřáté nad
                </div>
                <div className="mt-0.5 font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatCurrency(valuation.overheatedAbove, currency)}
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {valuation.desc}
            </p>
          </div>
        </div>

        {/* Right: Advisor Verdict Panel (replaces Buy/Sell trading panel) */}
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827] xl:col-span-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-emerald-500" />
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Verdikt AI poradce
              </h2>
            </div>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[10px] font-bold",
                ratingMeta.badgeClass
              )}
            >
              {ratingMeta.label}
            </span>
          </div>

          {/* Apex Score Bar */}
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-900/70">
            <div className="flex items-end justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Apex AI Skóre
              </span>
              <span className="font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {asset.apexScore} / 100
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                style={{ width: `${asset.apexScore}%` }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500"
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {ratingMeta.shortDesc}
            </p>
          </div>

          {/* Target Price & Horizon */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Cílová cena (12M)
              </div>
              <div className="mt-0.5 font-bold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(asset.targetPrice, currency)}
              </div>
              <div className="text-[11px] font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatPercent(upside)} potenciál
              </div>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Riziko & Horizont
              </div>
              <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                {asset.riskLevel} riziko
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Horizont: {asset.horizon}
              </div>
            </div>
          </div>

          {/* Summary */}
          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {asset.advisorSummary}
          </p>

          {/* Bull Reasons */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
              Proč se teď vyplatí
            </div>
            {asset.bullReasons.map((r) => (
              <div
                key={r}
                className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>{r}</span>
              </div>
            ))}
          </div>

          {/* Risk Factors */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
              Na co si dát pozor
            </div>
            {asset.riskFactors.map((r) => (
              <div
                key={r}
                className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span>{r}</span>
              </div>
            ))}
          </div>

          {/* Watchlist Toggle */}
          <button
            onClick={() => toggleWatchlist(asset.id)}
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition",
              isWatched
                ? "border border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                : "bg-emerald-600 text-white hover:bg-emerald-500"
            )}
          >
            <Bookmark className="h-4 w-4" />
            {isWatched
              ? "Uloženo ve sledované strategii"
              : "Přidat do sledované strategie"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function MarketsView() {
  const {
    assets,
    currency,
    searchQuery,
    setSearchQuery,
    selectedAssetId,
    setSelectedAssetId,
  } = useApex();

  const [classFilter, setClassFilter] = useState<"all" | AssetClass>("all");

  const selectedAsset = useMemo(
    () => assets.find((a) => a.id === selectedAssetId) ?? null,
    [assets, selectedAssetId]
  );

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assets
      .filter((a) => {
        if (classFilter !== "all" && a.assetClass !== classFilter) return false;
        if (!q) return true;
        return (
          a.name.toLowerCase().includes(q) ||
          a.symbol.toLowerCase().includes(q) ||
          ASSET_CLASS_LABELS[a.assetClass].toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.apexScore - a.apexScore);
  }, [assets, classFilter, searchQuery]);

  if (selectedAsset) {
    return <AssetDetailPanel asset={selectedAsset} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Trhy a analytické hodnocení
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Všechna sledovaná aktiva seřazená podle Apex AI Skóre a aktuálního
            doporučení
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrovat ticker nebo název..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-[#111827] dark:text-white"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setClassFilter(tab.id)}
            className={cn(
              "rounded-xl px-3.5 py-2 text-xs font-semibold transition",
              classFilter === tab.id
                ? "bg-emerald-600 text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-slate-800"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Markets Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
                <th className="px-5 py-3.5">Instrument</th>
                <th className="px-4 py-3.5">Verdikt poradce</th>
                <th className="px-4 py-3.5 text-center">Apex Skóre</th>
                <th className="px-4 py-3.5 text-right">Aktuální cena</th>
                <th className="px-4 py-3.5 text-right">Změna 24h</th>
                <th className="hidden px-4 py-3.5 text-center sm:table-cell">
                  Trend (14d)
                </th>
                <th className="px-5 py-3.5 text-right">Analýza</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-slate-500"
                  >
                    Pro zadaný filtr nebyla nalezena žádná aktiva.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  const up = asset.change24h >= 0;
                  const ratingMeta = RATING_META[asset.rating];
                  return (
                    <tr
                      key={asset.id}
                      onClick={() => setSelectedAssetId(asset.id)}
                      className="cursor-pointer transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                            style={{ backgroundColor: asset.accentColor }}
                          >
                            {asset.symbol.slice(0, 4)}
                          </span>
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {asset.name}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {asset.symbol} ·{" "}
                              {ASSET_CLASS_LABELS[asset.assetClass]}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[10px] font-bold",
                            ratingMeta.badgeClass
                          )}
                        >
                          {ratingMeta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center font-display font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {asset.apexScore}/100
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(asset.price, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums">
                        <span
                          className={cn(
                            "inline-flex items-center gap-0.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            up
                              ? "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                              : "bg-rose-500/12 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400"
                          )}
                        >
                          {formatPercent(asset.change24h)}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3.5 sm:table-cell">
                        <div className="flex justify-center">
                          <Sparkline data={asset.sparkline} positive={up} />
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedAssetId(asset.id);
                          }}
                          className="rounded-lg bg-emerald-600/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:bg-emerald-500/15 dark:text-emerald-400 dark:hover:bg-emerald-600 dark:hover:text-white"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
