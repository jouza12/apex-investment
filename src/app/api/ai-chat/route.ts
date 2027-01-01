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
    const provider: "gemini" | "openai" =
      body?.provider === "openai" ? "openai" : "gemini";
    const userApiKey: string = String(body?.userApiKey ?? "").trim();
    const assets: AssetSnapshot[] = Array.isArray(body?.assets) ? body.assets : [];

    if (!question) {
      return NextResponse.json({ error: "Empty question" }, { status: 400 });
    }

    const compactContext = assets.slice(0, 45).map((a) => ({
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
        ? `You are Apex AI Investment Advisor. Answer concisely, analytically, and honestly in English using the provided live market snapshot (1 USD = ${usdToCzk} CZK, user currency: ${currency}). Always end with a brief note that this is AI-generated educational analysis, not financial advice.`
        : `Jsi Apex AI Investiční Poradce. Odpovídej věcně, přehledně a česky na základě přiložených aktuálních tržních dat (1 USD = ${usdToCzk} CZK, měna uživatele: ${currency}). Na konci vždy krátce připomeň, že jde o AI analýzu pro vzdělávací účely, nikoli finanční poradenství.`;

    // 1) Try Google Gemini (user key or server GEMINI_API_KEY)
    const geminiKey =
      provider === "gemini" && userApiKey
        ? userApiKey
        : !userApiKey
        ? process.env.GEMINI_API_KEY ?? ""
        : "";

    if (geminiKey) {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`;
      const gRes = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sysPrompt }] },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Live assets snapshot: ${JSON.stringify(compactContext)}\n\nUser question: ${question}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 700,
          },
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (gRes.ok) {
        const gData = await gRes.json();
        const text = gData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return NextResponse.json({
            text,
            mode: "gemini",
            suggestedAssetIds: [],
          });
        }
      } else if (userApiKey) {
        return NextResponse.json({
          text: null,
          mode: "local",
          error:
            lang === "en"
              ? "Gemini API key was rejected or quota exceeded. Falling back to local advisor."
              : "Zadaný Gemini API klíč nebyl přijat nebo byl překročen limit. Používám lokálního poradce.",
        });
      }
    }

    // 2) Try OpenAI (user key or server OPENAI_API_KEY)
    const openaiKey =
      provider === "openai" && userApiKey
        ? userApiKey
        : !userApiKey
        ? process.env.OPENAI_API_KEY ?? ""
        : "";

    if (openaiKey) {
      const llmRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.35,
          max_tokens: 650,
          messages: [
            { role: "system", content: sysPrompt },
            {
              role: "user",
              content: `Live assets snapshot: ${JSON.stringify(compactContext)}\n\nUser question: ${question}`,
            },
          ],
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (llmRes.ok) {
        const llmData = await llmRes.json();
        const text = llmData?.choices?.[0]?.message?.content;
        if (text) {
          return NextResponse.json({
            text,
            mode: "openai",
            suggestedAssetIds: [],
          });
        }
      } else if (userApiKey) {
        return NextResponse.json({
          text: null,
          mode: "local",
          error:
            lang === "en"
              ? "OpenAI API key was rejected or quota exceeded. Falling back to local advisor."
              : "Zadaný OpenAI API klíč nebyl přijat nebo byl překročen limit. Používám lokálního poradce.",
        });
      }
    }

    return NextResponse.json({
      text: null,
      mode: "local",
    });
  } catch {
    return NextResponse.json({ text: null, mode: "local" });
  }
}
