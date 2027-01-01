# Apex Investment — AI Investiční Poradce

Moderní, responzivní webová aplikace fungující jako **AI investiční poradce a analytický nástroj** (bez vkládání reálných peněz a bez nákupních příkazů).

> **Upozornění:** Veškeré pokyny, signály, skóre a doporučení v aplikaci jsou generovány pomocí AI pouze pro informační a vzdělávací účely. Autor aplikace nenese žádnou právní ani finanční odpovědnost za investiční rozhodnutí uživatelů.

## Hlavní funkce
- **Povinný AI Disclaimer** při prvním vstupu do aplikace (uživatel musí zaškrtnout souhlas).
- **42 investičních příležitostí** napříč **6 třídami aktiv**:
  - **Akcie (19):** NVIDIA, Microsoft, TSMC, Amazon, Alphabet, ASML, Eli Lilly, ČEZ, Komerční banka, JPMorgan, Apple, Tesla, Meta, Berkshire Hathaway, Visa, Netflix, AMD, Coca-Cola, McDonald's
  - **ETF (8):** VWCE, EUNL, VOO, SXR8, QQQ, SCHD, EIMI, BOTZ
  - **Antigravity & REIT (4):** Aero-Tower Alpha, Stratosphere Ring B-3, Cloud-Citadel Nexus, Realty Income
  - **Kryptoměny (5):** Bitcoin, Ethereum, Chainlink, Solana, Avalanche
  - **Dluhopisy (3):** Český státní dluhopis 2031 (CZGOV), US Treasury 10Y, Německý Bund 10Y
  - **Komodity (3):** Zlato, Stříbro, Měď & Strategické kovy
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

## Technologie
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4
- Recharts + Lucide React
