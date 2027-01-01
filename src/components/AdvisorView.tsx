"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  Calculator,
  CheckCircle2,
  Compass,
  MessageSquare,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { useApex } from "@/context/ApexContext";
import { ASSET_CLASS_LABELS, RATING_META } from "@/data/mockData";
import { DcaCalculator } from "@/components/DcaCalculator";
import { AiChatAdvisor } from "@/components/AiChatAdvisor";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import { AssetClass, RiskLevel } from "@/types/investment";

type RiskProfile = "conservative" | "balanced" | "growth";
type HorizonOption = "short" | "medium" | "long";

const PROFILE_CONFIG: Record<
  RiskProfile,
  {
    label: string;
    desc: string;
    allowedRisk: RiskLevel[];
    split: { label: string; pct: number; color: string }[];
    expectedReturn: string;
  }
> = {
  conservative: {
    label: "Konzervativní",
    desc: "Priorita: ochrana kapitálu, nízké výkyvy a jistý výnos.",
    allowedRisk: ["Nízké", "Střední"],
    split: [
      { label: "Dluhopisy (CZGOV / US10Y)", pct: 40, color: "#8B5CF6" },
      { label: "Globální ETF (VWCE / VOO)", pct: 30, color: "#06B6D4" },
      { label: "Komodity (Zlato) & REIT", pct: 20, color: "#EAB308" },
      { label: "Nemovitostní REIT (O / AMT)", pct: 10, color: "#10B981" },
    ],
    expectedReturn: "6–9 % ročně",
  },
  balanced: {
    label: "Vyvážený",
    desc: "Ideální poměr mezi stabilním růstem a ochranou proti poklesům.",
    allowedRisk: ["Nízké", "Střední", "Vyšší"],
    split: [
      { label: "Indexová ETF (VWCE / VOO)", pct: 35, color: "#06B6D4" },
      { label: "Nemovitosti REIT (EQIX / O)", pct: 25, color: "#10B981" },
      { label: "Kvalitní akcie (NVDA / MSFT)", pct: 25, color: "#3B82F6" },
      { label: "Zlato, Dluhopisy & Krypto", pct: 15, color: "#F59E0B" },
    ],
    expectedReturn: "11–16 % ročně",
  },
  growth: {
    label: "Růstový / Dynamický",
    desc: "Cíl: maximální dlouhodobé zhodnocení s vyšší volatilitou.",
    allowedRisk: ["Střední", "Vyšší", "Nízké"],
    split: [
      { label: "Růstové AI akcie (NVDA / AVGO)", pct: 40, color: "#3B82F6" },
      { label: "Kryptoměny (BTC / ETH)", pct: 25, color: "#F59E0B" },
      { label: "Data Center REIT (EQIX / DLR)", pct: 20, color: "#10B981" },
      { label: "Technologické ETF (QQQ)", pct: 15, color: "#06B6D4" },
    ],
    expectedReturn: "16–25 % ročně",
  },
};

export function AdvisorView() {
  const {
    assets,
    currency,
    lang,
    watchlistIds,
    toggleWatchlist,
    openAssetDetail,
    advisorSubTab,
    setAdvisorSubTab,
  } = useApex();
  const isEn = lang === "en";

  const [riskProfile, setRiskProfile] = useState<RiskProfile>("balanced");
  const [horizon, setHorizon] = useState<HorizonOption>("medium");
  const [focusClass, setFocusClass] = useState<"all" | AssetClass>("all");

  const profile = PROFILE_CONFIG[riskProfile];

  const recommendations = useMemo(() => {
    return assets
      .filter((a) => {
        if (focusClass !== "all" && a.assetClass !== focusClass) return false;
        if (riskProfile === "conservative" && a.riskLevel === "Vyšší") {
          return false;
        }
        return true;
      })
      .map((a) => {
        const upside = ((a.targetPrice - a.price) / a.price) * 100;
        let fitBonus = 0;
        if (riskProfile === "conservative" && a.riskLevel === "Nízké")
          fitBonus += 10;
        if (riskProfile === "growth" && a.riskLevel === "Vyšší") fitBonus += 6;
        if (horizon === "long" && (a.assetClass === "etf" || a.assetClass === "stocks"))
          fitBonus += 4;
        if (horizon === "short" && (a.assetClass === "bonds" || a.assetClass === "antigravity"))
          fitBonus += 6;
        return {
          ...a,
          upside,
          matchScore: Math.min(99, a.apexScore + fitBonus),
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [assets, focusClass, riskProfile, horizon]);

  const topPicks = recommendations.filter(
    (r) => r.rating === "STRONG_BUY" || r.rating === "BUY"
  );
  const avoidOrWait = recommendations.filter(
    (r) => r.rating === "HOLD" || r.rating === "WAIT"
  );

  return (
    <div className="space-y-6">
      {/* Top Sub-Navigation Switcher: AI Picks vs AI Chat vs DCA Calculator */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
        <button
          onClick={() => setAdvisorSubTab("picks")}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:flex-none",
            advisorSubTab === "picks"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          )}
        >
          <Sparkles className="h-4 w-4" />
          {isEn ? "What to Buy Now (Picks)" : "Co teď koupit (Tipy)"}
        </button>
        <button
          onClick={() => setAdvisorSubTab("chat")}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:flex-none",
            advisorSubTab === "chat"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          )}
        >
          <MessageSquare className="h-4 w-4" />
          {isEn ? "AI Chat Advisor" : "AI Chat Poradce"}
        </button>
        <button
          onClick={() => setAdvisorSubTab("dca")}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:flex-none",
            advisorSubTab === "dca"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          )}
        >
          <Calculator className="h-4 w-4" />
          {isEn ? "DCA & Calculator" : "DCA & Kalkulačka"}
        </button>
      </div>

      {advisorSubTab === "dca" ? (
        <DcaCalculator />
      ) : advisorSubTab === "chat" ? (
        <AiChatAdvisor />
      ) : (
        <>
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/12 via-white to-cyan-500/10 p-6 dark:from-emerald-500/15 dark:via-[#111827] dark:to-cyan-500/10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              Apex AI Investiční Poradce
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              {isEn
                ? "What is worth buying right now?"
                : "Co se právě teď nejvíc vyplatí koupit?"}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              Nastav si svůj profil a časový horizont. Poradce vyhodnotí aktuální
              tržní data, potenciál růstu i riziko a sestaví ti jasný žebříček
              příležitostí — zcela bez vkládání peněz.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3 text-right dark:border-slate-800 dark:bg-slate-900/70">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Očekávaný výnos strategie
            </div>
            <div className="mt-0.5 font-display text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {profile.expectedReturn}
            </div>
          </div>
        </div>

        {/* Interactive Profile Controls */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Risk Profile */}
          <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <Shield className="h-3.5 w-3.5 text-emerald-500" />
              1. Tvůj vztah k riziku
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(["conservative", "balanced", "growth"] as RiskProfile[]).map(
                (rp) => (
                  <button
                    key={rp}
                    onClick={() => setRiskProfile(rp)}
                    className={cn(
                      "rounded-lg px-2 py-2 text-[11px] font-semibold transition",
                      riskProfile === rp
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    )}
                  >
                    {rp === "conservative"
                      ? "Opatrný"
                      : rp === "balanced"
                      ? "Vyvážený"
                      : "Růstový"}
                  </button>
                )
              )}
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {profile.desc}
            </p>
          </div>

          {/* Investment Horizon */}
          <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <Compass className="h-3.5 w-3.5 text-emerald-500" />
              2. Na jak dlouho chceš investovat?
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "short" as const, label: "Do 1 roku" },
                { id: "medium" as const, label: "1–5 let" },
                { id: "long" as const, label: "5+ let" },
              ].map((h) => (
                <button
                  key={h.id}
                  onClick={() => setHorizon(h.id)}
                  className={cn(
                    "rounded-lg px-2 py-2 text-[11px] font-semibold transition",
                    horizon === h.id
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  )}
                >
                  {h.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              Delší horizont umožňuje lépe využít složené úročení u akcií a ETF.
            </p>
          </div>

          {/* Focus Sector */}
          <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <Target className="h-3.5 w-3.5 text-emerald-500" />
              3. Oblast zájmu
            </div>
            <select
              value={focusClass}
              onChange={(e) =>
                setFocusClass(e.target.value as "all" | AssetClass)
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="all">Všechny třídy aktiv (60 příležitostí)</option>
              <option value="stocks">Pouze akcie (28)</option>
              <option value="etf">Pouze ETF fondy (11)</option>
              <option value="antigravity">Nemovitostní fondy REIT (5)</option>
              <option value="crypto">Kryptoměny (7)</option>
              <option value="bonds">Dluhopisy (4)</option>
              <option value="commodities">Komodity – Zlato, Uran, Ropa (5)</option>
            </select>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              Můžeš si zobrazit buď celý trh, nebo konkrétní segment.
            </p>
          </div>
        </div>
      </div>

      {/* Recommended Ideal Strategy Split */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
            Doporučené procentuální rozložení ({profile.label} profil)
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Orientační model rozložení — žádné vklady
          </span>
        </div>

        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          {profile.split.map((s) => (
            <div
              key={s.label}
              style={{ width: `${s.pct}%`, backgroundColor: s.color }}
              className="h-full transition-all duration-500"
            />
          ))}
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {profile.split.map((s) => (
            <div
              key={s.label}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/50"
            >
              <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                {s.label}
              </span>
              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                {s.pct} %
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Buy Recommendations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Nejlepší příležitosti ke koupi právě teď ({topPicks.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Seřazeno podle Apex AI skóre a shody s tvým profilem
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {topPicks.map((item, idx) => {
            const ratingMeta = RATING_META[item.rating];
            const isWatched = watchlistIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-emerald-500/40 dark:border-slate-800/80 dark:bg-[#111827]"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                        style={{ backgroundColor: item.accentColor }}
                      >
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {item.name}
                          </h3>
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {item.symbol}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {ASSET_CLASS_LABELS[item.assetClass]} · Riziko:{" "}
                          <strong>{item.riskLevel}</strong> · Horizont:{" "}
                          {item.horizon}
                        </div>
                      </div>
                    </div>

                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide",
                        ratingMeta.badgeClass
                      )}
                    >
                      {ratingMeta.label}
                    </span>
                  </div>

                  {/* Key Price / Target / Score Strip */}
                  <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-900/70">
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Aktuální cena
                      </div>
                      <div className="mt-0.5 font-bold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(item.price, currency)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Cíl poradce (12M)
                      </div>
                      <div className="mt-0.5 font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(item.targetPrice, currency)}{" "}
                        <span className="text-[10px]">
                          ({formatPercent(item.upside)})
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Apex Skóre
                      </div>
                      <div className="mt-0.5 font-display text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {item.apexScore} / 100
                      </div>
                    </div>
                  </div>

                  {/* Advisor Verdict */}
                  <p className="mt-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {item.advisorSummary}
                  </p>

                  {/* Bull Reasons */}
                  <div className="mt-3 space-y-1.5">
                    {item.bullReasons.slice(0, 2).map((reason) => (
                      <div
                        key={reason}
                        className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <button
                    onClick={() => toggleWatchlist(item.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                      isWatched
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    )}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {isWatched ? "Sledováno" : "Sledovat tip"}
                  </button>

                  <button
                    onClick={() => openAssetDetail(item.id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                  >
                    Kompletní analýza
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Hold / Wait Section */}
      {avoidOrWait.length > 0 && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
          <div className="mb-3.5 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h2 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
              S čím teď raději počkat nebo jen držet
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {avoidOrWait.map((item) => {
              const ratingMeta = RATING_META[item.rating];
              return (
                <button
                  key={item.id}
                  onClick={() => openAssetDetail(item.id)}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-left transition hover:border-amber-500/40 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {item.name} ({item.symbol})
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold",
                        ratingMeta.badgeClass
                      )}
                    >
                      {ratingMeta.label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.advisorSummary}
                  </p>
                  <div className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="h-3 w-3" />
                    Zobrazit graf a detail →
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
        </>
      )}
    </div>
  );
}
