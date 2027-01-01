# Apex Investment — AI Investiční Poradce (Skill Pack v2.0, CZ)

Česká dokumentace pro skill pack **`apex-investment-advisor`**. Anglická hlavní definice pro globální tržiště (Agensi.io) je v [`SKILL.md`](SKILL.md).

## Co je nového ve v2.0
- **Přímé stahování živých dat** (bez nutnosti ručně předávat `--price`): Yahoo Finance `v8/chart` (`1mo/1d`, přesná denní 24h % změna, 52T rozpětí, pražská burza `.PR` i evropské ETF `.DE`), CoinGecko (spot + 30D svíčky) a **živé kurzy `USD/CZK` i `EUR/USD`**.
- **Dynamický přepočet cílové ceny a Apex Skóre** podle aktuální živé ceny a reálného 52týdenního rozpětí (např. při `--price BTC=48869` už nevychází nerealistický potenciál `+153 %`).
- **Reálný výpočet `RSI-14` a anualizované volatility** přímo z 30denních denních svíček.
- **Dvojjazyčný výstup** přes přepínač `--lang cs` nebo `--lang en`.

## Příklady příkazů

```bash
node scripts/apex_advisor.mjs fx --lang cs
node scripts/apex_advisor.mjs score NVDA --lang cs --currency CZK
node scripts/apex_advisor.mjs risk "VWCE:40,NVDA:30,BTC:30" --lang cs
node scripts/apex_advisor.mjs dca --initial 50000 --monthly 5000 --years 10 --rate 11 --inflation 2.5 --currency CZK --lang cs
node scripts/apex_advisor.mjs compare VWCE,SXR8,VOO --lang cs --currency CZK
node scripts/apex_advisor.mjs briefing --lang cs --currency CZK
```

Každý výstup (textový i `--json`) automaticky obsahuje povinný AI Disclaimer.
