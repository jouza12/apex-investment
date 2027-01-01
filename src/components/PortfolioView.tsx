"use client";

import React, { useMemo } from "react";
import {
  Activity,
  BookmarkMinus,
  PieChart as PieChartIcon,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useApex } from "@/context/ApexContext";
import {
  ASSET_CLASS_COLORS,
  ASSET_CLASS_LABELS,
  RATING_META,
} from "@/data/mockData";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import { AssetClass } from "@/types/investment";

export function PortfolioView() {
  const {
    assets,
    watchlistIds,
    toggleWatchlist,
    currency,
    lang,
    theme,
    openAssetDetail,
    setActiveTab,
  } = useApex();
  const isEn = lang === "en";

  const watchedAssets = useMemo(
    () =>
      assets
        .filter((a) => watchlistIds.includes(a.id))
        .sort((a, b) => b.apexScore - a.apexScore),
    [assets, watchlistIds]
  );

  const diversificationData = useMemo(() => {
    const counts: Record<AssetClass, number> = {
      antigravity: 0,
      stocks: 0,
      crypto: 0,
      etf: 0,
      bonds: 0,
      commodities: 0,
    };
    for (const a of watchedAssets) {
      counts[a.assetClass] += 1;
    }
    const total = watchedAssets.length || 1;
    return (Object.keys(counts) as AssetClass[])
      .map((k) => ({
        key: k,
        name: ASSET_CLASS_LABELS[k],
        count: counts[k],
        pct: (counts[k] / total) * 100,
        color: ASSET_CLASS_COLORS[k],
      }))
      .filter((d) => d.count > 0);
  }, [watchedAssets]);

  const metrics = useMemo(() => {
    if (watchedAssets.length === 0) {
      return {
        avgScore: 0,
        avgUpside: 0,
        riskScore: 0,
        riskLabel: "Žádná data",
      };
    }
    const avgScore = Math.round(
      watchedAssets.reduce((s, a) => s + a.apexScore, 0) / watchedAssets.length
    );
    const avgUpside =
      watchedAssets.reduce(
        (s, a) => s + ((a.targetPrice - a.price) / a.price) * 100,
        0
      ) / watchedAssets.length;

    const riskWeights = watchedAssets.map((a) =>
      a.riskLevel === "Vyšší" ? 80 : a.riskLevel === "Střední" ? 50 : 22
    );
    const riskScore = Math.round(
      riskWeights.reduce((s, v) => s + v, 0) / riskWeights.length
    );
    const riskLabel =
      riskScore < 35
        ? "Konzervativní"
        : riskScore < 65
        ? "Vyvážená strategie"
        : "Dynamická strategie";

    return { avgScore, avgUpside, riskScore, riskLabel };
  }, [watchedAssets]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {isEn
              ? "Watchlist Strategy & Diversification"
              : "Sledovaná strategie a diverzifikace"}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Přehled tipů, které sis uložil ke sledování — analýza vyváženosti a
            rizika bez zadávání reálných peněz
          </p>
        </div>
        <button
          onClick={() => setActiveTab("advisor")}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
        >
          <Sparkles className="h-4 w-4" />
          Přidat další tipy od poradce
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-[#111827]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Průměrné Apex AI Skóre
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {metrics.avgScore} / 100
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-[#111827]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Průměrný 12M růstový potenciál
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatPercent(metrics.avgUpside)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-[#111827]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Počet sledovaných tříd aktiv
          </div>
          <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {diversificationData.length} / 6
          </div>
        </div>
      </div>

      {/* Diversification & Risk Analysis */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-[#111827] lg:col-span-6">
          <div className="mb-3 flex items-center gap-2">
            <PieChartIcon className="h-4 w-4 text-emerald-500" />
            <h2 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
              Rozložení sledovaných aktiv
            </h2>
          </div>

          {diversificationData.length === 0 ? (
            <div className="flex h-52 flex-col items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400">
              <PieChartIcon className="mb-2 h-8 w-8 text-slate-300 dark:text-slate-700" />
              Zatím nemáš uložená žádná aktiva.
              <br />
              Přidej si první tipy a graf se automaticky vykreslí.
            </div>
          ) : (
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={diversificationData}
                      dataKey="count"
                      nameKey="name"
                      innerRadius={56}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {diversificationData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor:
                          theme === "dark" ? "#0F172A" : "#FFFFFF",
                        borderColor: theme === "dark" ? "#1E293B" : "#E2E8F0",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                      formatter={(val: number) => [`${val} aktiva`, "Počet"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2.5">
                {diversificationData.map((d) => (
                  <div
                    key={d.key}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: d.color }}
                      />
                      {d.name}
                    </span>
                    <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                      {d.pct.toFixed(0)} % ({d.count})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Risk Analysis */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-[#111827] lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-emerald-500" />
              <h2 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
                Rizikový profil výběru
              </h2>
            </div>
            <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {metrics.riskLabel}
            </span>
          </div>

          <div className="mt-4">
            <div className="flex items-end justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Index rizika výběru (0–100)
              </span>
              <span className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {metrics.riskScore} / 100
              </span>
            </div>
            <div className="relative mt-2 h-3 w-full overflow-hidden rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500">
              <div
                style={{
                  left: `${Math.min(96, Math.max(4, metrics.riskScore))}%`,
                }}
                className="absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-md ring-2 ring-slate-900"
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-slate-400">
              <span>Nízké riziko</span>
              <span>Vyvážené</span>
              <span>Vysoké riziko</span>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-emerald-500/8 p-3.5 text-xs leading-relaxed text-slate-600 dark:bg-emerald-500/10 dark:text-slate-300">
            <Activity className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            <span>
              {diversificationData.length >= 4
                ? "Tvůj výběr je výborně rozložený napříč více třídami aktiv. Kombinace růstových akcií, ETF a dluhopisů tlumí výkyvy trhu."
                : "Poradce doporučuje sledovat alespoň 4 různé třídy aktiv (např. přidat ETF VOO nebo dluhopis CZGOV) pro lepší diverzifikaci."}
            </span>
          </div>
        </div>
      </div>

      {/* Watched Assets Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
            Uložená sledovaná aktiva ({watchedAssets.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
                <th className="px-5 py-3">Aktivum</th>
                <th className="px-4 py-3">Verdikt</th>
                <th className="px-4 py-3 text-center">Skóre</th>
                <th className="px-4 py-3 text-right">Aktuální cena</th>
                <th className="px-4 py-3 text-right">Cílová cena (12M)</th>
                <th className="px-4 py-3 text-right">Potenciál</th>
                <th className="px-5 py-3 text-right">Odebrat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {watchedAssets.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-slate-500"
                  >
                    Zatím nesleduješ žádná aktiva. Přidej si je v sekci AI
                    Poradce nebo Trhy.
                  </td>
                </tr>
              ) : (
                watchedAssets.map((asset) => {
                  const upside =
                    ((asset.targetPrice - asset.price) / asset.price) * 100;
                  const ratingMeta = RATING_META[asset.rating];
                  return (
                    <tr
                      key={asset.id}
                      onClick={() => openAssetDetail(asset.id)}
                      className="cursor-pointer transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                            style={{ backgroundColor: asset.accentColor }}
                          >
                            {asset.symbol.slice(0, 4)}
                          </span>
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {asset.name}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {asset.symbol} ·{" "}
                              {ASSET_CLASS_LABELS[asset.assetClass]}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                            ratingMeta.badgeClass
                          )}
                        >
                          {ratingMeta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center font-display font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {asset.apexScore}/100
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(asset.price, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums text-slate-500 dark:text-slate-400">
                        {formatCurrency(asset.targetPrice, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {formatPercent(upside)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchlist(asset.id);
                          }}
                          title="Odebrat ze sledovaných"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                        >
                          <BookmarkMinus className="h-4 w-4" />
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
