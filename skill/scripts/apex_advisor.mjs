#!/usr/bin/env node
/**
 * Apex Investment — AI Investiční Poradce (Agent Skill Engine)
 * Zero-dependency Node.js CLI implementing all 7 advisory modules:
 *  1. Live market data + USD/CZK FX adapter (`fx`, plus `--price` / `--fx` hooks)
 *  2. Apex Score (0-100), verdict & valuation zone (`score`)
 *  3. Risk & diversification analysis: Beta, RSI-14, volatility, concentration warnings (`risk`)
 *  4. DCA & compound interest calculator in CZK/USD with inflation (`dca`)
 *  5. Side-by-side comparison of 2-3 assets (`compare`)
 *  6. Automated market briefing (`briefing`)
 *  7. Mandatory AI Disclaimer appended to EVERY output
 */

const DEFAULT_USD_TO_CZK = 23.45;

const DISCLAIMER =
  "Upozornění: Veškeré pokyny, signály, skóre, cílové ceny a analýzy jsou generovány umělou inteligencí (AI) pouze pro informační a vzdělávací účely. Nejedná se o licencované investiční poradenství ani osobní doporučení autora aplikace. Autor nenese žádnou právní ani finanční odpovědnost za tvá investiční rozhodnutí.";

const CATALOG = [
  // Akcie (28)
  { symbol: "AVGO", name: "Broadcom Inc.", assetClass: "stocks", sector: "Polovodiče / AI", price: 228.5, targetPrice: 274.0, low52w: 119.8, high52w: 251.8, pe: 38.4, yieldApy: 1.05, beta: 1.42, rsi: 57, volatility: 35, risk: "Střední", horizon: "2–5 let", score: 91, summary: "Zakázkové AI akcelerátory a síťová infrastruktura pro datacentra." },
  { symbol: "MA", name: "Mastercard Inc.", assetClass: "stocks", sector: "Finance / Platby", price: 534.0, targetPrice: 615.0, low52w: 428.0, high52w: 548.0, pe: 36.8, yieldApy: 0.55, beta: 0.94, rsi: 58, volatility: 19, risk: "Nízké", horizon: "3–10 let", score: 87, summary: "Vysoce ziskový globální platební duopol s provozní marží přes 58 %." },
  { symbol: "COST", name: "Costco Wholesale Corp.", assetClass: "stocks", sector: "Maloobchod", price: 942.0, targetPrice: 1015.0, low52w: 697.0, high52w: 998.0, pe: 54.2, yieldApy: 0.5, beta: 0.78, rsi: 60, volatility: 18, risk: "Nízké", horizon: "5+ let", score: 78, summary: "Prémiový členský velkoobchod s 92% obnovením členství; vyšší P/E." },
  { symbol: "WMT", name: "Walmart Inc.", assetClass: "stocks", sector: "Maloobchod", price: 92.4, targetPrice: 106.0, low52w: 54.8, high52w: 96.2, pe: 37.5, yieldApy: 0.9, beta: 0.54, rsi: 56, volatility: 16, risk: "Nízké", horizon: "3–5 let", score: 82, summary: "Defenzivní maloobchodní gigant s rychle rostoucím e-commerce." },
  { symbol: "JNJ", name: "Johnson & Johnson", assetClass: "stocks", sector: "Zdravotnictví", price: 148.2, targetPrice: 172.0, low52w: 143.1, high52w: 168.8, pe: 15.1, yieldApy: 3.35, beta: 0.52, rsi: 43, volatility: 14, risk: "Nízké", horizon: "3–10 let", score: 83, summary: "Rating AAA, nízké P/E 15,1x a 62 let nepřetržitého růstu dividendy." },
  { symbol: "ORCL", name: "Oracle Corp.", assetClass: "stocks", sector: "Technologie / Cloud", price: 172.4, targetPrice: 208.0, low52w: 102.4, high52w: 198.3, pe: 40.2, yieldApy: 0.92, beta: 1.15, rsi: 53, volatility: 29, risk: "Střední", horizon: "2–5 let", score: 85, summary: "Podnikové databáze a rychle rostoucí AI cloud OCI." },
  { symbol: "SAP", name: "SAP SE (Evropa)", assetClass: "stocks", sector: "Technologie / Evropa", price: 248.0, targetPrice: 286.0, low52w: 152.0, high52w: 256.5, pe: 41.0, yieldApy: 0.95, beta: 0.98, rsi: 59, volatility: 21, risk: "Nízké", horizon: "3–5 let", score: 84, summary: "Největší evropský podnikový software se stabilním cloud předplatným." },
  { symbol: "MC", name: "LVMH Moët Hennessy", assetClass: "stocks", sector: "Luxus / Evropa", price: 684.0, targetPrice: 820.0, low52w: 588.0, high52w: 886.0, pe: 22.8, yieldApy: 2.0, beta: 1.05, rsi: 46, volatility: 25, risk: "Střední", horizon: "3–5 let", score: 83, summary: "Světový lídr luxusu (Louis Vuitton, Dior) za atraktivní P/E po korekci." },
  { symbol: "MONET", name: "MONETA Money Bank", assetClass: "stocks", sector: "Finance (CZ)", price: 5.45, targetPrice: 6.25, low52w: 4.12, high52w: 5.72, pe: 11.4, yieldApy: 7.8, beta: 0.72, rsi: 54, volatility: 18, risk: "Nízké", horizon: "2–5 let", score: 84, summary: "Česká digitální banka s dividendovým výnosem ~7,8 % p.a. v CZK." },
  { symbol: "NVDA", name: "NVIDIA Corp.", assetClass: "stocks", sector: "Technologie / AI", price: 128.4, targetPrice: 162.0, low52w: 75.6, high52w: 149.7, pe: 52.8, yieldApy: 0.03, beta: 1.65, rsi: 54, volatility: 44, risk: "Vyšší", horizon: "1–3 roky", score: 95, summary: "Jednička mezi růstovými AI akciemi. Poptávka po čipech stále převyšuje nabídku." },
  { symbol: "MSFT", name: "Microsoft Corp.", assetClass: "stocks", sector: "Technologie / Cloud", price: 428.9, targetPrice: 495.0, low52w: 366.5, high52w: 468.3, pe: 34.6, yieldApy: 0.72, beta: 0.92, rsi: 48, volatility: 22, risk: "Nízké", horizon: "3–5 let", score: 90, summary: "Nejkvalitnější bilance v technologickém sektoru s rostoucím cloudem Azure." },
  { symbol: "TSM", name: "Taiwan Semiconductor (TSMC)", assetClass: "stocks", sector: "Polovodiče", price: 196.2, targetPrice: 238.0, low52w: 125.8, high52w: 212.6, pe: 28.4, yieldApy: 1.4, beta: 1.24, rsi: 56, volatility: 31, risk: "Střední", horizon: "2–5 let", score: 91, summary: "Faktický monopol na výrobu nejpokročilejších 3nm a 2nm čipů." },
  { symbol: "AMZN", name: "Amazon.com Inc.", assetClass: "stocks", sector: "E-commerce / Cloud", price: 214.8, targetPrice: 255.0, low52w: 151.6, high52w: 233.0, pe: 42.1, yieldApy: 0, beta: 1.18, rsi: 58, volatility: 28, risk: "Střední", horizon: "3–5 let", score: 88, summary: "Rostoucí marže v AWS a digitální reklamě posilují volné cash flow." },
  { symbol: "GOOGL", name: "Alphabet Inc. (Google)", assetClass: "stocks", sector: "Technologie / Reklama", price: 186.4, targetPrice: 222.0, low52w: 138.2, high52w: 201.4, pe: 23.5, yieldApy: 0.45, beta: 1.04, rsi: 51, volatility: 25, risk: "Nízké", horizon: "3–5 let", score: 87, summary: "Nejnižší ocenění mezi Big Tech giganty při silném růstu Google Cloud." },
  { symbol: "ASML", name: "ASML Holding N.V.", assetClass: "stocks", sector: "Polovodiče", price: 742.0, targetPrice: 910.0, low52w: 645.0, high52w: 1098.0, pe: 36.2, yieldApy: 0.9, beta: 1.32, rsi: 44, volatility: 34, risk: "Střední", horizon: "3–5 let", score: 86, summary: "100% světový monopol na EUV litografii; po korekci atraktivní vstup." },
  { symbol: "LLY", name: "Eli Lilly & Co.", assetClass: "stocks", sector: "Zdravotnictví", price: 812.5, targetPrice: 960.0, low52w: 685.0, high52w: 972.5, pe: 64.0, yieldApy: 0.7, beta: 0.58, rsi: 49, volatility: 27, risk: "Střední", horizon: "3–5 let", score: 84, summary: "Defenzivní zdravotnický lídr s růstovým motorem léků GLP-1." },
  { symbol: "CEZ", name: "ČEZ, a. s.", assetClass: "stocks", sector: "Energetika (CZ)", price: 41.8, targetPrice: 48.5, low52w: 35.4, high52w: 45.1, pe: 15.2, yieldApy: 5.4, beta: 0.62, rsi: 52, volatility: 18, risk: "Nízké", horizon: "2–5 let", score: 83, summary: "Česká dividendová stálice bez měnového rizika pro korunové investory." },
  { symbol: "KOMB", name: "Komerční banka", assetClass: "stocks", sector: "Finance (CZ)", price: 36.2, targetPrice: 41.5, low52w: 30.8, high52w: 38.9, pe: 10.6, yieldApy: 8.2, beta: 0.74, rsi: 55, volatility: 19, risk: "Nízké", horizon: "2–5 let", score: 84, summary: "Štědrá dividenda (~8,2 %) v CZK při nízkém P/E 10,6x." },
  { symbol: "JPM", name: "JPMorgan Chase & Co.", assetClass: "stocks", sector: "Finance", price: 238.6, targetPrice: 258.0, low52w: 168.0, high52w: 254.0, pe: 13.4, yieldApy: 2.1, beta: 1.08, rsi: 62, volatility: 21, risk: "Nízké", horizon: "3–5 let", score: 76, summary: "Nejsilnější americká banka; po silném růstu spíše na držení." },
  { symbol: "TSLA", name: "Tesla, Inc.", assetClass: "stocks", sector: "Auto / AI / Energie", price: 382.5, targetPrice: 410.0, low52w: 138.8, high52w: 448.0, pe: 98.4, yieldApy: 0, beta: 2.05, rsi: 66, volatility: 56, risk: "Vyšší", horizon: "3–5 let", score: 76, summary: "Obrovský potenciál v autonomii a energii, ale velmi vysoké ocenění." },
  { symbol: "META", name: "Meta Platforms", assetClass: "stocks", sector: "Technologie / Reklama", price: 612.0, targetPrice: 715.0, low52w: 382.0, high52w: 638.0, pe: 27.9, yieldApy: 0.35, beta: 1.28, rsi: 57, volatility: 30, risk: "Střední", horizon: "2–5 let", score: 90, summary: "AI cílení reklamy zvedá ziskovost při rozumném P/E." },
  { symbol: "BRK.B", name: "Berkshire Hathaway", assetClass: "stocks", sector: "Konglomerát", price: 468.2, targetPrice: 530.0, low52w: 356.0, high52w: 491.5, pe: 21.8, yieldApy: 0, beta: 0.78, rsi: 53, volatility: 15, risk: "Nízké", horizon: "5+ let", score: 89, summary: "Jedna z nejbezpečnějších akcií světa s rekordní hotovostní rezervou." },
  { symbol: "V", name: "Visa Inc.", assetClass: "stocks", sector: "Finance / Platby", price: 316.4, targetPrice: 365.0, low52w: 252.7, high52w: 324.8, pe: 30.4, yieldApy: 0.75, beta: 0.89, rsi: 59, volatility: 18, risk: "Nízké", horizon: "3–10 let", score: 87, summary: "Globální platební síť s provozní marží přes 65 %." },
  { symbol: "NFLX", name: "Netflix, Inc.", assetClass: "stocks", sector: "Média / Streaming", price: 894.0, targetPrice: 1020.0, low52w: 478.0, high52w: 941.0, pe: 44.2, yieldApy: 0, beta: 1.22, rsi: 61, volatility: 32, risk: "Střední", horizon: "2–5 let", score: 84, summary: "Jasný vítěz streamování s rostoucím reklamním tarifem a živými sporty." },
  { symbol: "AMD", name: "Advanced Micro Devices", assetClass: "stocks", sector: "Polovodiče / AI", price: 138.6, targetPrice: 178.0, low52w: 118.4, high52w: 227.3, pe: 41.5, yieldApy: 0, beta: 1.72, rsi: 39, volatility: 46, risk: "Vyšší", horizon: "2–4 roky", score: 85, summary: "Po hluboké korekci nabízí zajímavý vstup do serverových a AI čipů." },
  { symbol: "KO", name: "The Coca-Cola Company", assetClass: "stocks", sector: "Spotřební zboží", price: 63.8, targetPrice: 72.0, low52w: 57.9, high52w: 73.5, pe: 23.8, yieldApy: 3.1, beta: 0.56, rsi: 46, volatility: 14, risk: "Nízké", horizon: "5+ let", score: 82, summary: "Dividendový král (62+ let růstu dividend) vhodný pro stabilitu." },
  { symbol: "MCD", name: "McDonald's Corp.", assetClass: "stocks", sector: "Spotřební zboží", price: 294.5, targetPrice: 320.0, low52w: 243.5, high52w: 317.9, pe: 24.9, yieldApy: 2.4, beta: 0.64, rsi: 55, volatility: 16, risk: "Nízké", horizon: "5+ let", score: 77, summary: "Stabilní franšízový a nemovitostní model, aktuálně férově oceněn." },
  { symbol: "AAPL", name: "Apple Inc.", assetClass: "stocks", sector: "Technologie", price: 194.5, targetPrice: 212.0, low52w: 164.1, high52w: 237.2, pe: 31.2, yieldApy: 0.5, beta: 1.12, rsi: 50, volatility: 23, risk: "Nízké", horizon: "3–5 let", score: 74, summary: "Kvalitní defenzivní tech akcie, aktuálně férově oceněná." },

  // ETF (11)
  { symbol: "VTI", name: "Vanguard Total Stock Market ETF", assetClass: "etf", sector: "USA Index ETF", price: 292.4, targetPrice: 336.0, low52w: 235.0, high52w: 304.0, pe: 23.6, yieldApy: 1.3, beta: 1.01, rsi: 52, volatility: 16, risk: "Nízké", horizon: "5+ let", score: 91, summary: "3 600+ amerických firem všech velikostí s poplatkem 0,03 %." },
  { symbol: "EXS1", name: "iShares Core DAX UCITS", assetClass: "etf", sector: "Evropa Index ETF", price: 174.5, targetPrice: 202.0, low52w: 146.0, high52w: 182.0, pe: 14.8, yieldApy: 0, beta: 0.92, rsi: 53, volatility: 18, risk: "Střední", horizon: "3–5 let", score: 80, summary: "40 největších německých firem za nízké P/E 14,8x." },
  { symbol: "VNQ", name: "Vanguard Real Estate ETF", assetClass: "etf", sector: "Nemovitosti ETF", price: 91.6, targetPrice: 106.0, low52w: 79.2, high52w: 98.4, pe: 17.2, yieldApy: 3.9, beta: 0.78, rsi: 48, volatility: 18, risk: "Nízké", horizon: "3–10 let", score: 82, summary: "Diverzifikace do 150+ amerických REIT fondů s dividendou 3,9 %." },
  { symbol: "VWCE", name: "Vanguard FTSE All-World UCITS", assetClass: "etf", sector: "Globální ETF", price: 138.4, targetPrice: 162.0, low52w: 112.4, high52w: 146.2, pe: 20.6, yieldApy: 1.8, beta: 0.94, rsi: 52, volatility: 15, risk: "Nízké", horizon: "5+ let", score: 94, summary: "3 600+ firem z celého světa; nejlepší základ pro dlouhodobé DCA v ČR." },
  { symbol: "EUNL", name: "iShares Core MSCI World UCITS", assetClass: "etf", sector: "Globální ETF", price: 108.5, targetPrice: 126.0, low52w: 87.2, high52w: 114.8, pe: 21.4, yieldApy: 0, beta: 0.96, rsi: 53, volatility: 15, risk: "Nízké", horizon: "5+ let", score: 93, summary: "1 400+ firem z 23 vyspělých ekonomik; akumulační UCITS fond." },
  { symbol: "VOO", name: "S&P 500 ETF (Vanguard)", assetClass: "etf", sector: "USA Index ETF", price: 492.1, targetPrice: 565.0, low52w: 432.0, high52w: 552.0, pe: 24.1, yieldApy: 1.35, beta: 1.0, rsi: 51, volatility: 16, risk: "Nízké", horizon: "5+ let", score: 92, summary: "500 největších firem USA s poplatkem pouhých 0,03 % ročně." },
  { symbol: "SXR8", name: "iShares Core S&P 500 UCITS", assetClass: "etf", sector: "USA Index ETF", price: 598.0, targetPrice: 685.0, low52w: 488.0, high52w: 625.0, pe: 24.1, yieldApy: 0, beta: 1.0, rsi: 52, volatility: 16, risk: "Nízké", horizon: "5+ let", score: 91, summary: "Evropská akumulační verze S&P 500 ideální pro 3letý časový test." },
  { symbol: "QQQ", name: "Invesco QQQ Trust (Nasdaq-100)", assetClass: "etf", sector: "Technologie / AI", price: 514.6, targetPrice: 590.0, low52w: 412.0, high52w: 538.0, pe: 32.4, yieldApy: 0.62, beta: 1.22, rsi: 57, volatility: 22, risk: "Střední", horizon: "3–5 let", score: 86, summary: "Sázka na technologické lídry bez rizika jedné konkrétní firmy." },
  { symbol: "SCHD", name: "Schwab US Dividend Equity ETF", assetClass: "etf", sector: "Dividendové ETF", price: 84.2, targetPrice: 95.0, low52w: 73.1, high52w: 88.9, pe: 16.8, yieldApy: 3.55, beta: 0.76, rsi: 47, volatility: 14, risk: "Nízké", horizon: "5+ let", score: 85, summary: "Defenzivní protipól k AI akciím s dividendou 3,55 % p.a." },
  { symbol: "EIMI", name: "iShares Core MSCI EM", assetClass: "etf", sector: "Rozvíjející se trhy", price: 36.8, targetPrice: 43.0, low52w: 29.8, high52w: 39.4, pe: 13.9, yieldApy: 0, beta: 0.88, rsi: 49, volatility: 19, risk: "Střední", horizon: "5+ let", score: 81, summary: "Historicky levné rozvíjející se trhy (P/E 13,9x) pro diverzifikaci." },
  { symbol: "BOTZ", name: "Global X Robotics & AI ETF", assetClass: "etf", sector: "Technologie / AI", price: 34.6, targetPrice: 42.0, low52w: 26.4, high52w: 37.8, pe: 35.1, yieldApy: 0, beta: 1.38, rsi: 55, volatility: 28, risk: "Vyšší", horizon: "3–5 let", score: 82, summary: "Tematické ETF na průmyslovou robotiku a automatizaci." },

  // Nemovitosti REIT (5)
  { symbol: "PLD", name: "Prologis, Inc. (Logistický REIT)", assetClass: "antigravity", sector: "Nemovitosti", price: 114.8, targetPrice: 136.0, low52w: 101.2, high52w: 137.5, pe: 20.5, yieldApy: 3.4, beta: 0.85, rsi: 46, volatility: 20, risk: "Nízké", horizon: "3–10 let", score: 84, summary: "Největší světový vlastník logistických hal s obsazeností 97,9 %." },
  { symbol: "EQIX", name: "Equinix, Inc. (AI Data Center REIT)", assetClass: "antigravity", sector: "Nemovitosti", price: 912.0, targetPrice: 1060.0, low52w: 692.0, high52w: 994.0, pe: 26.8, yieldApy: 1.95, beta: 0.72, rsi: 53, volatility: 21, risk: "Střední", horizon: "3–10 let", score: 90, summary: "Největší světový provozovatel AI a cloudových datových center." },
  { symbol: "AMT", name: "American Tower Corp. (5G REIT)", assetClass: "antigravity", sector: "Nemovitosti", price: 196.4, targetPrice: 235.0, low52w: 168.9, high52w: 243.5, pe: 19.2, yieldApy: 3.3, beta: 0.65, rsi: 47, volatility: 19, risk: "Nízké", horizon: "3–10 let", score: 86, summary: "224 000 telekomunikačních věží pro 5G sítě s dividendou 3,3 %." },
  { symbol: "DLR", name: "Digital Realty Trust (REIT)", assetClass: "antigravity", sector: "Nemovitosti", price: 174.2, targetPrice: 204.0, low52w: 131.5, high52w: 198.0, pe: 24.5, yieldApy: 2.8, beta: 0.74, rsi: 51, volatility: 22, risk: "Střední", horizon: "3–5 let", score: 85, summary: "300+ hyperscale datových center v 25 zemích pro cloud a AI." },
  { symbol: "O", name: "Realty Income Corp. (REIT)", assetClass: "antigravity", sector: "Nemovitosti", price: 58.4, targetPrice: 67.5, low52w: 50.7, high52w: 64.9, pe: 14.2, yieldApy: 5.45, beta: 0.68, rsi: 45, volatility: 17, risk: "Nízké", horizon: "3–10 let", score: 83, summary: "Legendární měsíční dividenda (5,45 % p.a.) a obsazenost 98,7 %." },

  // Kryptoměny (7)
  { symbol: "XRP", name: "Ripple (XRP)", assetClass: "crypto", sector: "Kryptoměny", price: 2.38, targetPrice: 2.7, low52w: 0.43, high52w: 2.9, pe: null, yieldApy: 0, beta: 2.75, rsi: 64, volatility: 74, risk: "Vyšší", horizon: "2–4 roky", score: 73, summary: "Mezibankovní platební síť; po prudkém růstu spíše držet." },
  { symbol: "ADA", name: "Cardano", assetClass: "crypto", sector: "Kryptoměny", price: 0.96, targetPrice: 1.08, low52w: 0.28, high52w: 1.32, pe: null, yieldApy: 3.1, beta: 2.7, rsi: 66, volatility: 68, risk: "Vyšší", horizon: "2–5 let", score: 67, summary: "Stabilní PoS síť se stakingem 3,1 %, ale slabší DeFi aktivita." },
  { symbol: "BTC", name: "Bitcoin", assetClass: "crypto", sector: "Kryptoměny", price: 98420.0, targetPrice: 124000.0, low52w: 52800.0, high52w: 106400.0, pe: null, yieldApy: 0, beta: 2.15, rsi: 60, volatility: 52, risk: "Vyšší", horizon: "3–5 let", score: 88, summary: "Silné institucionální přítoky do spotových ETF podporují růst." },
  { symbol: "ETH", name: "Ethereum", assetClass: "crypto", sector: "Kryptoměny", price: 3680.0, targetPrice: 4450.0, low52w: 2180.0, high52w: 4120.0, pe: null, yieldApy: 3.4, beta: 2.42, rsi: 54, volatility: 58, risk: "Vyšší", horizon: "2–4 roky", score: 82, summary: "Infrastruktura pro DeFi a tokenizaci reálných aktiv (staking 3,4 %)." },
  { symbol: "LINK", name: "Chainlink", assetClass: "crypto", sector: "Kryptoměny", price: 24.8, targetPrice: 34.0, low52w: 9.8, high52w: 30.9, pe: null, yieldApy: 4.3, beta: 2.65, rsi: 56, volatility: 64, risk: "Vyšší", horizon: "2–4 roky", score: 80, summary: "Klíčová datová orákula propojující tradiční banky s blockchainem." },
  { symbol: "SOL", name: "Solana", assetClass: "crypto", sector: "Kryptoměny", price: 218.5, targetPrice: 235.0, low52w: 98.0, high52w: 263.0, pe: null, yieldApy: 6.2, beta: 2.9, rsi: 69, volatility: 72, risk: "Vyšší", horizon: "1–3 roky", score: 66, summary: "Po silném růstu přehřátá; doporučeno počkat na korekci k $195." },
  { symbol: "AVAX", name: "Avalanche", assetClass: "crypto", sector: "Kryptoměny", price: 41.2, targetPrice: 46.0, low52w: 19.4, high52w: 61.5, pe: null, yieldApy: 7.1, beta: 2.85, rsi: 67, volatility: 70, risk: "Vyšší", horizon: "2–4 roky", score: 63, summary: "Aktuálně ztrácí momentum oproti BTC a ETH; lépe vyčkat." },

  // Dluhopisy (4)
  { symbol: "TLT", name: "iShares 20+ Year Treasury ETF", assetClass: "bonds", sector: "Dluhopisy", price: 91.2, targetPrice: 105.0, low52w: 85.4, high52w: 101.6, pe: null, yieldApy: 4.55, beta: 0.22, rsi: 45, volatility: 14, risk: "Střední", horizon: "2–5 let", score: 80, summary: "Dlouhodobé US státní dluhopisy s měsíčním výnosem 4,55 %." },
  { symbol: "CZGOV", name: "Český státní dluhopis 2031", assetClass: "bonds", sector: "Dluhopisy", price: 101.2, targetPrice: 105.5, low52w: 96.4, high52w: 103.8, pe: null, yieldApy: 4.65, beta: 0.12, rsi: 50, volatility: 6, risk: "Nízké", horizon: "2–5 let", score: 84, summary: "Bezpečná korunová kotva s pevným kupónem 4,65 % p.a." },
  { symbol: "US10Y", name: "US Treasury 10Y Bond", assetClass: "bonds", sector: "Dluhopisy", price: 98.4, targetPrice: 102.0, low52w: 93.1, high52w: 102.5, pe: null, yieldApy: 4.35, beta: 0.15, rsi: 49, volatility: 7, risk: "Nízké", horizon: "3–10 let", score: 74, summary: "Bezpečný přístav v USD jako pojistka proti poklesu akcií." },
  { symbol: "DE10Y", name: "Německý Bund 10Y", assetClass: "bonds", sector: "Dluhopisy", price: 99.6, targetPrice: 102.5, low52w: 95.8, high52w: 101.9, pe: null, yieldApy: 2.65, beta: 0.1, rsi: 51, volatility: 6, risk: "Nízké", horizon: "3–10 let", score: 71, summary: "Nejbezpečnější eurový dluhopis (rating AAA)." },

  // Komodity (5)
  { symbol: "URA", name: "Global X Uranium ETF (Jádro)", assetClass: "commodities", sector: "Komodity", price: 29.8, targetPrice: 37.5, low52w: 22.8, high52w: 34.4, pe: 22.4, yieldApy: 1.4, beta: 1.35, rsi: 55, volatility: 36, risk: "Vyšší", horizon: "3–5 let", score: 89, summary: "Renesance jaderné energetiky pro AI datová centra tvoří deficit uranu." },
  { symbol: "USO", name: "Ropa WTI (Crude Oil Fund)", assetClass: "commodities", sector: "Komodity", price: 73.4, targetPrice: 80.0, low52w: 66.1, high52w: 84.2, pe: null, yieldApy: 0, beta: 0.85, rsi: 49, volatility: 32, risk: "Vyšší", horizon: "1–3 roky", score: 71, summary: "Taktická energetická pojistka proti geopolitickým šokům." },
  { symbol: "GOLD", name: "Fyzické zlato (XAU)", assetClass: "commodities", sector: "Komodity", price: 2685.0, targetPrice: 3050.0, low52w: 2015.0, high52w: 2790.0, pe: null, yieldApy: 0, beta: 0.18, rsi: 52, volatility: 14, risk: "Nízké", horizon: "3–10 let", score: 89, summary: "Rekordní nákupy centrálních bank; spolehlivá ochrana proti inflaci." },
  { symbol: "SLV", name: "Stříbro (SLV)", assetClass: "commodities", sector: "Komodity", price: 31.4, targetPrice: 38.0, low52w: 21.9, high52w: 34.8, pe: null, yieldApy: 0, beta: 0.62, rsi: 54, volatility: 26, risk: "Střední", horizon: "2–5 let", score: 81, summary: "Strukturální deficit díky solární energetice." },
  { symbol: "COPX", name: "Měď & Strategické kovy", assetClass: "commodities", sector: "Komodity", price: 44.9, targetPrice: 54.0, low52w: 34.2, high52w: 52.4, pe: 17.5, yieldApy: 1.9, beta: 1.15, rsi: 50, volatility: 28, risk: "Střední", horizon: "3–5 let", score: 80, summary: "Klíčový kov pro AI datová centra a elektrifikaci sítí." },
];

const CLASS_LABELS = {
  stocks: "Akcie",
  etf: "ETF",
  antigravity: "Nemovitosti (REIT)",
  crypto: "Kryptoměny",
  bonds: "Dluhopisy",
  commodities: "Komodity",
};

function parseArgs(argv) {
  const flags = { prices: {} };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") {
      flags.json = true;
    } else if (a === "--price" && argv[i + 1]) {
      const [sym, val] = argv[++i].split("=");
      if (sym && !Number.isNaN(Number(val))) {
        flags.prices[sym.toUpperCase()] = Number(val);
      }
    } else if (a.startsWith("--") && argv[i + 1]) {
      flags[a.slice(2)] = argv[++i];
    } else {
      positional.push(a);
    }
  }
  return { cmd: positional[0] || "help", positional: positional.slice(1), flags };
}

function fmtMoney(amountUsd, currency, fx) {
  const val = currency === "CZK" ? amountUsd * fx : amountUsd;
  if (currency === "CZK") {
    return `${val.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Kč`;
  }
  return `$${val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getVerdict(score) {
  if (score >= 89) return "SILNÝ NÁKUP";
  if (score >= 79) return "KOUPIT";
  if (score >= 70) return "DRŽET";
  return "POČKAT";
}

function evaluateAsset(raw, overridePrice) {
  const price = overridePrice ?? raw.price;
  const upsidePct = ((raw.targetPrice - price) / price) * 100;
  const buyBelow = Number((raw.targetPrice * 0.85).toFixed(2));
  const fairValue = Number((raw.targetPrice * 0.94).toFixed(2));
  const overheatedAbove = Number((raw.targetPrice * 1.03).toFixed(2));

  // Recompute dynamic score if live price differs from baseline
  const baselineUpside = ((raw.targetPrice - raw.price) / raw.price) * 100;
  const deltaAdjustment = Math.round((upsidePct - baselineUpside) * 0.6);
  const dynamicScore = Math.max(15, Math.min(99, raw.score + deltaAdjustment));
  const verdict = getVerdict(dynamicScore);

  let zone = "Férová cena";
  let zonePos = 50;
  if (price <= buyBelow) {
    zone = "Ve slevě (Výhodný vstup)";
    zonePos = Math.max(10, Math.round((price / buyBelow) * 32));
  } else if (price >= overheatedAbove || raw.rsi >= 66) {
    zone = "Přehřáté (Počkat na pokles)";
    zonePos = Math.min(95, Math.max(72, Math.round((price / raw.targetPrice) * 84)));
  } else {
    zone = "Férová cena";
    const span = Math.max(0.01, overheatedAbove - buyBelow);
    zonePos = Math.round(38 + ((price - buyBelow) / span) * 30);
  }

  return {
    ...raw,
    price,
    upsidePct: Number(upsidePct.toFixed(2)),
    apexScore: dynamicScore,
    verdict,
    zone,
    zonePos,
    buyBelow,
    fairValue,
    overheatedAbove,
  };
}

async function fetchLiveFx(manualFx) {
  if (manualFx && Number(manualFx) > 0) {
    return { rate: Number(manualFx), source: "CLI --fx (Agensi tool input)" };
  }
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.rates?.CZK) {
        return { rate: Number(data.rates.CZK.toFixed(4)), source: "live (open.er-api.com)" };
      }
    }
  } catch {
    // Graceful fallback
  }
  return { rate: DEFAULT_USD_TO_CZK, source: "fallback katalog (offline/sandbox)" };
}

function outputResult(payload, textLines, asJson) {
  if (asJson) {
    console.log(JSON.stringify({ ...payload, disclaimer: DISCLAIMER }, null, 2));
  } else {
    console.log(textLines.join("\n"));
    console.log("\n---\n" + DISCLAIMER);
  }
}

async function run() {
  const { cmd, positional, flags } = parseArgs(process.argv.slice(2));
  const currency = (flags.currency || "CZK").toUpperCase() === "USD" ? "USD" : "CZK";
  const fxInfo = await fetchLiveFx(flags.fx);
  const fx = fxInfo.rate;

  if (cmd === "fx") {
    outputResult(
      { command: "fx", usdToCzk: fx, source: fxInfo.source },
      [
        `💱 Aktuální kurz USD/CZK: 1 USD = ${fx} CZK`,
        `Zdroj dat: ${fxInfo.source}`,
        `Tip pro Agensi.io: Při živém volání předej cenu přes --price NVDA=131.50 --fx ${fx}`,
      ],
      flags.json
    );
    return;
  }

  if (cmd === "score") {
    const sym = (positional[0] || "NVDA").toUpperCase();
    const raw = CATALOG.find((a) => a.symbol === sym);
    if (!raw) {
      throw new Error(`Ticker '${sym}' není v katalogu 60 instrumentů.`);
    }
    const ev = evaluateAsset(raw, flags.prices[sym]);
    outputResult(
      { command: "score", currency, usdToCzk: fx, fxSource: fxInfo.source, asset: ev },
      [
        `📊 Apex Score & Verdikt: ${ev.name} (${ev.symbol})`,
        `• Verdikt poradce: ${ev.verdict}  |  Apex Skóre: ${ev.apexScore}/100`,
        `• Aktuální cena: ${fmtMoney(ev.price, currency, fx)} (zdroj FX: ${fxInfo.source})`,
        `• Cílová cena (12M): ${fmtMoney(ev.targetPrice, currency, fx)} (${ev.upsidePct >= 0 ? "+" : ""}${ev.upsidePct} %)`,
        `• Cenová zóna: ${ev.zone} (${ev.zonePos}/100)`,
        `  - Ideální vstup pod: ${fmtMoney(ev.buyBelow, currency, fx)}`,
        `  - Férová hodnota: ${fmtMoney(ev.fairValue, currency, fx)}`,
        `  - Přehřáté nad: ${fmtMoney(ev.overheatedAbove, currency, fx)}`,
        `• Riziko: ${ev.risk}  |  Beta: ${ev.beta}  |  RSI-14: ${ev.rsi}  |  Horizont: ${ev.horizon}`,
        `• Shrnutí: ${ev.summary}`,
      ],
      flags.json
    );
    return;
  }

  if (cmd === "risk") {
    const input = positional[0] || "VWCE:40,NVDA:20,AERO:20,GOLD:10,BTC:10";
    const entries = input
      .split(",")
      .map((part) => {
        const [sym, w] = part.trim().split(":");
        const asset = CATALOG.find((a) => a.symbol === (sym || "").toUpperCase());
        return asset ? { asset, weight: Number(w) || 0 } : null;
      })
      .filter(Boolean);

    const totalW = entries.reduce((s, e) => s + e.weight, 0) || 1;
    let beta = 0;
    let rsi = 0;
    let volatility = 0;
    const byClass = {};
    const bySector = {};
    const warnings = [];

    for (const e of entries) {
      const w = e.weight / totalW;
      beta += e.asset.beta * w;
      rsi += e.asset.rsi * w;
      volatility += e.asset.volatility * w;
      byClass[e.asset.assetClass] = (byClass[e.asset.assetClass] || 0) + w * 100;
      bySector[e.asset.sector] = (bySector[e.asset.sector] || 0) + w * 100;
      if (w * 100 > 25 && e.asset.assetClass !== "etf") {
        warnings.push(`⚠️ Vysoká váha jedné pozice: ${e.asset.symbol} tvoří ${(w * 100).toFixed(1)} % (doporučení: pod 25 %).`);
      }
    }

    for (const [sec, pct] of Object.entries(bySector)) {
      if (pct > 40) {
        warnings.push(`⚠️ Vysoká sektorová koncentrace: "${sec}" tvoří ${pct.toFixed(1)} % portfolia (doporučení: pod 40 %).`);
      }
    }
    if (Object.keys(byClass).length < 3) {
      warnings.push("ℹ️ Nízká diverzifikace tříd aktiv — zvaž přidání ETF (např. VWCE), dluhopisu (CZGOV) nebo zlata (GOLD).");
    }

    const rsiLabel = rsi > 65 ? "Překoupeno" : rsi < 35 ? "Přeprodáno" : "Neutrální";
    const riskProfile = beta > 1.3 ? "Dynamické / Agresivní" : beta > 0.85 ? "Vyvážené růstové" : "Konzervativní";

    const lines = [
      `🛡️ Analýza rizika a diverzifikace portfolia`,
      `• Profil portfolia: ${riskProfile}`,
      `• Vážená Beta vs. S&P 500: ${beta.toFixed(2)}`,
      `• Vážené RSI-14: ${rsi.toFixed(1)} (${rsiLabel})`,
      `• Odhadovaná roční volatilita: ${volatility.toFixed(1)} %`,
      `• Rozložení tříd aktiv: ${Object.entries(byClass).map(([k, v]) => `${CLASS_LABELS[k]} ${v.toFixed(1)} %`).join(" | ")}`,
    ];
    if (warnings.length > 0) {
      lines.push("", "Upozornění poradce:");
      warnings.forEach((w) => lines.push(`  ${w}`));
    } else {
      lines.push("", "✅ Diverzifikace je dobře vyvážená bez výrazné koncentrace.");
    }

    outputResult(
      {
        command: "risk",
        riskProfile,
        beta: Number(beta.toFixed(2)),
        rsi14: Number(rsi.toFixed(1)),
        rsiLabel,
        volatilityPct: Number(volatility.toFixed(1)),
        byClass,
        bySector,
        warnings,
      },
      lines,
      flags.json
    );
    return;
  }

  if (cmd === "dca") {
    const initialInput = Number(flags.initial ?? (currency === "CZK" ? 50000 : 2000));
    const monthlyInput = Number(flags.monthly ?? (currency === "CZK" ? 5000 : 200));
    const years = Math.max(1, Math.min(40, Number(flags.years ?? 10)));
    const annualRatePct = Number(flags.rate ?? 11);
    const inflationPct = Number(flags.inflation ?? 2.5);

    const monthlyRate = annualRatePct / 100 / 12;
    let balance = initialInput;
    let contributed = initialInput;

    for (let m = 0; m < years * 12; m++) {
      balance = (balance + monthlyInput) * (1 + monthlyRate);
      contributed += monthlyInput;
    }

    const nominalProfit = balance - contributed;
    const realValue = balance / Math.pow(1 + inflationPct / 100, years);
    const profitPct = contributed > 0 ? (nominalProfit / contributed) * 100 : 0;
    const fmtLocal = (v) =>
      currency === "CZK"
        ? `${Math.round(v).toLocaleString("cs-CZ")} Kč`
        : `$${Math.round(v).toLocaleString("en-US")}`;

    outputResult(
      {
        command: "dca",
        currency,
        initial: initialInput,
        monthly: monthlyInput,
        years,
        annualRatePct,
        inflationPct,
        totalContributed: Math.round(contributed),
        nominalValue: Math.round(balance),
        compoundProfit: Math.round(nominalProfit),
        profitPct: Number(profitPct.toFixed(1)),
        realValueAfterInflation: Math.round(realValue),
      },
      [
        `🧮 DCA & Kalkulačka složeného úročení (${currency})`,
        `• Počáteční částka: ${fmtLocal(initialInput)} | Měsíčně (DCA): ${fmtLocal(monthlyInput)}`,
        `• Horizont: ${years} let | Očekávaný výnos: ${annualRatePct} % p.a. | Inflace: ${inflationPct} % p.a.`,
        `• Celkem vloženo z kapsy: ${fmtLocal(contributed)}`,
        `• Zisk ze složeného úročení: +${fmtLocal(nominalProfit)} (+${profitPct.toFixed(1)} %)`,
        `• Konečná nominální hodnota: ${fmtLocal(balance)}`,
        `• Reálná hodnota (v dnešní kupní síle po inflaci): ${fmtLocal(realValue)}`,
      ],
      flags.json
    );
    return;
  }

  if (cmd === "compare") {
    const syms = (positional[0] || "VWCE,SXR8,VOO")
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
      .slice(0, 3);

    const compared = syms
      .map((sym) => {
        const raw = CATALOG.find((a) => a.symbol === sym);
        return raw ? evaluateAsset(raw, flags.prices[sym]) : null;
      })
      .filter(Boolean);

    if (compared.length < 2) {
      throw new Error("Zadej alespoň 2 platné tickery oddělené čárkou, např. VWCE,SXR8,VOO.");
    }

    const bestOverall = [...compared].sort((a, b) => b.apexScore - a.apexScore)[0];
    const bestUpside = [...compared].sort((a, b) => b.upsidePct - a.upsidePct)[0];
    const safest = [...compared].sort((a, b) => a.beta - b.beta)[0];

    const lines = [
      `⚖️ Porovnání aktiv vedle sebe (${compared.map((c) => c.symbol).join(" vs. ")})`,
      ...compared.map(
        (c) =>
          `• ${c.symbol} (${c.name}): Skóre ${c.apexScore}/100 | ${c.verdict} | Cena ${fmtMoney(c.price, currency, fx)} | 12M potenciál ${c.upsidePct >= 0 ? "+" : ""}${c.upsidePct} % | Beta ${c.beta} | Zóna: ${c.zone}`
      ),
      "",
      `🏆 Doporučení poradce:`,
      `  - Nejvyšší celkové Apex Skóre: ${bestOverall.symbol} (${bestOverall.apexScore}/100)`,
      `  - Nejvyšší růstový potenciál (12M): ${bestUpside.symbol} (+${bestUpside.upsidePct} %)`,
      `  - Nejbezpečnější volba (nejnižší Beta): ${safest.symbol} (Beta ${safest.beta})`,
    ];

    outputResult(
      {
        command: "compare",
        currency,
        usdToCzk: fx,
        compared,
        winners: {
          bestOverall: bestOverall.symbol,
          bestUpside: bestUpside.symbol,
          safest: safest.symbol,
        },
      },
      lines,
      flags.json
    );
    return;
  }

  if (cmd === "briefing") {
    const evaluated = CATALOG.map((a) => evaluateAsset(a, flags.prices[a.symbol]));
    const buyZone = evaluated
      .filter((a) => a.zone.startsWith("Ve slevě"))
      .sort((a, b) => b.apexScore - a.apexScore)
      .slice(0, 6);
    const topSignals = [...evaluated]
      .sort((a, b) => b.apexScore - a.apexScore)
      .slice(0, 5);
    const overheated = evaluated.filter((a) => a.zone.startsWith("Přehřáté"));

    const lines = [
      `📰 Automatický tržní briefing Apex AI (USD/CZK: ${fx}, zdroj: ${fxInfo.source})`,
      "",
      `🔥 TOP 5 nejsilnějších signálů dne:`,
      ...topSignals.map(
        (a, i) =>
          `  ${i + 1}. ${a.symbol} (${a.name}) — ${a.verdict} (${a.apexScore}/100), potenciál +${a.upsidePct} %, zóna: ${a.zone}`
      ),
      "",
      `🟢 Aktiva ve výhodné nákupní zóně ("Ve slevě"):`,
      ...(buyZone.length
        ? buyZone.map(
            (a) =>
              `  • ${a.symbol}: ${fmtMoney(a.price, currency, fx)} (ideální vstup pod ${fmtMoney(a.buyBelow, currency, fx)})`
          )
        : ["  • Aktuálně žádné aktivum není hluboko pod ideální hranicí."]),
      "",
      `🔴 Přehřátá aktiva (raději vyčkat):`,
      ...(overheated.length
        ? overheated.map((a) => `  • ${a.symbol} (${a.name}) — RSI-14: ${a.rsi}, verdikt: ${a.verdict}`)
        : ["  • Žádné aktivum není aktuálně v přehřáté zóně."]),
    ];

    outputResult(
      {
        command: "briefing",
        currency,
        usdToCzk: fx,
        fxSource: fxInfo.source,
        topSignals,
        buyZone,
        overheated,
      },
      lines,
      flags.json
    );
    return;
  }

  outputResult(
    {
      command: "help",
      availableCommands: ["fx", "score <TICKER>", "risk <TICKER:PCT,...>", "dca", "compare <T1,T2,T3>", "briefing"],
    },
    [
      "Apex Investment — AI Investiční Poradce CLI (7 modulů)",
      "Příkazy:",
      "  fx                                  - Živý kurz USD/CZK",
      "  score <TICKER> [--currency CZK|USD] - Apex Score (0-100), verdikt a cenová zóna",
      "  risk <T1:W1,T2:W2,...>              - Beta, RSI-14, volatilita a varování koncentrace",
      "  dca --initial N --monthly N --years N --rate N --inflation N --currency CZK|USD",
      "  compare <T1,T2[,T3]>                - Porovnání 2–3 aktiv vedle sebe",
      "  briefing [--currency CZK|USD]       - Souhrn výhodných nákupních zón a signálů",
      "Volitelné přepínače: --json, --price TICKER=PRICE, --fx KURZ",
    ],
    flags.json
  );
}

run().catch((err) => {
  console.error(`Chyba: ${err.message}`);
  console.error("\n" + DISCLAIMER);
  process.exit(1);
});
