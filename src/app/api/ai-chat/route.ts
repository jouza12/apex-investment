import { NextRequest, NextResponse } from "next/server";

interface AssetSnapshot {
  id: string;
  symbol: string;
  name: string;
  assetClass: string;
  price: number;
  change24h: number;
  targetPrice: number;
  apexScore: number;
  rating: string;
  riskLevel: string;
  yieldApy?: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const question: string = String(body?.question ?? "").trim();
    const lang: "cs" | "en" = body?.lang === "en" ? "en" : "cs";
    const currency: "CZK" | "USD" = body?.currency === "USD" ? "USD" : "CZK";
    const usdToCzk: number = Number(body?.usdToCzk) || 23.45;
    const assets: AssetSnapshot[] = Array.isArray(body?.assets) ? body.assets : [];

    if (!question) {
      return NextResponse.json({ error: "Empty question" }, { status: 400 });
    }

    // If OPENAI_API_KEY is configured in environment, use a real LLM with live market context
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      const compactContext = assets.slice(0, 35).map((a) => ({
        sym: a.symbol,
        name: a.name,
        cls: a.assetClass,
        priceUsd: a.price,
        chg24h: a.change24h,
        score: a.apexScore,
        rating: a.rating,
        targetUsd: a.targetPrice,
        risk: a.riskLevel,
        yieldPct: a.yieldApy ?? 0,
      }));

      const sysPrompt =
        lang === "en"
          ? `You are Apex AI Investment Advisor. Answer concisely and analytically in English using the provided live market snapshot (1 USD = ${usdToCzk} CZK, user currency: ${currency}). Always end with a brief note that this is AI-generated educational analysis, not financial advice.`
          : `Jsi Apex AI Investiční Poradce. Odpovídej věcně, přehledně a česky na základě přiložených aktuálních tržních dat (1 USD = ${usdToCzk} CZK, měna uživatele: ${currency}). Na konci vždy krátce připomeň, že jde o AI analýzu pro vzdělávací účely, nikoli finanční poradenství.`;

      const llmRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.35,
          max_tokens: 550,
          messages: [
            { role: "system", content: sysPrompt },
            {
              role: "user",
              content: `Live assets snapshot: ${JSON.stringify(compactContext)}\n\nUser question: ${question}`,
            },
          ],
        }),
        signal: AbortSignal.timeout(12000),
      });

      if (llmRes.ok) {
        const llmData = await llmRes.json();
        const text = llmData?.choices?.[0]?.message?.content;
        if (text) {
          return NextResponse.json({
            text,
            mode: "llm",
            suggestedAssetIds: [],
          });
        }
      }
    }

    // Fallback signal for client-side deterministic engine
    return NextResponse.json({
      text: null,
      mode: "local",
    });
  } catch {
    return NextResponse.json({ text: null, mode: "local" });
  }
}
