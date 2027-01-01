---
name: apex-investment-advisor
description: AI investment advisor & portfolio analyst supporting 42 assets (stocks, ETFs, crypto, bonds, commodities, REITs) in CZK/USD. Provides live market data hooks, Apex Score (0-100) with valuation zones, Beta/RSI/volatility risk & diversification analysis, inflation-adjusted DCA compound interest calculator, side-by-side asset comparison, automated market briefings, and a mandatory AI disclaimer on every output.
license: MIT
metadata:
  author: jouza12
  repository: https://github.com/jouza12/apex-investment
  version: 1.0.0
  category: finance
  currencies: "CZK, USD"
  marketplace: agensi.io
---

# Apex Investment — AI Investiční Poradce (Skill Pack)

Tento skill přeměňuje AI agenta na analytického investičního poradce zaměřeného na **42 instrumentů napříč 6 třídami aktiv** (Akcie, ETF, Antigravity & REIT, Kryptoměny, Dluhopisy, Komodity) s výpočty v **CZK** i **USD**.

> **⚠️ POVINNÉ PRAVIDLO (Skill #7 — AI Disclaimer):**
> **Každá odpověď** vygenerovaná tímto skillem **MUSÍ** obsahovat závěrečné upozornění, že veškeré analýzy, skóre, cílové ceny a signály jsou generovány umělou inteligencí (AI) pouze pro informační a vzdělávací účely, nejedná se o licencované investiční poradenství a autor aplikace nenese žádnou právní ani finanční odpovědnost za rozhodnutí uživatele.

---

## Přehled 7 integrovaných modulů

1. **Živá tržní data + kurz USD/CZK (`live`)**
   - Při běhu na **Agensi.io** nejprve zavolej dostupné tržní/FX nástroje (cena akcie/ETF, spot krypta, komodity a aktuální kurz `USD/CZK`) a předej je do skriptu přes `--price <TICKER>=<CENA>` nebo `--fx <KURZ>`.
   - Mimo Agensi se skript pokusí stáhnout veřejná data (nebo použije vestavěný katalog s jasným označením zdroje dat).
2. **Apex Score & verdikt (`score`)**
   - Počítá **Apex Score (0–100)**, verdikt (`SILNÝ NÁKUP` / `KOUPIT` / `DRŽET` / `POČKAT`), 12M cílovou cenu a cenovou zónu:
     - **Ve slevě (Výhodný vstup)** — cena pod ideální hranicí
     - **Férová cena** — vhodné pro pravidelné DCA
     - **Přehřáté (Počkat na pokles)** — zvýšené riziko korekce
3. **Analýza rizika a diverzifikace (`risk`)**
   - Počítá váženou **Betu portfolia**, **RSI-14**, odhadovanou **roční volatilitu** a **rozložení podle sektorů a tříd aktiv**.
   - Automaticky upozorní, pokud má uživatel **více než 40 %** v jednom sektoru nebo **více než 25 %** v jedné akcii/kryptoměně.
4. **DCA & Kalkulačka složeného úročení (`dca`)**
   - Modeluje pravidelné měsíční investování v **CZK** nebo **USD** na 1–30 let.
   - Započítává volitelnou **inflaci** (výchozí 2,5 % ročně) a vrací celkové vklady, zisk ze složeného úročení, nominální i reálnou hodnotu v dnešní kupní síle.
5. **Porovnávač aktiv (`compare`)**
   - Srovná **2–3 instrumenty vedle sebe** (např. `VWCE,SXR8,VOO` nebo `NVDA,TSM,AMD`) podle skóre, 12M potenciálu, rizika, P/E, dividendy/APY a doporučí, který je lepší pro konzervativního vs. růstového investora.
6. **Pravidelný tržní briefing (`briefing`)**
   - Vygeneruje denní/týdenní souhrn: která sledovaná aktiva právě spadla do **výhodné nákupní zóny**, která jsou **přehřátá** a jaké jsou TOP 3 signály dne.
7. **Povinný AI Disclaimer**
   - Automaticky se připojuje ke každému výstupu CLI skriptu i každé odpovědi agenta.

---

## Jak spouštět příkazy (CLI skript)

Skript `scripts/apex_advisor.mjs` je čistý Node.js (verze 18+, **žádné externí npm balíčky**).

```bash
# 1) Živý kurz USD/CZK + volitelná kontrola cen
node scripts/apex_advisor.mjs fx

# 2) Apex Score & cenová zóna pro konkrétní aktivum (v CZK nebo USD)
node scripts/apex_advisor.mjs score NVDA --currency CZK
node scripts/apex_advisor.mjs score VWCE --currency CZK --price 135.2 --fx 23.5

# 3) Analýza rizika a diverzifikace portfolia (formát TICKER:VAHA_PROCENT)
node scripts/apex_advisor.mjs risk "NVDA:35,MSFT:25,AAPL:20,BTC:20"

# 4) DCA & Kalkulačka složeného úročení
node scripts/apex_advisor.mjs dca --initial 50000 --monthly 5000 --years 10 --rate 11 --inflation 2.5 --currency CZK

# 5) Porovnání 2–3 aktiv vedle sebe
node scripts/apex_advisor.mjs compare VWCE,SXR8,VOO --currency CZK

# 6) Automatický tržní briefing (výhodné nákupní zóny + varování)
node scripts/apex_advisor.mjs briefing --currency CZK
```

Pro strojové zpracování přidej přepínač `--json` — vrátí strukturovaný JSON včetně pole `disclaimer`.

---

## Další dokumentace
- [Katalog 42 instrumentů](references/assets-catalog.md)
- [Metodika Apex Score, rizika a cenových zón](references/scoring-methodology.md)

## Doporučený pracovní postup agenta
1. Zjisti jazyk a preferovanou měnu uživatele (výchozí: čeština, `CZK`).
2. Pokud máš na Agensi.io přístup k živým tržním nástrojům, stáhni aktuální cenu daných tickerů a kurz `USD/CZK` a předej je skriptu přes `--price` / `--fx`.
3. Spusť odpovídající příkaz ze `scripts/apex_advisor.mjs`.
4. Prezentuj výsledek přehledně v tabulce nebo odrážkách a **vždy zakonči povinným AI disclaimerem**.
