"use client";

import React, { useMemo, useState } from "react";
import {
  Calculator,
  Info,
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
import { cn, formatCurrency, USD_TO_CZK } from "@/lib/utils";

type StrategyKey = "conservative" | "balanced" | "growth";

const STRATEGIES: Record<
  StrategyKey,
  {
    label: string;
    rate: number;
    desc: string;
    allocation: { name: string; pct: number; color: string }[];
  }
> = {
  conservative: {
    label: "Opatrná (7 % p.a.)",
    rate: 7,
    desc: "Dluhopisy CZGOV, globální ETF VWCE a zlato.",
    allocation: [
      { name: "CZGOV / Dluhopisy", pct: 40, color: "#8B5CF6" },
      { name: "Globální ETF (VWCE)", pct: 35, color: "#06B6D4" },
      { name: "Zlato (GOLD) & REIT", pct: 25, color: "#EAB308" },
    ],
  },
  balanced: {
    label: "Vyvážená (11 % p.a.)",
    rate: 11,
    desc: "Kombinace ETF (VWCE/VOO), nemovitostních REIT a AI akcií.",
    allocation: [
      { name: "ETF (VWCE / SXR8)", pct: 40, color: "#06B6D4" },
      { name: "Akcie (NVDA / MSFT / TSM)", pct: 25, color: "#3B82F6" },
      { name: "Nemovitosti REIT (EQIX / O)", pct: 20, color: "#10B981" },
      { name: "Zlato & Bitcoin", pct: 15, color: "#F59E0B" },
    ],
  },
  growth: {
    label: "Růstová (15 % p.a.)",
    rate: 15,
    desc: "Dynamická strategie s vyšším podílem AI akcií a krypta.",
    allocation: [
      { name: "AI Akcie (NVDA / AVGO / TSM)", pct: 40, color: "#3B82F6" },
      { name: "Nasdaq & AI ETF (QQQ / BOTZ)", pct: 25, color: "#06B6D4" },
      { name: "Kryptoměny (BTC / ETH)", pct: 20, color: "#F59E0B" },
      { name: "Data Center REIT (EQIX / DLR)", pct: 15, color: "#10B981" },
    ],
  },
};

const INFLATION_RATE = 0.025; // 2.5% annual inflation

export function DcaCalculator() {
  const { currency, lang, theme } = useApex();
  const isEn = lang === "en";

  // Store inputs in USD internally so switching CZK/USD stays seamless
  const [initialUsd, setInitialUsd] = useState<number>(2132); // ~50 000 Kč
  const [monthlyUsd, setMonthlyUsd] = useState<number>(213); // ~5 000 Kč
  const [years, setYears] = useState<number>(10);
  const [strategy, setStrategy] = useState<StrategyKey>("balanced");
  const [adjustInflation, setAdjustInflation] = useState<boolean>(true);

  const activeStrat = STRATEGIES[strategy];
  const annualRate = activeStrat.rate / 100;

  const projection = useMemo(() => {
    const monthlyRate = annualRate / 12;
    const rows: {
      year: string;
      contributed: number;
      nominal: number;
      real: number;
    }[] = [];

    let balance = initialUsd;
    let totalContributed = initialUsd;

    rows.push({
      year: "Teď",
      contributed: Math.round(totalContributed),
      nominal: Math.round(balance),
      real: Math.round(balance),
    });

    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) {
        balance = (balance + monthlyUsd) * (1 + monthlyRate);
        totalContributed += monthlyUsd;
      }
      const realVal = balance / Math.pow(1 + INFLATION_RATE, y);
      rows.push({
        year: `${y}. rok`,
        contributed: Math.round(totalContributed),
        nominal: Math.round(balance),
        real: Math.round(realVal),
      });
    }

    const last = rows[rows.length - 1];
    const compoundProfit = last.nominal - last.contributed;
    const profitPct =
      last.contributed > 0 ? (compoundProfit / last.contributed) * 100 : 0;

    return {
      rows,
      finalNominal: last.nominal,
      finalReal: last.real,
      totalContributed: last.contributed,
      compoundProfit,
      profitPct,
    };
  }, [initialUsd, monthlyUsd, years, annualRate]);

  // Display helpers for slider values in selected currency
  const displayInitial =
    currency === "CZK" ? Math.round(initialUsd * USD_TO_CZK) : Math.round(initialUsd);
  const displayMonthly =
    currency === "CZK" ? Math.round(monthlyUsd * USD_TO_CZK) : Math.round(monthlyUsd);

  const handleInitialSlider = (val: number) => {
    setInitialUsd(currency === "CZK" ? val / USD_TO_CZK : val);
  };

  const handleMonthlySlider = (val: number) => {
    setMonthlyUsd(currency === "CZK" ? val / USD_TO_CZK : val);
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-white to-cyan-500/10 p-5 dark:from-emerald-500/15 dark:via-[#111827] dark:to-cyan-500/10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
              <Calculator className="h-3.5 w-3.5" />
              DCA & Kalkulačka složeného úročení
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
              {isEn
                ? "How much can regular investing earn?"
                : "Kolik může vynést pravidelné investování?"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Čistě plánovací simulátor bez vkládání peněz. Posuň parametry a
              podívej se na sílu složeného úročení v čase.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white/85 px-4 py-2.5 text-right dark:border-slate-800 dark:bg-slate-900/70">
            <div className="text-[10px] text-slate-500 dark:text-slate-400">
              Odhad za {years} {years === 1 ? "rok" : years < 5 ? "roky" : "let"}
            </div>
            <div className="font-display text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatCurrency(
                adjustInflation ? projection.finalReal : projection.finalNominal,
                currency
              )}
            </div>
            <div className="text-[10px] text-slate-400">
              {adjustInflation ? "v dnešní kupní síle (po inflaci)" : "nominální hodnota"}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Controls Left, Chart & Breakdown Right */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Sliders & Strategy Controls */}
        <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827] xl:col-span-5">
          {/* Strategy Selector */}
          <div>
            <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-200">
              Zvol strategii poradce
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(["conservative", "balanced", "growth"] as StrategyKey[]).map(
                (key) => (
                  <button
                    key={key}
                    onClick={() => setStrategy(key)}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-left transition",
                      strategy === key
                        ? "border-emerald-500 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                        : "border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300"
                    )}
                  >
                    <div className="text-xs font-bold">
                      {key === "conservative"
                        ? "Opatrná"
                        : key === "balanced"
                        ? "Vyvážená"
                        : "Růstová"}
                    </div>
                    <div className="text-[11px] opacity-80">
                      ~{STRATEGIES[key].rate} % ročně
                    </div>
                  </button>
                )
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              {activeStrat.desc}
            </p>
          </div>

          {/* Initial Deposit Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Počáteční plánovaná částka
              </span>
              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(initialUsd, currency)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={currency === "CZK" ? 500000 : 25000}
              step={currency === "CZK" ? 5000 : 250}
              value={Math.min(
                currency === "CZK" ? 500000 : 25000,
                displayInitial
              )}
              onChange={(e) => handleInitialSlider(Number(e.target.value))}
              className="mt-2 h-2 w-full cursor-pointer accent-emerald-500"
            />
            <div className="mt-1 flex justify-between text-[10px] text-slate-400">
              <span>0</span>
              <span>{currency === "CZK" ? "250 000 Kč" : "$12 500"}</span>
              <span>{currency === "CZK" ? "500 000 Kč" : "$25 000"}</span>
            </div>
          </div>

          {/* Monthly DCA Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Měsíční pravidelná investice (DCA)
              </span>
              <span className="font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatCurrency(monthlyUsd, currency)} / měs.
              </span>
            </div>
            <input
              type="range"
              min={currency === "CZK" ? 500 : 25}
              max={currency === "CZK" ? 50000 : 2500}
              step={currency === "CZK" ? 500 : 25}
              value={Math.min(
                currency === "CZK" ? 50000 : 2500,
                displayMonthly
              )}
              onChange={(e) => handleMonthlySlider(Number(e.target.value))}
              className="mt-2 h-2 w-full cursor-pointer accent-emerald-500"
            />
            <div className="mt-1 flex justify-between text-[10px] text-slate-400">
              <span>{currency === "CZK" ? "500 Kč" : "$25"}</span>
              <span>{currency === "CZK" ? "25 000 Kč" : "$1 250"}</span>
              <span>{currency === "CZK" ? "50 000 Kč" : "$2 500"}</span>
            </div>
          </div>

          {/* Horizon Years Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Délka investování (horizont)
              </span>
              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                {years} {years === 1 ? "rok" : years < 5 ? "roky" : "let"}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="mt-2 h-2 w-full cursor-pointer accent-emerald-500"
            />
            <div className="mt-1 flex justify-between text-[10px] text-slate-400">
              <span>1 rok</span>
              <span>15 let</span>
              <span>30 let</span>
            </div>
          </div>

          {/* Inflation Toggle */}
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5 dark:bg-slate-900/70">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Započítat inflaci (2,5 % ročně)
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Ukáže reálnou kupní sílu peněz v dnešních cenách
              </div>
            </div>
            <button
              onClick={() => setAdjustInflation(!adjustInflation)}
              className={cn(
                "relative h-6 w-11 shrink-0 rounded-full transition-colors",
                adjustInflation
                  ? "bg-emerald-600"
                  : "bg-slate-300 dark:bg-slate-700"
              )}
            >
              <span
                className={cn(
                  "block h-4.5 w-4.5 translate-y-0.5 rounded-full bg-white shadow-xs transition-transform",
                  adjustInflation ? "translate-x-5.5" : "translate-x-1"
                )}
              />
            </button>
          </div>

          {/* Suggested Monthly Split */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              Jak by poradce rozdělil měsíční částku
            </div>
            <div className="space-y-1.5">
              {activeStrat.allocation.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name} ({item.pct} %)
                  </span>
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatCurrency((monthlyUsd * item.pct) / 100, currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: KPI Summary + Compound Growth Chart */}
        <div className="space-y-5 xl:col-span-7">
          {/* 3 Result KPIs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-[#111827]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Celkem vloženo z kapsy
              </div>
              <div className="mt-1 font-display text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(projection.totalContributed, currency)}
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-4 dark:bg-emerald-500/10">
              <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                Zisk ze složeného úročení
              </div>
              <div className="mt-1 font-display text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatCurrency(projection.compoundProfit, currency, {
                  showSign: true,
                })}
              </div>
              <div className="text-[11px] font-semibold tabular-nums text-emerald-600/80 dark:text-emerald-400/80">
                +{projection.profitPct.toFixed(0)} % nad vklady
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-[#111827]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {adjustInflation
                  ? "Reálná hodnota (po inflaci)"
                  : "Konečná nominální hodnota"}
              </div>
              <div className="mt-1 font-display text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(
                  adjustInflation ? projection.finalReal : projection.finalNominal,
                  currency
                )}
              </div>
            </div>
          </div>

          {/* Interactive Area Chart */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
                <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
                  Projekce růstu kapitálu v čase
                </h3>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {adjustInflation ? "Reálná hodnota" : "Celková hodnota"}
                </span>
                <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  Vlastní vklady
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={projection.rows}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="dcaTotalFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="dcaContribFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#64748B" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#64748B" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={theme === "dark" ? "#1E293B" : "#E2E8F0"}
                  />
                  <XAxis
                    dataKey="year"
                    tick={{
                      fontSize: 11,
                      fill: theme === "dark" ? "#94A3B8" : "#64748B",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#0F172A" : "#FFFFFF",
                      borderColor: theme === "dark" ? "#1E293B" : "#E2E8F0",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                    formatter={(value: number, name: string) => [
                      formatCurrency(value, currency),
                      name === "contributed"
                        ? "Vloženo celkem"
                        : name === "real"
                        ? "Reálná hodnota (po inflaci)"
                        : "Nominální hodnota",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey={adjustInflation ? "real" : "nominal"}
                    stroke="#10B981"
                    strokeWidth={2.5}
                    fill="url(#dcaTotalFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="contributed"
                    stroke="#64748B"
                    strokeWidth={1.8}
                    strokeDasharray="4 4"
                    fill="url(#dcaContribFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
              <span>
                Jde o ilustrativní matematický výpočet složeného úročení.
                Historické výnosy nejsou zárukou budoucích výsledků a aplikace
                nepřijímá žádné finanční vklady.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
