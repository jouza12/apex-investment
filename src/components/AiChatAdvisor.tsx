"use client";

import React, { useMemo, useRef, useState } from "react";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { Language, useApex } from "@/context/ApexContext";
import { ASSET_CLASS_LABELS, RATING_META } from "@/data/mockData";
import { cn, Currency, formatCurrency, formatPercent } from "@/lib/utils";
import { Asset } from "@/types/investment";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  suggestedAssetIds?: string[];
}

const QUICK_PROMPTS_CS = [
  "Co se právě teď nejvíc vyplatí koupit?",
  "Porovnej VWCE a VOO",
  "Jaký vliv má oslabení koruny na mé dividendy z USA?",
  "Jaké české dividendové akcie doporučuješ?",
  "Mám 100 000 Kč na 10 let, jak to rozdělit?",
  "Které investice mají nejnižší riziko?",
];

const QUICK_PROMPTS_EN = [
  "What is worth buying right now?",
  "Compare VWCE and VOO",
  "How does currency FX affect my US dividends?",
  "Which investments have the lowest risk?",
  "I have $5,000 for 10 years, how to split it?",
  "How are NVIDIA and Bitcoin doing?",
];

function buildLocalAdvisorReply(
  question: string,
  assets: Asset[],
  currency: Currency,
  fxRate: number,
  lang: Language
): { text: string; suggestedAssetIds: string[] } {
  const isEn = lang === "en";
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
    const symRegex = new RegExp(
      `(^|[^a-z0-9.])${sym.replace(".", "\\.")}([^a-z0-9]|$)`,
      "i"
    );
    return symRegex.test(q) || (firstWord.length >= 4 && qNorm.includes(firstWord));
  });

  if (mentioned.length >= 2) {
    const pick = mentioned.slice(0, 3);
    const best = [...pick].sort((a, b) => b.apexScore - a.apexScore)[0];
    const lines = [
      isEn
        ? `Comparison of ${pick.map((a) => `${a.name} (${a.symbol})`).join(" vs. ")} using live market prices:`
        : `Porovnání ${pick.map((a) => `${a.name} (${a.symbol})`).join(" vs. ")} podle živých cen:`,
      "",
      ...pick.map((a) => {
        const upside = ((a.targetPrice - a.price) / a.price) * 100;
        return `• ${a.symbol} — Score ${a.apexScore}/100 | ${formatCurrency(a.price, currency, { fxRate })} | 12M: ${formatPercent(upside)} | Div: ${a.yieldApy ? `${a.yieldApy}%` : "0%"} | ${a.riskLevel}`;
      }),
      "",
      isEn
        ? `Advisor verdict: ${best.name} (${best.symbol}) leads with score ${best.apexScore}/100.`
        : `Verdikt poradce: Nejlépe vychází ${best.name} (${best.symbol}) se skóre ${best.apexScore}/100. ${best.advisorSummary}`,
    ];
    return { text: lines.join("\n"), suggestedAssetIds: pick.map((a) => a.id) };
  }

  if (mentioned.length === 1) {
    const a = mentioned[0];
    const upside = ((a.targetPrice - a.price) / a.price) * 100;
    const buyBelow = a.targetPrice * 0.85;
    const lines = isEn
      ? [
          `Analysis for ${a.name} (${a.symbol}):`,
          `• Verdict: ${a.rating} | Apex Score: ${a.apexScore}/100`,
          `• Live price: ${formatCurrency(a.price, currency, { fxRate })} (${formatPercent(a.change24h)} 24h)`,
          `• 12M target: ${formatCurrency(a.targetPrice, currency, { fxRate })} (${formatPercent(upside)})`,
          `• Ideal buy zone below: ${formatCurrency(buyBelow, currency, { fxRate })}`,
          `• Horizon: ${a.horizon}${a.yieldApy ? ` | Yield: ${a.yieldApy}%` : ""}`,
        ]
      : [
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

  // Complex FX / Currency / Koruna / Dollar impact question
  if (
    qNorm.includes("korun") ||
    qNorm.includes("menov") ||
    qNorm.includes("kurz") ||
    qNorm.includes("oslab") ||
    qNorm.includes("posil") ||
    qNorm.includes("fx") ||
    qNorm.includes("currency") ||
    qNorm.includes("dollar")
  ) {
    return {
      text: isEn
        ? [
            `FX & Currency Impact (live rate: 1 USD = ${fxRate.toFixed(2)} CZK):`,
            "• If your home currency weakens against USD, your US stocks, ETFs, and USD dividends are worth MORE when converted back to your home currency.",
            "• Conversely, if your home currency strengthens significantly, USD returns shrink in local terms.",
            "• Practical rule: Keep long-term growth assets in USD/global ETFs (VWCE, VOO), and balance FX risk with local assets (CZGOV, CEZ, KOMB, MONET) if you spend in CZK.",
          ].join("\n")
        : [
            `Vliv měnového kurzu (aktuálně 1 USD = ${fxRate.toFixed(2)} Kč):`,
            "• Pokud česká koruna oslabí (např. z 23 Kč na 25 Kč za dolar), tvé americké akcie i USD dividendy mají po přepočtu do korun VYŠŠÍ hodnotu (+8,7 % jen díky kurzu).",
            "• Naopak při výrazném posílení koruny se korunový výnos amerických dividend snižuje.",
            "• Praktické doporučení: U dlouhodobých investic (10+ let) se měnové výkyvy vyhlazují. Pro snížení měnového rizika je ideální kombinovat globální ETF (VWCE, EUNL) s korunovými tituly (ČEZ, KOMB, MONET, CZGOV).",
          ].join("\n"),
      suggestedAssetIds: ["vwce", "cez", "komb", "czgov"],
    };
  }

  // Tax / Dani / Time test
  if (qNorm.includes("dan") || qNorm.includes("casov") || qNorm.includes("tax")) {
    return {
      text: isEn
        ? [
            "Tax efficiency tips:",
            "• Accumulating UCITS ETFs (like VWCE, EUNL, SXR8) automatically reinvest dividends inside the fund without triggering quarterly dividend tax events.",
            "• Always check local holding-period exemptions and consult a certified tax advisor for your specific jurisdiction.",
          ].join("\n")
        : [
            "Daňová efektivita pro české investory (obecný přehled):",
            "• Akumulační UCITS ETF (VWCE, EUNL, SXR8) automaticky reinvestují dividendy uvnitř fondu, takže ti nechodí na účet a nemusíš je každý rok danit.",
            "• V ČR platí při prodeji cenných papírů 3letý časový test (nebo limit 100 000 Kč hrubých příjmů ročně) — vždy si však konkrétní situaci ověř u daňového poradce.",
          ].join("\n"),
      suggestedAssetIds: ["vwce", "sxr8", "eunl"],
    };
  }

  // Czech / dividend stocks
  if (
    qNorm.includes("cesk") ||
    qNorm.includes("dividend") ||
    qNorm.includes("pasiv")
  ) {
    const divAssets = [...assets]
      .filter((a) => (a.yieldApy ?? 0) >= 3)
      .sort((a, b) => (b.yieldApy ?? 0) - (a.yieldApy ?? 0))
      .slice(0, 5);
    return {
      text: [
        isEn
          ? "Top dividend & income opportunities right now:"
          : "Nejlepší dividendové a výnosové tituly z katalogu 60 aktiv:",
        "",
        ...divAssets.map(
          (a) =>
            `• ${a.name} (${a.symbol}) — ${a.yieldApy?.toFixed(2)} % p.a. | ${a.apexScore}/100 | ${formatCurrency(a.price, currency, { fxRate })}`
        ),
      ].join("\n"),
      suggestedAssetIds: divAssets.map((a) => a.id),
    };
  }

  // Allocation / budget
  if (
    qNorm.includes("rozdel") ||
    qNorm.includes("kc") ||
    qNorm.includes("tisic") ||
    qNorm.includes("let") ||
    qNorm.includes("split") ||
    qNorm.includes("year")
  ) {
    return {
      text: isEn
        ? [
            "Suggested diversified split across asset classes:",
            "• 40% Global ETFs (VWCE / EUNL) — core worldwide diversification",
            "• 25% Quality Growth Stocks (NVDA, MSFT, AVGO, TSM)",
            "• 15% Real Estate REITs (EQIX, AMT, O)",
            "• 10% Commodities Hedge (GOLD / URA)",
            "• 10% Government Bonds (TLT / CZGOV)",
          ].join("\n")
        : [
            "Návrh vyváženého rozložení pro dlouhodobou strategii:",
            "• 40 % Globální ETF (VWCE nebo EUNL) — bezpečný základ přes celý svět",
            "• 25 % Kvalitní růstové akcie (NVDA, MSFT, AVGO nebo TSM)",
            "• 15 % Nemovitostní REIT (EQIX, AMT nebo Realty Income O)",
            "• 10 % Ochranná kotva v komoditách (Zlato GOLD nebo Uran URA)",
            "• 10 % Bezpečný polštář (Český státní dluhopis CZGOV)",
          ].join("\n"),
      suggestedAssetIds: ["vwce", "nvda", "eqix", "gold", "czgov"],
    };
  }

  // Low risk
  if (
    qNorm.includes("bezpec") ||
    qNorm.includes("nizk") ||
    qNorm.includes("opatrn") ||
    qNorm.includes("low") ||
    qNorm.includes("safe")
  ) {
    const safe = [...assets]
      .filter((a) => a.riskLevel === "Nízké")
      .sort((a, b) => b.apexScore - a.apexScore)
      .slice(0, 5);
    return {
      text: [
        isEn ? "Top low-risk assets:" : "Nejlepší možnosti s nízkým rizikem:",
        "",
        ...safe.map(
          (a) =>
            `• ${a.name} (${a.symbol}) — ${a.apexScore}/100 | ${formatCurrency(a.price, currency, { fxRate })}`
        ),
      ].join("\n"),
      suggestedAssetIds: safe.map((a) => a.id),
    };
  }

  // Default Top Picks
  const top = [...assets].sort((a, b) => b.apexScore - a.apexScore).slice(0, 5);
  return {
    text: [
      isEn
        ? "Top opportunities right now based on live prices & Apex Score:"
        : "Podle živých cen a Apex Skóre vycházejí právě teď nejlépe tyto příležitosti:",
      "",
      ...top.map((a, idx) => {
        const upside = ((a.targetPrice - a.price) / a.price) * 100;
        return `${idx + 1}. ${a.name} (${a.symbol}) — ${a.apexScore}/100 | ${formatCurrency(a.price, currency, { fxRate })} | 12M: ${formatPercent(upside)}`;
      }),
    ].join("\n"),
    suggestedAssetIds: top.map((a) => a.id),
  };
}

export function AiChatAdvisor() {
  const {
    assets,
    currency,
    usdToCzk,
    lang,
    userProfile,
    openAssetDetail,
    aiProvider,
    aiApiKey,
    setActiveTab,
  } = useApex();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const isEn = lang === "en";

  const initialGreeting = useMemo(() => {
    const hello = userProfile.name.trim()
      ? isEn
        ? `Hi ${userProfile.name.trim()}!`
        : `Ahoj ${userProfile.name.trim()}!`
      : isEn
      ? "Hi!"
      : "Ahoj!";
    return isEn
      ? `${hello} I'm your Apex AI Advisor tracking all 60 real assets with live FX (1 USD = ${usdToCzk.toFixed(2)} CZK). Ask what to buy, compare tickers, or ask about FX & diversification.`
      : `${hello} Jsem tvůj Apex AI Poradce. Mám přehled o všech 60 reálných aktivech včetně živého kurzu (1 USD = ${usdToCzk.toFixed(2)} Kč). Zeptej se mě, co koupit, porovnej dva tituly nebo se zeptej na vliv kurzu či diverzifikace.`;
  }, [userProfile.name, usdToCzk, isEn]);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: initialGreeting,
      suggestedAssetIds: ["nvda", "vwce", "eqix", "gold"],
    },
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      // Try server LLM endpoint first (uses OPENAI_API_KEY if configured)
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          lang,
          currency,
          usdToCzk,
          provider: aiProvider,
          userApiKey: aiApiKey || undefined,
          assets: assets.map((a) => ({
            id: a.id,
            symbol: a.symbol,
            name: a.name,
            assetClass: a.assetClass,
            price: a.price,
            change24h: a.change24h,
            targetPrice: a.targetPrice,
            apexScore: a.apexScore,
            rating: a.rating,
            riskLevel: a.riskLevel,
            yieldApy: a.yieldApy,
          })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (
          (data?.mode === "gemini" ||
            data?.mode === "openai" ||
            data?.mode === "llm") &&
          data?.text
        ) {
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now() + 1}`,
              role: "assistant",
              text: data.text,
              suggestedAssetIds: data.suggestedAssetIds ?? [],
            },
          ]);
          return;
        }
        if (data?.error) {
          setMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: "assistant",
              text: `⚠️ ${data.error}`,
            },
          ]);
        }
      }
    } catch {
      // fall through to local engine
    } finally {
      setSending(false);
    }

    const reply = buildLocalAdvisorReply(trimmed, assets, currency, usdToCzk, lang);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        text: reply.text,
        suggestedAssetIds: reply.suggestedAssetIds,
      },
    ]);
    setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const quickPrompts = isEn ? QUICK_PROMPTS_EN : QUICK_PROMPTS_CS;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800/80 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isEn ? "Ask Apex AI Advisor" : "Zeptej se Apex AI Poradce"}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEn
                  ? "Analytical chat across 60 real instruments · educational AI outputs only"
                  : "Analytický chat nad všemi 60 reálnými instrumenty · pouze vzdělávací AI výstupy"}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab("settings")}
            className={cn(
              "rounded-full px-3 py-1 text-[11px] font-semibold transition",
              aiApiKey
                ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-500/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            )}
          >
            {aiApiKey
              ? `${aiProvider === "gemini" ? "Gemini" : "OpenAI"} Live`
              : isEn
              ? "Connect API Key →"
              : "Připojit API klíč →"}
          </button>
        </div>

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
                          {isEn ? `Open ${a.symbol} →` : `Otevřít ${a.symbol} →`}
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

        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-5 pt-3 dark:border-slate-800">
          {quickPrompts.map((qp) => (
            <button
              key={qp}
              onClick={() => sendMessage(qp)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-emerald-500/50 hover:text-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-emerald-400"
            >
              {qp}
            </button>
          ))}
        </div>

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
            placeholder={
              isEn
                ? 'Ask e.g. "Compare VWCE and VOO" or "How does FX affect dividends?"...'
                : 'Zeptej se např. „Porovnej VWCE a VOO“ nebo „Jaký vliv má oslabení koruny?“...'
            }
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {isEn ? "Send" : "Odeslat"}
          </button>
        </form>
      </div>
    </div>
  );
}
