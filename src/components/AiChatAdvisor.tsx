"use client";

import React, { useMemo, useRef, useState } from "react";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { useApex } from "@/context/ApexContext";
import { ASSET_CLASS_LABELS, RATING_META } from "@/data/mockData";
import { cn, Currency, formatCurrency, formatPercent } from "@/lib/utils";
import { Asset } from "@/types/investment";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  suggestedAssetIds?: string[];
}

const QUICK_PROMPTS = [
  "Co se právě teď nejvíc vyplatí koupit?",
  "Porovnej VWCE a VOO",
  "Jaké české dividendové akcie doporučuješ?",
  "Mám 100 000 Kč na 10 let, jak to rozdělit?",
  "Jak si teď stojí NVIDIA a Bitcoin?",
  "Které investice mají nejnižší riziko?",
];

function buildAdvisorReply(
  question: string,
  assets: Asset[],
  currency: Currency,
  fxRate: number
): { text: string; suggestedAssetIds: string[] } {
  const q = question.toLowerCase();
  const qNorm = q
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // 1) Detect specifically mentioned tickers or company names
  const mentioned = assets.filter((a) => {
    const sym = a.symbol.toLowerCase();
    const firstWord = a.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/[\s,(]+/)[0];
    const symRegex = new RegExp(`(^|[^a-z0-9.])${sym.replace(".", "\\.")}([^a-z0-9]|$)`, "i");
    return (
      symRegex.test(q) ||
      (firstWord.length >= 4 && qNorm.includes(firstWord))
    );
  });

  // Case A: User mentioned 2 or more specific assets -> side-by-side comparison
  if (mentioned.length >= 2) {
    const pick = mentioned.slice(0, 3);
    const best = [...pick].sort((a, b) => b.apexScore - a.apexScore)[0];
    const lines = [
      `Porovnal jsem pro tebe ${pick.map((a) => `${a.name} (${a.symbol})`).join(" vs. ")} podle aktuálních dat:`,
      "",
      ...pick.map((a) => {
        const upside = ((a.targetPrice - a.price) / a.price) * 100;
        return `• ${a.symbol} — Skóre ${a.apexScore}/100 (${RATING_META[a.rating].label}) | Cena: ${formatCurrency(a.price, currency, { fxRate })} | 12M potenciál: ${formatPercent(upside)} | Dividenda: ${a.yieldApy ? `${a.yieldApy}%` : "0%"} | Riziko: ${a.riskLevel}`;
      }),
      "",
      `Verdikt poradce: Nejlépe vychází ${best.name} (${best.symbol}) se skóre ${best.apexScore}/100. ${best.advisorSummary}`,
    ];
    return {
      text: lines.join("\n"),
      suggestedAssetIds: pick.map((a) => a.id),
    };
  }

  // Case B: User mentioned 1 specific asset -> deep dive
  if (mentioned.length === 1) {
    const a = mentioned[0];
    const upside = ((a.targetPrice - a.price) / a.price) * 100;
    const buyBelow = a.targetPrice * 0.85;
    const lines = [
      `Analýza pro ${a.name} (${a.symbol}) — ${ASSET_CLASS_LABELS[a.assetClass]}:`,
      `• Verdikt: ${RATING_META[a.rating].label} | Apex Skóre: ${a.apexScore}/100`,
      `• Aktuální cena: ${formatCurrency(a.price, currency, { fxRate })} (${formatPercent(a.change24h)} za 24h)`,
      `• 12M cíl poradce: ${formatCurrency(a.targetPrice, currency, { fxRate })} (${formatPercent(upside)} potenciál)`,
      `• Ideální nákupní zóna pod: ${formatCurrency(buyBelow, currency, { fxRate })}`,
      `• Riziko: ${a.riskLevel} | Horizont: ${a.horizon}${a.yieldApy ? ` | Dividenda/APY: ${a.yieldApy}%` : ""}`,
      "",
      `Shrnutí: ${a.advisorSummary}`,
      `Hlavní plus: ${a.bullReasons[0]}`,
      `Na co pozor: ${a.riskFactors[0]}`,
    ];
    return { text: lines.join("\n"), suggestedAssetIds: [a.id] };
  }

  // Case C: Czech / dividend stocks
  if (
    qNorm.includes("cesk") ||
    qNorm.includes("dividend") ||
    qNorm.includes("pasiv")
  ) {
    const divAssets = [...assets]
      .filter((a) => (a.yieldApy ?? 0) >= 3)
      .sort((a, b) => (b.yieldApy ?? 0) - (a.yieldApy ?? 0))
      .slice(0, 5);
    const lines = [
      "Tady jsou nejlepší dividendové a výnosové tituly z našeho katalogu 60 aktiv:",
      "",
      ...divAssets.map(
        (a) =>
          `• ${a.name} (${a.symbol}) — výnos ${a.yieldApy?.toFixed(2)} % p.a. | Skóre ${a.apexScore}/100 (${RATING_META[a.rating].label}) | Cena ${formatCurrency(a.price, currency, { fxRate })}`
      ),
      "",
      "Pro české korunové investory bez měnového rizika vynikají Komerční banka (KOMB), MONETA (MONET), ČEZ a Český státní dluhopis (CZGOV).",
    ];
    return {
      text: lines.join("\n"),
      suggestedAssetIds: divAssets.map((a) => a.id),
    };
  }

  // Case D: Budget / allocation / years planning
  if (
    qNorm.includes("rozdel") ||
    qNorm.includes("kc") ||
    qNorm.includes("tisic") ||
    qNorm.includes("let") ||
    qNorm.includes("strategi")
  ) {
    const core = ["vwce", "nvda", "eqix", "gold", "czgov"]
      .map((id) => assets.find((a) => a.id === id))
      .filter((x): x is Asset => Boolean(x));
    const lines = [
      "Pro dobře diverzifikovanou dlouhodobou strategii poradce doporučuje rozložit kapitál napříč více třídami aktiv:",
      "",
      "• 40 % Globální ETF (VWCE nebo EUNL) — bezpečný základ přes celý svět",
      "• 25 % Kvalitní růstové akcie (NVDA, MSFT, AVGO nebo TSM)",
      "• 15 % Nemovitostní REIT (EQIX, AMT nebo Realty Income O)",
      "• 10 % Ochranná kotva v komoditách (Zlato GOLD nebo Uran URA)",
      "• 10 % Bezpečný polštář (Český státní dluhopis CZGOV)",
      "",
      "Přesný výpočet růstu včetně inflace si můžeš nasimulovat v záložce „DCA & Kalkulačka složeného úročení“ hned vedle.",
    ];
    return {
      text: lines.join("\n"),
      suggestedAssetIds: core.map((a) => a.id),
    };
  }

  // Case E: Low risk / conservative
  if (
    qNorm.includes("bezpec") ||
    qNorm.includes("nizk") ||
    qNorm.includes("opatrn") ||
    qNorm.includes("konzerv")
  ) {
    const safe = [...assets]
      .filter((a) => a.riskLevel === "Nízké")
      .sort((a, b) => b.apexScore - a.apexScore)
      .slice(0, 5);
    const lines = [
      "Nejlepší možnosti s nízkým rizikem podle aktuálního Apex Skóre:",
      "",
      ...safe.map(
        (a) =>
          `• ${a.name} (${a.symbol}) — Skóre ${a.apexScore}/100 | ${RATING_META[a.rating].label} | Cena ${formatCurrency(a.price, currency, { fxRate })}`
      ),
      "",
      "Kombinace globálního ETF (VWCE), zlata (GOLD) a českého dluhopisu (CZGOV) spolehlivě drží nízkou volatilitu.",
    ];
    return { text: lines.join("\n"), suggestedAssetIds: safe.map((a) => a.id) };
  }

  // Case F: Crypto
  if (qNorm.includes("krypto") || qNorm.includes("crypto")) {
    const crypto = assets
      .filter((a) => a.assetClass === "crypto")
      .sort((a, b) => b.apexScore - a.apexScore);
    const lines = [
      "Aktuální hodnocení kryptoměn (doporučená max. váha v portfoliu: 5–15 %):",
      "",
      ...crypto.slice(0, 4).map(
        (a) =>
          `• ${a.name} (${a.symbol}) — ${RATING_META[a.rating].label} (${a.apexScore}/100) | Cena ${formatCurrency(a.price, currency, { fxRate })} (${formatPercent(a.change24h)})`
      ),
    ];
    return {
      text: lines.join("\n"),
      suggestedAssetIds: crypto.slice(0, 4).map((a) => a.id),
    };
  }

  // Default: Top picks right now (best score & upside)
  const top = [...assets]
    .sort((a, b) => b.apexScore - a.apexScore)
    .slice(0, 5);
  const lines = [
    "Podle aktuálních dat a Apex Skóre vycházejí právě teď nejlépe tyto příležitosti:",
    "",
    ...top.map((a, idx) => {
      const upside = ((a.targetPrice - a.price) / a.price) * 100;
      return `${idx + 1}. ${a.name} (${a.symbol}) — ${RATING_META[a.rating].label} (${a.apexScore}/100) | Cena ${formatCurrency(a.price, currency, { fxRate })} | 12M potenciál ${formatPercent(upside)}`;
    }),
    "",
    "Zeptej se mě na jakýkoliv konkrétní ticker (např. „NVDA vs AMD“ nebo „Jak vypadá ČEZ?“), nebo klikni na kartu níže pro detailní graf.",
  ];
  return { text: lines.join("\n"), suggestedAssetIds: top.map((a) => a.id) };
}

export function AiChatAdvisor() {
  const { assets, currency, usdToCzk, userProfile, openAssetDetail } = useApex();
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  const initialGreeting = useMemo(() => {
    const hello = userProfile.name.trim()
      ? `Ahoj ${userProfile.name.trim()}!`
      : "Ahoj!";
    return `${hello} Jsem tvůj Apex AI Poradce. Mám přehled o všech 60 reálných aktivech včetně aktuálních kurzů (1 USD = ${usdToCzk.toFixed(2)} Kč). Zeptej se mě, co koupit, porovnej dva tituly nebo si nech navrhnout rozložení portfolia.`;
  }, [userProfile.name, usdToCzk]);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: initialGreeting,
      suggestedAssetIds: ["nvda", "vwce", "eqix", "gold"],
    },
  ]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    const reply = buildAdvisorReply(trimmed, assets, currency, usdToCzk);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      text: reply.text,
      suggestedAssetIds: reply.suggestedAssetIds,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
    setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Zeptej se Apex AI Poradce
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Analytický chat nad všemi 60 reálnými instrumenty · pouze
                vzdělávací AI výstupy
              </p>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="max-h-[460px] space-y-4 overflow-y-auto p-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex items-start gap-3",
                msg.role === "user" && "flex-row-reverse"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                  msg.role === "assistant"
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                )}
              >
                {msg.role === "assistant" ? (
                  <Bot className="h-4 w-4" />
                ) : (
                  <User className="h-4 w-4" />
                )}
              </span>

              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed",
                  msg.role === "assistant"
                    ? "bg-slate-50 text-slate-800 dark:bg-slate-900/80 dark:text-slate-200"
                    : "bg-emerald-600 text-white"
                )}
              >
                <div className="whitespace-pre-line">{msg.text}</div>

                {msg.suggestedAssetIds && msg.suggestedAssetIds.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
                    {msg.suggestedAssetIds.map((id) => {
                      const a = assets.find((x) => x.id === id);
                      if (!a) return null;
                      return (
                        <button
                          key={id}
                          onClick={() => openAssetDetail(id)}
                          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:text-emerald-400 dark:hover:text-white"
                        >
                          Otevřít {a.symbol} →
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-5 pt-3 dark:border-slate-800">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp}
              onClick={() => sendMessage(qp)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-emerald-500/50 hover:text-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-emerald-400"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2 p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Zeptej se např. „Porovnej VWCE a VOO“ nebo „Jaké jsou nejlepší dividendové akcie?“..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            Odeslat
          </button>
        </form>
      </div>
    </div>
  );
}
