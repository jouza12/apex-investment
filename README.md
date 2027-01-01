# Apex Investment — AI Investiční Poradce

Moderní, responzivní webová aplikace fungující jako **AI investiční poradce a analytický nástroj** (bez vkládání reálných peněz a bez nákupních příkazů).

> **Upozornění:** Veškeré pokyny, signály, skóre a doporučení v aplikaci jsou generovány pomocí AI pouze pro informační a vzdělávací účely. Autor aplikace nenese žádnou právní ani finanční odpovědnost za investiční rozhodnutí uživatelů.

## Hlavní funkce
- **Povinný AI Disclaimer** při prvním vstupu do aplikace (uživatel musí zaškrtnout souhlas).
- **60 investičních příležitostí** napříč **6 třídami aktiv**:
  - **Akcie (28):** NVIDIA, Microsoft, Broadcom, TSMC, Amazon, Alphabet, ASML, Eli Lilly, ČEZ, Komerční banka, MONETA Money Bank, JPMorgan, Apple, Tesla, Meta, Berkshire Hathaway, Visa, Mastercard, Netflix, AMD, Coca-Cola, McDonald's, Costco, Walmart, Johnson & Johnson, Oracle, SAP, LVMH
  - **ETF (11):** VWCE, EUNL, VOO, SXR8, VTI, QQQ, SCHD, EIMI, EXS1 (DAX), VNQ, BOTZ
  - **Nemovitosti REIT (5):** Equinix (`EQIX`), American Tower (`AMT`), Digital Realty (`DLR`), Realty Income (`O`), Prologis (`PLD`)
  - **Kryptoměny (7):** Bitcoin, Ethereum, Chainlink, Solana, Avalanche, Ripple (XRP), Cardano (ADA)
  - **Dluhopisy (4):** Český státní dluhopis 2031 (CZGOV), US Treasury 10Y, Německý Bund 10Y, iShares 20+ Year Treasury (TLT)
  - **Komodity (5):** Zlato, Stříbro, Měď & Strategické kovy, Uran ETF (URA), Ropa WTI (USO)
- **AI Poradce:** Doporučení seřazená podle Apex AI Skóre (0–100), vztahu k riziku a investičního horizontu.
- **DCA & Kalkulačka složeného úročení:** Interaktivní plánovač pravidelných investic (1–30 let) se započtením inflace (2,5 %).
- **Cenová zóna „Výhodná cena vs. Přehřáté“:** Vizuální indikátor na detailu každého ze 42 aktiv.
- **Sledovaná strategie:** Výchozí stav je 0 uložených tipů; vlastní výběr se ukládá lokálně v prohlížeči (`localStorage`).
- **Tmavý / Světlý režim** a přepínání měny **CZK / USD**.

## Spuštění lokálně

```bash
npm install
npm run dev
```

*(Na Windows s Node.js v26 v případě chyby SSL certifikátu nastav před instalací/buildem: `$env:NODE_OPTIONS="--use-system-ca"`.)*

## AI Agent Skill Pack (`skill/`) — připraveno pro Agensi.io, Claude Code, Codex a Cursor

Ve složce `skill/` najdeš kompletní bez-závislostní balíček se všemi **7 investičními moduly**:
1. **Živá tržní data + kurz USD/CZK** (`fx` + `--price` / `--fx` vstupy pro Agensi nástroje)
2. **Apex Score & verdikt** (`score`) — skóre 0–100 + cenová zóna *ve slevě / férová / přehřáté*
3. **Analýza rizika a diverzifikace** (`risk`) — Beta, RSI-14, volatilita a varování při koncentraci
4. **DCA & Kalkulačka složeného úročení** (`dca`) — v CZK/USD včetně inflace
5. **Porovnávač aktiv vedle sebe** (`compare`) — srovnání 2–3 tickerů
6. **Automatický tržní briefing** (`briefing`) — TOP 5 signálů, výhodné nákupní zóny i přehřátá aktiva
7. **Povinný AI Disclaimer** — automaticky připojený ke každému výstupu

```bash
node skill/scripts/apex_advisor.mjs score NVDA --currency CZK
node skill/scripts/apex_advisor.mjs risk "NVDA:40,MSFT:30,BTC:30"
node skill/scripts/apex_advisor.mjs dca --initial 50000 --monthly 5000 --years 10 --rate 11 --inflation 2.5 --currency CZK
node skill/scripts/apex_advisor.mjs compare VWCE,SXR8,VOO --currency CZK
node skill/scripts/apex_advisor.mjs briefing --currency CZK
```

Podrobný popis najdeš v [`skill/SKILL.md`](skill/SKILL.md).

## Technologie
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4
- Recharts + Lucide React
