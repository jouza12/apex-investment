# Metodika hodnocení Apex Investment

## 1. Apex Score (0–100) a verdikt
Skóre kombinuje dlouhodobý růstový potenciál k 12M cíli, úroveň rizika, stabilitu / dividendový výnos a pozici ceny vůči 52týdennímu rozpětí:

| Apex Score | Verdikt | Význam |
| --- | --- | --- |
| **89 – 100** | `SILNÝ NÁKUP` | Nejlepší poměr očekávaného výnosu a rizika právě teď |
| **79 – 88** | `KOUPIT` | Atraktivní příležitost k postupnému dokupování (DCA) |
| **70 – 78** | `DRŽET` | Férově oceněno, vhodné pro stávající držitele |
| **< 70** | `POČKAT` | Zvýšené riziko korekce — vyčkat na lepší vstupní cenu |

## 2. Cenová zóna: Výhodná cena vs. Přehřáté
- **Ideální vstup pod:** `0,85 × cílová cena (12M)`
- **Férová hodnota:** `0,94 × cílová cena (12M)`
- **Přehřáté nad:** `1,03 × cílová cena (12M)`

Pásmo se vyjadřuje na škále 0–100 %:
- **0–37 %:** Ve slevě · Výhodný nákup
- **38–69 %:** Férová cena (vhodné pro DCA)
- **70–100 %:** Přehřáté · Počkat na pokles

## 3. Analýza rizika a diverzifikace
- **Beta portfolia:** vážený průměr bety jednotlivých držených aktiv vůči S&P 500.
- **RSI-14 (Relative Strength Index):**
  - `< 35`: Přeprodáno (potenciální odraz nahoru)
  - `35 – 65`: Neutrální pásmo
  - `> 65`: Překoupeno (riziko krátkodobé korekce)
- **Upozornění na koncentraci:**
  - Více než **40 %** v jedné třídě aktiv nebo sektoru → varování *Vysoká sektorová koncentrace*.
  - Více než **25 %** v jediné akcii či kryptoměně → varování *Vysoké riziko jednoho emitenta*.

## 4. DCA & složené úročení
Pro každý měsíc `m = 1 .. (years * 12)`:
- `balance = (balance + monthly) * (1 + annualRate / 12)`
- `realBalance = balance / (1 + inflationRate)^years`

Výchozí hodnota inflace je **2,5 % ročně**.

## 5. Povinný AI Disclaimer
Každý výstup musí obsahovat:
> *Upozornění: Veškeré pokyny, signály, skóre a analýzy jsou generovány umělou inteligencí (AI) pouze pro informační a vzdělávací účely. Nejedná se o licencované investiční poradenství ani osobní doporučení autora. Autor aplikace nenese žádnou právní ani finanční odpovědnost za tvá investiční rozhodnutí.*
