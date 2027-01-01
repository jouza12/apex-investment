import {
  AdvisorRating,
  Asset,
  AssetClass,
  CandlePoint,
  MarketAlert,
  RiskLevel,
  Timeframe,
} from "@/types/investment";

function generateCandles(
  basePrice: number,
  volatility: number,
  trend: number,
  seedOffset = 1,
  count = 30
): CandlePoint[] {
  const candles: CandlePoint[] = [];
  let current = basePrice * (1 - trend * 0.55);
  const now = new Date();

  let seed = Math.max(17, Math.round(basePrice * 13.7 + seedOffset * 97));
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const label = `${d.getDate()}.${d.getMonth() + 1}.`;

    const open = current;
    const drift = (trend / count) * basePrice;
    const delta = (rand() - 0.46) * volatility * current + drift;
    const close = Math.max(open * 0.5, i === 0 ? basePrice : open + delta);
    const high = Math.max(open, close) * (1 + rand() * volatility * 0.6);
    const low = Math.min(open, close) * (1 - rand() * volatility * 0.6);
    const volume = Math.round((0.6 + rand() * 1.1) * 1_000_000);

    candles.push({
      date: label,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });
    current = close;
  }
  return candles;
}

interface RawAssetSeed {
  id: string;
  symbol: string;
  name: string;
  assetClass: AssetClass;
  price: number;
  change24h: number;
  marketCap: number;
  volume24h: number;
  peRatio: number | null;
  high52w: number;
  low52w: number;
  stability?: number;
  location?: string;
  yieldApy?: number;
  description: string;
  accentColor: string;
  rating: AdvisorRating;
  apexScore: number;
  targetPrice: number;
  riskLevel: RiskLevel;
  horizon: string;
  advisorSummary: string;
  bullReasons: string[];
  riskFactors: string[];
  vol: number;
  trend: number;
}

function buildAsset(raw: RawAssetSeed, idx: number): Asset {
  const candles = generateCandles(raw.price, raw.vol, raw.trend, idx + 1);
  return {
    id: raw.id,
    symbol: raw.symbol,
    name: raw.name,
    assetClass: raw.assetClass,
    price: raw.price,
    change24h: raw.change24h,
    marketCap: raw.marketCap,
    volume24h: raw.volume24h,
    peRatio: raw.peRatio,
    high52w: raw.high52w,
    low52w: raw.low52w,
    stability: raw.stability,
    location: raw.location,
    yieldApy: raw.yieldApy,
    description: raw.description,
    sparkline: candles.slice(-14).map((c) => c.close),
    candles,
    accentColor: raw.accentColor,
    rating: raw.rating,
    apexScore: raw.apexScore,
    targetPrice: raw.targetPrice,
    riskLevel: raw.riskLevel,
    horizon: raw.horizon,
    advisorSummary: raw.advisorSummary,
    bullReasons: raw.bullReasons,
    riskFactors: raw.riskFactors,
  };
}

const RAW_ASSETS: RawAssetSeed[] = [
  // ==================== AKCIE (10) ====================
  {
    id: "nvda",
    symbol: "NVDA",
    name: "NVIDIA Corp.",
    assetClass: "stocks",
    price: 128.4,
    change24h: 3.5,
    marketCap: 3_150_000_000_000,
    volume24h: 218_500_000,
    peRatio: 52.8,
    high52w: 149.7,
    low52w: 75.6,
    description:
      "Klíčový dodavatel GPU čipů a výpočetní infrastruktury pro umělou inteligenci, datová centra a autonomní systémy.",
    accentColor: "#22C55E",
    rating: "STRONG_BUY",
    apexScore: 95,
    targetPrice: 162.0,
    riskLevel: "Vyšší",
    horizon: "1–3 roky",
    advisorSummary:
      "Jednička mezi růstovými akciemi. Poptávka po AI infrastruktuře stále převyšuje nabídku a marže zůstávají rekordní.",
    bullReasons: [
      "Dominantní podíl (>80 %) na trhu akcelerátorů pro AI datová centra.",
      "Silný růst tržeb i čistého zisku s vysokou viditelností objednávek.",
      "Korekce z 52týdenního maxima nabízí atraktivní vstupní bod.",
    ],
    riskFactors: [
      "Vyšší ocenění (P/E 52,8x) zvyšuje citlivost na zpomalení růstu.",
      "Rostoucí konkurence vlastních čipů od hyperscalerů.",
    ],
    vol: 0.036,
    trend: 0.24,
  },
  {
    id: "msft",
    symbol: "MSFT",
    name: "Microsoft Corp.",
    assetClass: "stocks",
    price: 428.9,
    change24h: -0.6,
    marketCap: 3_190_000_000_000,
    volume24h: 19_400_000,
    peRatio: 34.6,
    high52w: 468.3,
    low52w: 366.5,
    description:
      "Technologický gigant dominující podnikovému cloudu Azure, produktivitě Microsoft 365 a nasazení podnikové AI.",
    accentColor: "#3B82F6",
    rating: "STRONG_BUY",
    apexScore: 90,
    targetPrice: 495.0,
    riskLevel: "Nízké",
    horizon: "3–5 let",
    advisorSummary:
      "Mírný pokles představuje skvělou příležitost pro dlouhodobé investory. Nejkvalitnější bilance v technologickém sektoru.",
    bullReasons: [
      "Rostoucí příjmy z cloudu Azure a podnikového předplatného AI Copilot.",
      "Nejvyšší kreditní rating AAA a stabilní zpětné odkupy akcií.",
    ],
    riskFactors: [
      "Vysoké kapitálové výdaje (CapEx) na výstavbu datových center.",
    ],
    vol: 0.019,
    trend: 0.09,
  },
  {
    id: "tsm",
    symbol: "TSM",
    name: "Taiwan Semiconductor (TSMC)",
    assetClass: "stocks",
    price: 196.2,
    change24h: 2.4,
    marketCap: 1_018_000_000_000,
    volume24h: 14_800_000,
    peRatio: 28.4,
    high52w: 212.6,
    low52w: 125.8,
    yieldApy: 1.4,
    description:
      "Největší světový smluvní výrobce nejpokročilejších polovodičů pro Apple, NVIDIA, AMD a Qualcomm.",
    accentColor: "#0EA5E9",
    rating: "STRONG_BUY",
    apexScore: 91,
    targetPrice: 238.0,
    riskLevel: "Střední",
    horizon: "2–5 let",
    advisorSummary:
      "Faktický monopol na výrobu 3nm a 2nm čipů. Rozumnější ocenění než NVIDIA při přímém profitu z celého AI boomu.",
    bullReasons: [
      "Vyrábí čipy pro všechny klíčové hráče v AI i mobilních zařízeních.",
      "Expanze nových továren v USA, Japonsku a Německu snižuje regionální riziko.",
    ],
    riskFactors: [
      "Geopolitické napětí v oblasti Tchaj-wanu.",
    ],
    vol: 0.028,
    trend: 0.19,
  },
  {
    id: "amzn",
    symbol: "AMZN",
    name: "Amazon.com Inc.",
    assetClass: "stocks",
    price: 214.8,
    change24h: 1.9,
    marketCap: 2_250_000_000_000,
    volume24h: 36_200_000,
    peRatio: 42.1,
    high52w: 233.0,
    low52w: 151.6,
    description:
      "Globální lídr v e-commerce, cloudové infrastruktuře AWS a rychle rostoucí digitální reklamě.",
    accentColor: "#F97316",
    rating: "BUY",
    apexScore: 88,
    targetPrice: 255.0,
    riskLevel: "Střední",
    horizon: "3–5 let",
    advisorSummary:
      "Rostoucí marže v AWS a reklamním byznysu výrazně zvyšují volné cash flow. Silná dlouhodobá pozice.",
    bullReasons: [
      "AWS je jedničkou na světovém cloudovém trhu s rostoucí poptávkou po AI.",
      "Automatizace logistiky výrazně zlepšila ziskovost maloobchodu.",
    ],
    riskFactors: [
      "Citlivost spotřebitelských výdajů na případné zpomalení ekonomiky.",
    ],
    vol: 0.024,
    trend: 0.14,
  },
  {
    id: "googl",
    symbol: "GOOGL",
    name: "Alphabet Inc. (Google)",
    assetClass: "stocks",
    price: 186.4,
    change24h: 1.2,
    marketCap: 2_290_000_000_000,
    volume24h: 22_900_000,
    peRatio: 23.5,
    high52w: 201.4,
    low52w: 138.2,
    yieldApy: 0.45,
    description:
      "Mateřská společnost Googlu, YouTube, Google Cloud a výzkumné divize Google DeepMind.",
    accentColor: "#2563EB",
    rating: "BUY",
    apexScore: 87,
    targetPrice: 222.0,
    riskLevel: "Nízké",
    horizon: "3–5 let",
    advisorSummary:
      "Nejnižší ocenění (P/E 23,5x) mezi velkými technologickými giganty při silném růstu Google Cloud a YouTube.",
    bullReasons: [
      "Atraktivní poměr ceny k zisku oproti zbytku Big Tech sektoru.",
      "Vlastní AI infrastruktura (TPU čipy) snižuje náklady na provoz AI.",
    ],
    riskFactors: [
      "Antimonopolní řízení v USA a EU.",
    ],
    vol: 0.021,
    trend: 0.11,
  },
  {
    id: "asml",
    symbol: "ASML",
    name: "ASML Holding N.V.",
    assetClass: "stocks",
    price: 742.0,
    change24h: 1.6,
    marketCap: 294_000_000_000,
    volume24h: 1_850_000,
    peRatio: 36.2,
    high52w: 1098.0,
    low52w: 645.0,
    yieldApy: 0.9,
    description:
      "Nizozemský technologický klenot a jediný výrobce EUV litografických strojů na světě nutných pro moderní čipy.",
    accentColor: "#6366F1",
    rating: "BUY",
    apexScore: 86,
    targetPrice: 910.0,
    riskLevel: "Střední",
    horizon: "3–5 let",
    advisorSummary:
      "Jedna z nejlepších evropských technologických akcií. Po hlubší korekci nabízí vysoký dlouhodobý potenciál.",
    bullReasons: [
      "100% globální monopol na EUV litografii bez reálné konkurence.",
      "Výborná geografická diverzifikace mimo americký trh (EUR expozice).",
    ],
    riskFactors: [
      "Exportní omezení směrem do Číny mohou krátkodobě kolísat s objednávkami.",
    ],
    vol: 0.031,
    trend: 0.12,
  },
  {
    id: "lly",
    symbol: "LLY",
    name: "Eli Lilly & Co.",
    assetClass: "stocks",
    price: 812.5,
    change24h: 1.1,
    marketCap: 772_000_000_000,
    volume24h: 3_120_000,
    peRatio: 64.0,
    high52w: 972.5,
    low52w: 685.0,
    yieldApy: 0.7,
    description:
      "Největší farmaceutická společnost světa, lídr v léčbě obezity, diabetu (GLP-1) a Alzheimerovy choroby.",
    accentColor: "#EC4899",
    rating: "BUY",
    apexScore: 84,
    targetPrice: 960.0,
    riskLevel: "Střední",
    horizon: "3–5 let",
    advisorSummary:
      "Skvělá sektorová diverzifikace do zdravotnictví. Poptávka po lécích GLP-1 vytváří mnohaletý růstový cyklus.",
    bullReasons: [
      "Silné patentové portfolio a obrovský globální trh léků na obezitu.",
      "Defenzivní zdravotnický sektor s růstovou dynamikou technologií.",
    ],
    riskFactors: [
      "Vysoké ocenění vyžaduje udržení rychlého růstu výroby.",
    ],
    vol: 0.025,
    trend: 0.13,
  },
  {
    id: "cez",
    symbol: "CEZ",
    name: "ČEZ, a. s. (Pražská burza)",
    assetClass: "stocks",
    price: 41.8, // ~980 CZK
    change24h: 0.7,
    marketCap: 22_400_000_000,
    volume24h: 640_000,
    peRatio: 15.2,
    high52w: 45.1,
    low52w: 35.4,
    yieldApy: 5.4,
    description:
      "Největší energetická skupina ve střední Evropě a vlajková dividendová akcie na Burze cenných papírů Praha.",
    accentColor: "#EA580C",
    rating: "BUY",
    apexScore: 83,
    targetPrice: 48.5,
    riskLevel: "Nízké",
    horizon: "2–5 let",
    advisorSummary:
      "Výborná česká dividendová akcie (výnos ~5,4 % p.a.) bez měnového rizika pro korunové investory.",
    bullReasons: [
      "Atraktivní pravidelná dividenda a silná výroba z jaderných elektráren.",
      "Konec mimořádné daně (windfall tax) výrazně zlepšuje čistý zisk.",
    ],
    riskFactors: [
      "Politické a regulatorní vlivy ze strany majoritního vlastníka (státu).",
    ],
    vol: 0.015,
    trend: 0.08,
  },
  {
    id: "jpm",
    symbol: "JPM",
    name: "JPMorgan Chase & Co.",
    assetClass: "stocks",
    price: 238.6,
    change24h: 0.5,
    marketCap: 678_000_000_000,
    volume24h: 8_900_000,
    peRatio: 13.4,
    high52w: 254.0,
    low52w: 168.0,
    yieldApy: 2.1,
    description:
      "Největší a kapitálově nejsilnější americká banka s globálním investičním i retailovým bankovnictvím.",
    accentColor: "#1D4ED8",
    rating: "HOLD",
    apexScore: 76,
    targetPrice: 258.0,
    riskLevel: "Nízké",
    horizon: "3–5 let",
    advisorSummary:
      "Nejkvalitnější finanční instituce pro stabilizaci portfolia a dividendu 2,1 %, po silném růstu spíše na držení.",
    bullReasons: [
      "Nízké ocenění P/E 13,4x a stabilní dividendový výnos.",
      "Výborná diverzifikace mimo technologický sektor.",
    ],
    riskFactors: [
      "Pokles úrokových sazeb může mírně snížit čisté úrokové marže.",
    ],
    vol: 0.017,
    trend: 0.07,
  },
  {
    id: "tsla",
    symbol: "TSLA",
    name: "Tesla, Inc.",
    assetClass: "stocks",
    price: 382.5,
    change24h: 3.1,
    marketCap: 1_220_000_000_000,
    volume24h: 86_400_000,
    peRatio: 98.4,
    high52w: 448.0,
    low52w: 138.8,
    description:
      "Globální lídr v elektromobilitě, bateriových úložištích energie (Megapack), autonomním řízení a robotice Optimus.",
    accentColor: "#EF4444",
    rating: "HOLD",
    apexScore: 76,
    targetPrice: 410.0,
    riskLevel: "Vyšší",
    horizon: "3–5 let",
    advisorSummary:
      "Obrovský technologický potenciál v autonomním řízení a energetice, ale extrémní ocenění (P/E 98x) znamená vysokou volatilitu.",
    bullReasons: [
      "Rychle rostoucí divize bateriových úložišť a vedení v autonomní jízdě.",
      "Silná globální značka s vysokou loajalitou zákazníků.",
    ],
    riskFactors: [
      "Vysoké ocenění a silná cenová konkurence čínských elektromobilů.",
    ],
    vol: 0.048,
    trend: 0.17,
  },
  {
    id: "meta",
    symbol: "META",
    name: "Meta Platforms (Facebook)",
    assetClass: "stocks",
    price: 612.0,
    change24h: 2.0,
    marketCap: 1_550_000_000_000,
    volume24h: 14_200_000,
    peRatio: 27.9,
    high52w: 638.0,
    low52w: 382.0,
    yieldApy: 0.35,
    description:
      "Provozovatel platforem Facebook, Instagram, WhatsApp a vývojář open-source AI modelů Llama s více než 3,2 miliardami uživatelů denně.",
    accentColor: "#0284C7",
    rating: "STRONG_BUY",
    apexScore: 90,
    targetPrice: 715.0,
    riskLevel: "Střední",
    horizon: "2–5 let",
    advisorSummary:
      "AI cílení reklamy výrazně zvyšuje zisky na Instagramu i Facebooku při stále velmi rozumném ocenění (P/E 27,9x).",
    bullReasons: [
      "Dosah na 3,2 miliardy lidí denně s mimořádnou ziskovou marží.",
      "Monetizace WhatsApp Business a AI doporučovacích algoritmů.",
    ],
    riskFactors: [
      "Vysoké investice do divize Reality Labs a regulatorní tlak v EU.",
    ],
    vol: 0.027,
    trend: 0.16,
  },
  {
    id: "brkb",
    symbol: "BRK.B",
    name: "Berkshire Hathaway (W. Buffett)",
    assetClass: "stocks",
    price: 468.2,
    change24h: 0.65,
    marketCap: 1_012_000_000_000,
    volume24h: 4_100_000,
    peRatio: 21.8,
    high52w: 491.5,
    low52w: 356.0,
    description:
      "Legendární konglomerát Warrena Buffetta vlastnící pojišťovny, železnice, energetiku a masivní podíly v blue-chip firmách.",
    accentColor: "#1E3A8A",
    rating: "STRONG_BUY",
    apexScore: 89,
    targetPrice: 530.0,
    riskLevel: "Nízké",
    horizon: "5+ let",
    advisorSummary:
      "Jedna z nejbezpečnějších akcií světa. Rekordní hotovostní rezerva dává firmě sílu nakupovat levně při jakémkoliv poklesu trhů.",
    bullReasons: [
      "Obrovská diverzifikace napříč reálnou ekonomikou (pojišťovnictví, energie, doprava).",
      "Mimořádná odolnost během ekonomických recesí.",
    ],
    riskFactors: [
      "Nevyplácí dividendu — veškerý zisk reinvestuje interně.",
    ],
    vol: 0.012,
    trend: 0.09,
  },
  {
    id: "visa",
    symbol: "V",
    name: "Visa Inc.",
    assetClass: "stocks",
    price: 316.4,
    change24h: 0.8,
    marketCap: 632_000_000_000,
    volume24h: 6_300_000,
    peRatio: 30.4,
    high52w: 324.8,
    low52w: 252.7,
    yieldApy: 0.75,
    description:
      "Největší světová platební síť zpracovávající miliardy bezhotovostních transakcí denně s provozní marží přes 65 %.",
    accentColor: "#1D4ED8",
    rating: "BUY",
    apexScore: 87,
    targetPrice: 365.0,
    riskLevel: "Nízké",
    horizon: "3–10 let",
    advisorSummary:
      "Téměř dokonalý obchodní model vybírající malý poplatek z každé platby kartou po celém světě. Přirozená ochrana proti inflaci.",
    bullReasons: [
      "Provozní marže přes 65 % a nulové úvěrové riziko (nepůjčuje peníze).",
      "Globální přechod od hotovosti k digitálním platbám stále pokračuje.",
    ],
    riskFactors: [
      "Regulatorní tlak na snižování karetních poplatků v USA a EU.",
    ],
    vol: 0.014,
    trend: 0.09,
  },
  {
    id: "nflx",
    symbol: "NFLX",
    name: "Netflix, Inc.",
    assetClass: "stocks",
    price: 894.0,
    change24h: 1.55,
    marketCap: 384_000_000_000,
    volume24h: 3_900_000,
    peRatio: 44.2,
    high52w: 941.0,
    low52w: 478.0,
    description:
      "Největší placená streamovací platforma na světě s více než 280 miliony předplatitelů, živými sporty a reklamním tarifem.",
    accentColor: "#DC2626",
    rating: "BUY",
    apexScore: 84,
    targetPrice: 1020.0,
    riskLevel: "Střední",
    horizon: "2–5 let",
    advisorSummary:
      "Jasný vítěz streamovacích válek. Reklamní tarif a živé sportovní přenosy otevírají další vlnu růstu příjmů.",
    bullReasons: [
      "Silná cenotvorba a rostoucí volné cash flow přes 6 miliard USD ročně.",
      "Expanze do živých sportovních událostí a her.",
    ],
    riskFactors: [
      "Vyšší ocenění po silném ročním růstu vyžaduje další přírůstek předplatitelů.",
    ],
    vol: 0.025,
    trend: 0.15,
  },
  {
    id: "amd",
    symbol: "AMD",
    name: "Advanced Micro Devices (AMD)",
    assetClass: "stocks",
    price: 138.6,
    change24h: 2.3,
    marketCap: 224_000_000_000,
    volume24h: 42_500_000,
    peRatio: 41.5,
    high52w: 227.3,
    low52w: 118.4,
    description:
      "Přední vývojář procesorů Ryzen, serverových čipů EPYC a AI akcelerátorů Instinct — hlavní vyzyvatel NVIDIA a Intelu.",
    accentColor: "#0F766E",
    rating: "BUY",
    apexScore: 85,
    targetPrice: 178.0,
    riskLevel: "Vyšší",
    horizon: "2–4 roky",
    advisorSummary:
      "Po hluboké korekci z maxima ($227) nabízí velmi atraktivní vstupní cenu s rostoucím podílem v serverových a AI čipech.",
    bullReasons: [
      "Rychle bere podíl Intelu v datových centrech díky procesorům EPYC.",
      "Druhý nejsilnější dodavatel AI GPU akcelerátorů pro cloudové giganty.",
    ],
    riskFactors: [
      "Silná technologická dominance NVIDIA v softwarovém ekosystému CUDA.",
    ],
    vol: 0.037,
    trend: 0.13,
  },
  {
    id: "ko",
    symbol: "KO",
    name: "The Coca-Cola Company",
    assetClass: "stocks",
    price: 63.8,
    change24h: 0.3,
    marketCap: 275_000_000_000,
    volume24h: 13_400_000,
    peRatio: 23.8,
    high52w: 73.5,
    low52w: 57.9,
    yieldApy: 3.1,
    description:
      "Nejslavnější nápojová značka světa a dividendový král zvyšující dividendu nepřetržitě již více než 62 let.",
    accentColor: "#B91C1C",
    rating: "BUY",
    apexScore: 82,
    targetPrice: 72.0,
    riskLevel: "Nízké",
    horizon: "5+ let",
    advisorSummary:
      "Klasická defenzivní jistota s 3,1 % dividendou, která spolehlivě drží hodnotu i v turbulentních letech.",
    bullReasons: [
      "Přes 62 let nepřetržitého zvyšování dividendy bez jediného výpadku.",
      "Celosvětová distribuční síť a silná schopnost přenášet inflaci do cen.",
    ],
    riskFactors: [
      "Pomalejší růst objemu prodejů oproti technologickým akciím.",
    ],
    vol: 0.009,
    trend: 0.05,
  },
  {
    id: "mcd",
    symbol: "MCD",
    name: "McDonald's Corp.",
    assetClass: "stocks",
    price: 294.5,
    change24h: 0.4,
    marketCap: 211_000_000_000,
    volume24h: 3_200_000,
    peRatio: 24.9,
    high52w: 317.9,
    low52w: 243.5,
    yieldApy: 2.4,
    description:
      "Největší světový řetězec rychlého občerstvení fungující na vysoce ziskovém franšízovém a nemovitostním modelu.",
    accentColor: "#CA8A04",
    rating: "HOLD",
    apexScore: 77,
    targetPrice: 320.0,
    riskLevel: "Nízké",
    horizon: "5+ let",
    advisorSummary:
      "Stabilní dividendový aristokrat s příjmy z nájmů od franšízantů. Vhodné jako defenzivní složka portfolia.",
    bullReasons: [
      "Vlastní nemovitosti na nejlepších lokalitách po celém světě.",
      "Pravidelně rostoucí dividenda 2,4 % ročně a vysoké marže.",
    ],
    riskFactors: [
      "Citlivost na cenovou politiku u nízkopříjmových zákazníků.",
    ],
    vol: 0.011,
    trend: 0.06,
  },
  {
    id: "komb",
    symbol: "KOMB",
    name: "Komerční banka (Pražská burza)",
    assetClass: "stocks",
    price: 36.2, // ~849 CZK
    change24h: 0.55,
    marketCap: 6_880_000_000,
    volume24h: 290_000,
    peRatio: 10.6,
    high52w: 38.9,
    low52w: 30.8,
    yieldApy: 8.2,
    description:
      "Jedna ze tří největších českých bank a vyhledávaný dividendový titul na pražské burze s vysokým výplatním poměrem.",
    accentColor: "#E11D48",
    rating: "BUY",
    apexScore: 84,
    targetPrice: 41.5,
    riskLevel: "Nízké",
    horizon: "2–5 let",
    advisorSummary:
      "Atraktivní česká dividendová akcie s dividendovým výnosem kolem 8,2 % ročně a nízkým P/E 10,6x bez měnového rizika.",
    bullReasons: [
      "Štědrá dividenda vyplácená v českých korunách.",
      "Silná kapitálová přiměřenost a dokončená digitální transformace banky.",
    ],
    riskFactors: [
      "Závislost ziskovosti na vývoji úrokových sazeb ČNB a české ekonomiky.",
    ],
    vol: 0.013,
    trend: 0.07,
  },
  {
    id: "aapl",
    symbol: "AAPL",
    name: "Apple Inc.",
    assetClass: "stocks",
    price: 194.5,
    change24h: 1.8,
    marketCap: 2_980_000_000_000,
    volume24h: 54_200_000,
    peRatio: 31.2,
    high52w: 237.2,
    low52w: 164.1,
    yieldApy: 0.5,
    description:
      "Globální lídr v oblasti spotřební elektroniky, softwarového ekosystému a digitálních služeb s mimořádným cash flow.",
    accentColor: "#64748B",
    rating: "HOLD",
    apexScore: 74,
    targetPrice: 212.0,
    riskLevel: "Nízké",
    horizon: "3–5 let",
    advisorSummary:
      "Velmi kvalitní defenzivní akcie, aktuálně však férově oceněná. Pokud ji držíš, drž; nové peníze lépe zhodnotí NVDA nebo VWCE.",
    bullReasons: [
      "Extrémní loajalita zákazníků a rostoucí marže ze služeb.",
      "Masivní volné cash flow a pravidelný zpětný odkup akcií.",
    ],
    riskFactors: [
      "Pomalejší růst prodejů hardwaru na nasycených trzích.",
    ],
    vol: 0.021,
    trend: 0.08,
  },

  // ==================== ETF FONDY (7) ====================
  {
    id: "eunl",
    symbol: "EUNL",
    name: "iShares Core MSCI World UCITS",
    assetClass: "etf",
    price: 108.5,
    change24h: 0.82,
    marketCap: 88_000_000_000,
    volume24h: 3_600_000,
    peRatio: 21.4,
    high52w: 114.8,
    low52w: 87.2,
    description:
      "Nejznámější evropské světové ETF pokrývající ~1 400 největších firem ze 23 vyspělých zemí (USA, Evropa, Japonsko, Kanada, Austrálie).",
    accentColor: "#0891B2",
    rating: "STRONG_BUY",
    apexScore: 93,
    targetPrice: 126.0,
    riskLevel: "Nízké",
    horizon: "5+ let",
    advisorSummary:
      "Klasika pro evropské investory. Čistá expozice na vyspělé ekonomiky světa s poplatkem 0,20 % a akumulací dividend.",
    bullReasons: [
      "Bez rizika rozvíjejících se trhů, pouze 23 nejstabilnějších ekonomik světa.",
      "Obrovská velikost fondu (88 mld. USD) a daňová efektivita v ČR.",
    ],
    riskFactors: [
      "Cca 70 % tvoří americké firmy — pro větší podíl Asie doplnit o EIMI.",
    ],
    vol: 0.011,
    trend: 0.09,
  },
  {
    id: "vwce",
    symbol: "VWCE",
    name: "Vanguard FTSE All-World UCITS",
    assetClass: "etf",
    price: 138.4,
    change24h: 0.85,
    marketCap: 34_500_000_000,
    volume24h: 2_400_000,
    peRatio: 20.6,
    high52w: 146.2,
    low52w: 112.4,
    yieldApy: 1.8,
    description:
      "Nejpopulárnější celosvětové akumulační ETF v Evropě — jedním nákupem vlastníš přes 3 600 firem z vyspělých i rozvíjejících se zemí.",
    accentColor: "#059669",
    rating: "STRONG_BUY",
    apexScore: 94,
    targetPrice: 162.0,
    riskLevel: "Nízké",
    horizon: "5+ let",
    advisorSummary:
      "Absolutní základ pro maximální diverzifikaci. Automaticky reinvestuje dividendy (daňově výhodné v ČR) a pokrývá celý svět.",
    bullReasons: [
      "Přes 3 600 firem z USA, Evropy, Japonska i rozvíjejících se trhů.",
      "Akumulační fond (UCITS) — ideální pro český 3letý daňový časový test.",
      "Nulová starost s výběrem vítězů, fond se sám rebalancuje.",
    ],
    riskFactors: [
      "Cca 60 % váhy tvoří americký trh, takže kopíruje globální cyklus.",
    ],
    vol: 0.011,
    trend: 0.09,
  },
  {
    id: "voo",
    symbol: "VOO",
    name: "S&P 500 ETF (Vanguard)",
    assetClass: "etf",
    price: 492.1,
    change24h: 0.9,
    marketCap: 540_000_000_000,
    volume24h: 4_850_000,
    peRatio: 24.1,
    high52w: 552.0,
    low52w: 432.0,
    yieldApy: 1.35,
    description:
      "Nízkonákladový indexový fond kopírující výkonnost 500 největších veřejně obchodovaných amerických společností.",
    accentColor: "#0EA5E9",
    rating: "STRONG_BUY",
    apexScore: 92,
    targetPrice: 565.0,
    riskLevel: "Nízké",
    horizon: "5+ let",
    advisorSummary:
      "Osvědčený pilíř portfolia s poplatkem pouhých 0,03 % ročně a dlouhodobým průměrným výnosem ~10 % ročně.",
    bullReasons: [
      "Extrémně nízký poplatek za správu (TER 0,03 %).",
      "Okamžitá diverzifikace do 500 nejsilnějších firem v USA.",
    ],
    riskFactors: [
      "Vysoká váha největších technologických firem v horní desítce indexu.",
    ],
    vol: 0.012,
    trend: 0.08,
  },
  {
    id: "sxr8",
    symbol: "SXR8",
    name: "iShares Core S&P 500 UCITS",
    assetClass: "etf",
    price: 598.0,
    change24h: 0.88,
    marketCap: 98_000_000_000,
    volume24h: 1_120_000,
    peRatio: 24.1,
    high52w: 625.0,
    low52w: 488.0,
    description:
      "Evropská akumulační verze fondu S&P 500 od BlackRock, obchodovaná v eurech na německé burze Xetra.",
    accentColor: "#0284C7",
    rating: "STRONG_BUY",
    apexScore: 91,
    targetPrice: 685.0,
    riskLevel: "Nízké",
    horizon: "5+ let",
    advisorSummary:
      "Pro české investory nejlepší cesta k S&P 500 díky evropské regulaci UCITS a automatické reinvestici dividend.",
    bullReasons: [
      "Akumulační ETF bez nutnosti danit čtvrtletní dividendy v ČR.",
      "Obrovská likvidita a poplatek TER jen 0,07 %.",
    ],
    riskFactors: [
      "Vyšší nominální cena 1 kusu (vhodné pro frakční nákupy).",
    ],
    vol: 0.012,
    trend: 0.08,
  },
  {
    id: "qqq",
    symbol: "QQQ",
    name: "Invesco QQQ Trust (Nasdaq-100)",
    assetClass: "etf",
    price: 514.6,
    change24h: 1.4,
    marketCap: 312_000_000_000,
    volume24h: 32_100_000,
    peRatio: 32.4,
    high52w: 538.0,
    low52w: 412.0,
    yieldApy: 0.62,
    description:
      "ETF zaměřený na index Nasdaq-100 s vysokou expozicí vůči technologickým a inovačním lídrům.",
    accentColor: "#2563EB",
    rating: "BUY",
    apexScore: 86,
    targetPrice: 590.0,
    riskLevel: "Střední",
    horizon: "3–5 let",
    advisorSummary:
      "Chytrý způsob, jak vsadit na růst AI a technologií bez rizika jediné konkrétní firmy.",
    bullReasons: [
      "Zahrnuje NVIDIA, Microsoft, Apple i Amazon v jediném ETF.",
      "Dlouhodobě překonává širší trh během inovačních cyklů.",
    ],
    riskFactors: [
      "Vyšší kolísavost při růstu výnosů státních dluhopisů.",
    ],
    vol: 0.016,
    trend: 0.11,
  },
  {
    id: "schd",
    symbol: "SCHD",
    name: "Schwab US Dividend Equity ETF",
    assetClass: "etf",
    price: 84.2,
    change24h: 0.4,
    marketCap: 66_000_000_000,
    volume24h: 9_400_000,
    peRatio: 16.8,
    high52w: 88.9,
    low52w: 73.1,
    yieldApy: 3.55,
    description:
      "Výběr 100 finančně nejzdravějších amerických firem s dlouholetou historií růstu dividend.",
    accentColor: "#0D9488",
    rating: "BUY",
    apexScore: 85,
    targetPrice: 95.0,
    riskLevel: "Nízké",
    horizon: "5+ let",
    advisorSummary:
      "Skvělý defenzivní protipól k technologickým akciím. Nabízí 3,55 % dividendový výnos a nízké P/E 16,8x.",
    bullReasons: [
      "Stabilní pasivní příjem a silná odolnost během poklesů trhu.",
      "Minimální překryv s drahými AI akciemi — výborná diverzifikace.",
    ],
    riskFactors: [
      "V obdobích prudkého růstu technologií roste pomaleji než Nasdaq.",
    ],
    vol: 0.01,
    trend: 0.06,
  },
  {
    id: "eimi",
    symbol: "EIMI",
    name: "iShares Core MSCI EM (Rozvíjející se trhy)",
    assetClass: "etf",
    price: 36.8,
    change24h: 1.1,
    marketCap: 24_800_000_000,
    volume24h: 5_200_000,
    peRatio: 13.9,
    high52w: 39.4,
    low52w: 29.8,
    description:
      "Široké ETF pokrývající Indii, Tchaj-wan, Jižní Koreu, Brazílii a další rychle rostoucí ekonomiky.",
    accentColor: "#14B8A6",
    rating: "BUY",
    apexScore: 81,
    targetPrice: 43.0,
    riskLevel: "Střední",
    horizon: "5+ let",
    advisorSummary:
      "Rozvíjející se trhy jsou historicky levné (P/E 13,9x). Skvělý doplněk (10–15 % portfolia) k americkým akciím.",
    bullReasons: [
      "Expozice na dynamický růst Indie a asijských polovodičů.",
      "Výrazně nižší valuace než u amerického trhu.",
    ],
    riskFactors: [
      "Vyšší měnová a politická volatilita v rozvíjejících se zemích.",
    ],
    vol: 0.018,
    trend: 0.09,
  },
  {
    id: "botz",
    symbol: "BOTZ",
    name: "Global X Robotics & AI ETF",
    assetClass: "etf",
    price: 34.6,
    change24h: 2.1,
    marketCap: 2_900_000_000,
    volume24h: 1_150_000,
    peRatio: 35.1,
    high52w: 37.8,
    low52w: 26.4,
    description:
      "Tematické ETF zaměřené na průmyslovou robotiku, automatizaci, chirurgické roboty a umělou inteligenci.",
    accentColor: "#06B6D4",
    rating: "BUY",
    apexScore: 82,
    targetPrice: 42.0,
    riskLevel: "Vyšší",
    horizon: "3–5 let",
    advisorSummary:
      "Silný strukturální trend stárnutí populace a automatizace továren dává robotice vysoký růstový potenciál.",
    bullReasons: [
      "Spojuje špičkové firmy z USA, Japonska (Keyence, Fanuc) i Švýcarska (ABB).",
      "Rostoucí investice do humanoidní a průmyslové robotiky.",
    ],
    riskFactors: [
      "Užší tematické zaměření a vyšší poplatek (TER 0,68 %).",
    ],
    vol: 0.025,
    trend: 0.14,
  },

  // ==================== ANTIGRAVITY & NEMOVITOSTI (4) ====================
  {
    id: "aero-tower",
    symbol: "AERO",
    name: "Aero-Tower Alpha",
    assetClass: "antigravity",
    price: 4201.0,
    change24h: 14.8,
    marketCap: 840_200_000,
    volume24h: 24_800_000,
    peRatio: 18.4,
    high52w: 4380.0,
    low52w: 3120.0,
    stability: 99.8,
    location: "Orbital Zone 4 · Frakční nemovitost",
    yieldApy: 11.4,
    description:
      "Vlajková frakční nemovitost v programu Antigravity Architecture. Nabízí stabilní výnos z pronájmu prémiových technologických modulů se stabilitou 99,8 %.",
    accentColor: "#10B981",
    rating: "STRONG_BUY",
    apexScore: 93,
    targetPrice: 4950.0,
    riskLevel: "Střední",
    horizon: "2–5 let",
    advisorSummary:
      "Mimořádný poměr výnosu a stability (99,8 %). Ideální pro investory hledající pravidelný pasivní výnos 11,4 % APY.",
    bullReasons: [
      "Stabilita obsazenosti 99,8 % s dlouhodobými korporátními nájemci.",
      "Roční výnos 11,4 % APY výrazně překonává klasické nemovitostní fondy.",
      "Nízká korelace s krátkodobými výkyvy kryptoměn.",
    ],
    riskFactors: [
      "Nižší likvidita než u největších indexových ETF.",
      "Citlivost na dlouhodobý vývoj úrokových sazeb.",
    ],
    vol: 0.018,
    trend: 0.16,
  },
  {
    id: "strato-ring",
    symbol: "STRB3",
    name: "Stratosphere Ring B-3",
    assetClass: "antigravity",
    price: 3200.0,
    change24h: 9.2,
    marketCap: 512_000_000,
    volume24h: 14_200_000,
    peRatio: 21.1,
    high52w: 3390.0,
    low52w: 2540.0,
    stability: 99.4,
    location: "Stratosférický prstenec B · Frakční podíl",
    yieldApy: 9.8,
    description:
      "Prstencová rezidenční a výzkumná platforma s vysokou obsazeností a dlouhodobými korporátními kontrakty.",
    accentColor: "#06B6D4",
    rating: "BUY",
    apexScore: 86,
    targetPrice: 3680.0,
    riskLevel: "Střední",
    horizon: "3–5 let",
    advisorSummary:
      "Solidní růstový potenciál kombinovaný s 9,8% ročním výnosem. Vhodný doplněk k Aero-Tower Alpha.",
    bullReasons: [
      "Stabilita 99,4 % a diverzifikované příjmy z výzkumných modulů.",
      "Pravidelná výplata výnosu bez nutnosti aktivní správy.",
    ],
    riskFactors: [
      "Mírně vyšší valuace oproti sektorovému průměru.",
    ],
    vol: 0.02,
    trend: 0.11,
  },
  {
    id: "cloud-citadel",
    symbol: "CLDC",
    name: "Cloud-Citadel Nexus",
    assetClass: "antigravity",
    price: 2150.0,
    change24h: 6.4,
    marketCap: 318_000_000,
    volume24h: 8_950_000,
    peRatio: 16.9,
    high52w: 2290.0,
    low52w: 1780.0,
    stability: 99.6,
    location: "Severní koridor · Datové centrum",
    yieldApy: 10.2,
    description:
      "Nízkoenergetický uzlový komplex pro AI výpočty a bezemisní datovou infrastrukturu s kvartální dividendou.",
    accentColor: "#14B8A6",
    rating: "BUY",
    apexScore: 85,
    targetPrice: 2480.0,
    riskLevel: "Střední",
    horizon: "2–5 let",
    advisorSummary:
      "Atraktivní ocenění (P/E 16,9x) a přímá vazba na rostoucí spotřebu výpočetního výkonu pro AI.",
    bullReasons: [
      "Bezemisní provoz snižuje provozní náklady o 22 %.",
      "Kvartální výplata výnosu 10,2 % APY.",
    ],
    riskFactors: [
      "Menší tržní kapitalizace oproti Aero-Tower Alpha.",
    ],
    vol: 0.022,
    trend: 0.13,
  },
  {
    id: "realty-income",
    symbol: "O",
    name: "Realty Income Corp. (REIT)",
    assetClass: "antigravity",
    price: 58.4,
    change24h: 0.45,
    marketCap: 51_200_000_000,
    volume24h: 5_100_000,
    peRatio: 14.2,
    high52w: 64.9,
    low52w: 50.7,
    stability: 98.7,
    location: "USA & Evropa · 15 400 komerčních nemovitostí",
    yieldApy: 5.45,
    description:
      "Legendární nemovitostní fond (REIT) známý jako The Monthly Dividend Company — vyplácí dividendy každý měsíc již přes 55 let.",
    accentColor: "#10B981",
    rating: "BUY",
    apexScore: 83,
    targetPrice: 67.5,
    riskLevel: "Nízké",
    horizon: "3–10 let",
    advisorSummary:
      "Skvělá konzervativní nemovitostní složka s měsíční dividendou 5,45 % p.a. a obsazeností 98,7 %.",
    bullReasons: [
      "Měsíční výplata dividendy a více než 30 let nepřetržitého růstu výplaty.",
      "Snižování úrokových sazeb podporuje růst cen REIT nemovitostí.",
    ],
    riskFactors: [
      "Citlivost na vývoj dlouhodobých úrokových sazeb.",
    ],
    vol: 0.013,
    trend: 0.06,
  },

  // ==================== KRYPTOMĚNY (5) ====================
  {
    id: "btc",
    symbol: "BTC",
    name: "Bitcoin",
    assetClass: "crypto",
    price: 98420.0,
    change24h: 4.2,
    marketCap: 1_945_000_000_000,
    volume24h: 48_200_000_000,
    peRatio: null,
    high52w: 106400.0,
    low52w: 52800.0,
    description:
      "Největší decentralizovaná kryptoměna na světě, využívaná jako digitální uchovatel hodnoty a pojistka proti inflaci.",
    accentColor: "#F59E0B",
    rating: "BUY",
    apexScore: 88,
    targetPrice: 124000.0,
    riskLevel: "Vyšší",
    horizon: "3–5 let",
    advisorSummary:
      "Silné institucionální přítoky do spotových ETF podporují další růst. Doporučujeme postupné dokupování po menších částkách.",
    bullReasons: [
      "Omezená nabídka 21 milionů mincí a rostoucí institucionální adopce.",
      "Silná likvidita a průlom směrem k psychologické hranici $100 000.",
    ],
    riskFactors: [
      "Vysoká krátkodobá volatilita (běžné výkyvy ±15 %).",
    ],
    vol: 0.042,
    trend: 0.18,
  },
  {
    id: "eth",
    symbol: "ETH",
    name: "Ethereum",
    assetClass: "crypto",
    price: 3680.0,
    change24h: 2.9,
    marketCap: 442_000_000_000,
    volume24h: 21_400_000_000,
    peRatio: null,
    high52w: 4120.0,
    low52w: 2180.0,
    yieldApy: 3.4,
    description:
      "Přední blockchainová platforma pro chytré kontrakty, DeFi protokoly a tokenizovaná reálná aktiva (RWA).",
    accentColor: "#6366F1",
    rating: "BUY",
    apexScore: 82,
    targetPrice: 4450.0,
    riskLevel: "Vyšší",
    horizon: "2–4 roky",
    advisorSummary:
      "Klíčová infrastruktura pro tokenizaci reálných aktiv. Vhodné jako menší dynamická složka (5–10 % portfolia).",
    bullReasons: [
      "Staking výnos 3,4 % APY a dominance v ekosystému DeFi.",
      "Rostoucí využití pro tokenizované fondy velkých bank.",
    ],
    riskFactors: [
      "Konkurence rychlejších a levnějších sítí jako Solana.",
    ],
    vol: 0.048,
    trend: 0.12,
  },
  {
    id: "link",
    symbol: "LINK",
    name: "Chainlink",
    assetClass: "crypto",
    price: 24.8,
    change24h: 3.1,
    marketCap: 15_600_000_000,
    volume24h: 1_240_000_000,
    peRatio: null,
    high52w: 30.9,
    low52w: 9.8,
    yieldApy: 4.3,
    description:
      "Standard pro decentralizovaná datová orákula a mezibankovní protokol CCIP propojující tradiční finance (SWIFT) s blockchainem.",
    accentColor: "#2563EB",
    rating: "BUY",
    apexScore: 80,
    targetPrice: 34.0,
    riskLevel: "Vyšší",
    horizon: "2–4 roky",
    advisorSummary:
      "Nejlepší infrastrukturní sázka na tokenizaci akcií a dluhopisů (RWA) s reálnými partnery z tradičního bankovnictví.",
    bullReasons: [
      "Spolupráce se SWIFT, Euroclear a předními investičními bankami.",
      "Jasné praktické využití mimo čisté spekulace.",
    ],
    riskFactors: [
      "Vysoká beta vůči vývoji Bitcoinu a celého altcoinového trhu.",
    ],
    vol: 0.052,
    trend: 0.16,
  },
  {
    id: "sol",
    symbol: "SOL",
    name: "Solana",
    assetClass: "crypto",
    price: 218.5,
    change24h: -1.4,
    marketCap: 103_000_000_000,
    volume24h: 5_800_000_000,
    peRatio: null,
    high52w: 263.0,
    low52w: 98.0,
    yieldApy: 6.2,
    description:
      "Vysokorychlostní síť první vrstvy s minimálními poplatky navržená pro masové finanční a spotřebitelské aplikace.",
    accentColor: "#8B5CF6",
    rating: "WAIT",
    apexScore: 66,
    targetPrice: 235.0,
    riskLevel: "Vyšší",
    horizon: "1–3 roky",
    advisorSummary:
      "Po silném ročním růstu doporučujeme vyčkat na hlubší korekci k podpoře kolem $195, než zvážíš vstup.",
    bullReasons: [
      "Rychlá síť s vysokou aktivitou uživatelů a 6,2 % staking výnosem.",
    ],
    riskFactors: [
      "Vysoká volatilita a riziko krátkodobého výběru zisků.",
    ],
    vol: 0.055,
    trend: 0.22,
  },
  {
    id: "avax",
    symbol: "AVAX",
    name: "Avalanche",
    assetClass: "crypto",
    price: 41.2,
    change24h: -2.1,
    marketCap: 16_900_000_000,
    volume24h: 780_000_000,
    peRatio: null,
    high52w: 61.5,
    low52w: 19.4,
    yieldApy: 7.1,
    description:
      "Modulární blockchainová síť umožňující institucím vytvářet vlastní dedikované subnety.",
    accentColor: "#E11D48",
    rating: "WAIT",
    apexScore: 63,
    targetPrice: 46.0,
    riskLevel: "Vyšší",
    horizon: "2–4 roky",
    advisorSummary:
      "Technologicky kvalitní projekt, ale aktuálně ztrácí momentum oproti BTC a ETH. Poradce radí vyčkat na potvrzení trendu.",
    bullReasons: [
      "Atraktivní staking výnos 7,1 % a pilotní projekty s bankami.",
    ],
    riskFactors: [
      "Silná konkurence mezi sítěmi první vrstvy a odemykání tokenů.",
    ],
    vol: 0.058,
    trend: 0.05,
  },

  // ==================== DLUHOPISY (3) ====================
  {
    id: "czgov",
    symbol: "CZGOV",
    name: "Český státní dluhopis 2031",
    assetClass: "bonds",
    price: 101.2,
    change24h: 0.18,
    marketCap: 18_500_000_000,
    volume24h: 420_000,
    peRatio: null,
    high52w: 103.8,
    low52w: 96.4,
    yieldApy: 4.65,
    description:
      "Státní dluhopis České republiky s pevným kupónem a vysokou kreditní kvalitou pro stabilizaci portfolia.",
    accentColor: "#64748B",
    rating: "BUY",
    apexScore: 84,
    targetPrice: 105.5,
    riskLevel: "Nízké",
    horizon: "2–5 let",
    advisorSummary:
      "Výborná bezpečná kotva pro české investory bez měnového rizika s jistým výnosem 4,65 % ročně.",
    bullReasons: [
      "Nulové měnové riziko pro korunové investory.",
      "Pevný kupón 4,65 % ročně spolehlivě překonává očekávanou inflaci.",
    ],
    riskFactors: [
      "Nižší výnosový potenciál oproti akciím v růstových letech.",
    ],
    vol: 0.004,
    trend: 0.03,
  },
  {
    id: "us10y",
    symbol: "US10Y",
    name: "US Treasury 10Y Bond",
    assetClass: "bonds",
    price: 98.4,
    change24h: 0.25,
    marketCap: 120_000_000_000,
    volume24h: 1_900_000,
    peRatio: null,
    high52w: 102.5,
    low52w: 93.1,
    yieldApy: 4.35,
    description:
      "Desetiletý státní dluhopis USA představující konzervativní pilíř portfolia s pravidelným kupónovým výnosem.",
    accentColor: "#475569",
    rating: "HOLD",
    apexScore: 74,
    targetPrice: 102.0,
    riskLevel: "Nízké",
    horizon: "3–10 let",
    advisorSummary:
      "Bezpečný přístav pro ochranu kapitálu v USD. Vhodné držet jako pojistku proti poklesu akciových trhů.",
    bullReasons: [
      "Nejvyšší likvidita na světě a stabilní kupón 4,35 %.",
    ],
    riskFactors: [
      "Měnové riziko USD/CZK pro české investory.",
    ],
    vol: 0.005,
    trend: 0.02,
  },
  {
    id: "de10y",
    symbol: "DE10Y",
    name: "Německý státní dluhopis Bund 10Y",
    assetClass: "bonds",
    price: 99.6,
    change24h: 0.12,
    marketCap: 86_000_000_000,
    volume24h: 1_450_000,
    peRatio: null,
    high52w: 101.9,
    low52w: 95.8,
    yieldApy: 2.65,
    description:
      "Nejbezpečnější státní dluhopis eurozóny s nejvyšším ratingem AAA, ideální pro konzervativní eurovou rezervu.",
    accentColor: "#6366F1",
    rating: "HOLD",
    apexScore: 71,
    targetPrice: 102.5,
    riskLevel: "Nízké",
    horizon: "3–10 let",
    advisorSummary:
      "Maximální bezpečnost v EUR s ratingem AAA, avšak nižší výnos (2,65 %) než u českých státních dluhopisů.",
    bullReasons: [
      "Rating AAA a vysoká odolnost během ekonomických krizí v Evropě.",
    ],
    riskFactors: [
      "Nižší nominální výnos oproti CZGOV a US10Y.",
    ],
    vol: 0.004,
    trend: 0.02,
  },

  // ==================== KOMODITY (3) ====================
  {
    id: "gold",
    symbol: "GOLD",
    name: "Fyzické zlato (XAU / ETC)",
    assetClass: "commodities",
    price: 2685.0,
    change24h: 0.95,
    marketCap: 18_400_000_000_000,
    volume24h: 14_500_000_000,
    peRatio: null,
    high52w: 2790.0,
    low52w: 2015.0,
    description:
      "Fyzicky kryté investiční zlato — tisíciletý uchovatel hodnoty, pojistka proti inflaci a geopolitické nejistotě.",
    accentColor: "#EAB308",
    rating: "STRONG_BUY",
    apexScore: 89,
    targetPrice: 3050.0,
    riskLevel: "Nízké",
    horizon: "3–10 let",
    advisorSummary:
      "Centrální banky rekordně nakupují zlato. Doporučujeme 5–10 % portfolia ve zlatě jako nejspolehlivější pojistku.",
    bullReasons: [
      "Rekordní nákupy centrálních bank po celém světě.",
      "Historicky vynikající ochrana portfolia při poklesu akcií a inflaci.",
    ],
    riskFactors: [
      "Zlato nevyplácí dividendu ani úrok — slouží primárně k uchování hodnoty.",
    ],
    vol: 0.011,
    trend: 0.12,
  },
  {
    id: "slv",
    symbol: "SLV",
    name: "Stříbro (iShares Silver Trust)",
    assetClass: "commodities",
    price: 31.4,
    change24h: 1.75,
    marketCap: 14_200_000_000,
    volume24h: 18_600_000,
    peRatio: null,
    high52w: 34.8,
    low52w: 21.9,
    description:
      "Drahý i průmyslový kov nezbytný pro výrobu solárních panelů, elektromobilů a špičkové elektroniky.",
    accentColor: "#94A3B8",
    rating: "BUY",
    apexScore: 81,
    targetPrice: 38.0,
    riskLevel: "Střední",
    horizon: "2–5 let",
    advisorSummary:
      "Dynamická komoditní příležitost podpořená strukturálním deficitem stříbra kvůli solární energetice.",
    bullReasons: [
      "Dlouhodobý převis průmyslové poptávky nad těžbou.",
      "Historicky zaostává za zlatem a má prostor dohnat poměr ceny.",
    ],
    riskFactors: [
      "Výrazně vyšší cenové výkyvy než u zlata.",
    ],
    vol: 0.024,
    trend: 0.14,
  },
  {
    id: "copx",
    symbol: "COPX",
    name: "Měď & Strategické kovy ETF",
    assetClass: "commodities",
    price: 44.9,
    change24h: 1.3,
    marketCap: 2_600_000_000,
    volume24h: 2_100_000,
    peRatio: 17.5,
    high52w: 52.4,
    low52w: 34.2,
    yieldApy: 1.9,
    description:
      "Koš předních světových těžařů mědi — klíčového kovu pro rozvodné sítě, AI datová centra a elektrifikaci.",
    accentColor: "#D97706",
    rating: "BUY",
    apexScore: 80,
    targetPrice: 54.0,
    riskLevel: "Střední",
    horizon: "3–5 let",
    advisorSummary:
      "„Nová ropa“ 21. století. Masivní výstavba AI datových center a elektrických sítí vytváří silnou poptávku po mědi.",
    bullReasons: [
      "Nedostatek nových měděných dolů tlačí dlouhodobou cenu vzhůru.",
      "Skvělá inflační pojistka s dividendou ~1,9 %.",
    ],
    riskFactors: [
      "Cyklický sektor citlivý na tempo růstu světového průmyslu.",
    ],
    vol: 0.026,
    trend: 0.11,
  },
];

export const INITIAL_ASSETS: Asset[] = RAW_ASSETS.map(buildAsset);

export const INITIAL_WATCHLIST_IDS: string[] = [];

export const INITIAL_ALERTS: MarketAlert[] = [
  {
    id: "al-1",
    title: "Signál SILNÝ NÁKUP: NVIDIA (NVDA) & TSMC",
    message:
      "Polovodičový sektor drží nejvyšší Apex skóre (95 a 91). Poptávka po AI čipech dál zrychluje.",
    time: "Před 8 min",
    severity: "positive",
    read: false,
    assetId: "nvda",
  },
  {
    id: "al-2",
    title: "Zlato (GOLD) jako kotva diverzifikace",
    message:
      "Apex AI poradce doporučuje 5–10 % portfolia ve zlatě (Skóre 89/100) jako ochranu proti výkyvům.",
    time: "Před 25 min",
    severity: "positive",
    read: false,
    assetId: "gold",
  },
  {
    id: "al-3",
    title: "Globální ETF VWCE dosáhlo skóre 94/100",
    message:
      "Nejlepší volba pro dlouhodobou diverzifikaci do 3 600+ firem po celém světě s daňovou výhodou v ČR.",
    time: "Dnes 08:15",
    severity: "info",
    read: true,
    assetId: "vwce",
  },
];

export const ASSET_CLASS_LABELS: Record<AssetClass, string> = {
  stocks: "Akcie",
  etf: "ETF",
  antigravity: "Antigravity & REIT",
  crypto: "Kryptoměny",
  bonds: "Dluhopisy",
  commodities: "Komodity",
};

export const ASSET_CLASS_COLORS: Record<AssetClass, string> = {
  stocks: "#3B82F6",
  etf: "#06B6D4",
  antigravity: "#10B981",
  crypto: "#F59E0B",
  bonds: "#8B5CF6",
  commodities: "#EAB308",
};

export const RATING_META: Record<
  AdvisorRating,
  { label: string; badgeClass: string; shortDesc: string }
> = {
  STRONG_BUY: {
    label: "SILNÝ NÁKUP",
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-500/30",
    shortDesc: "Nejvyšší potenciál poměru výnosu a rizika právě teď",
  },
  BUY: {
    label: "KOUPIT",
    badgeClass:
      "bg-cyan-500/15 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400 border border-cyan-500/30",
    shortDesc: "Atraktivní příležitost k postupnému nákupu",
  },
  HOLD: {
    label: "DRŽET",
    badgeClass:
      "bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-500/30",
    shortDesc: "Férově oceněno, vhodné pro stávající držitele",
  },
  WAIT: {
    label: "POČKAT",
    badgeClass:
      "bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 border border-rose-500/30",
    shortDesc: "Doporučujeme vyčkat na lepší vstupní cenu",
  },
};

export function getModelStrategyHistory(
  timeframe: Timeframe
): { label: string; apexModel: number; sp500: number }[] {
  const configs: Record<
    Timeframe,
    { growth: number; benchGrowth: number; labels: string[] }
  > = {
    "1D": {
      growth: 1.8,
      benchGrowth: 0.7,
      labels: ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00", "Teď"],
    },
    "1W": {
      growth: 4.2,
      benchGrowth: 1.6,
      labels: ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"],
    },
    "1M": {
      growth: 8.9,
      benchGrowth: 3.4,
      labels: ["1.12", "5.12", "10.12", "15.12", "20.12", "25.12", "29.12"],
    },
    "1Y": {
      growth: 31.4,
      benchGrowth: 16.8,
      labels: ["Led", "Bře", "Kvě", "Čvc", "Zář", "Lis", "Pro"],
    },
    ALL: {
      growth: 84.5,
      benchGrowth: 42.0,
      labels: [
        "2023 Q1",
        "2023 Q3",
        "2024 Q1",
        "2024 Q3",
        "2025 Q1",
        "2025 Q3",
        "2026 Q4",
      ],
    },
  };

  const cfg = configs[timeframe];
  return cfg.labels.map((label, idx) => {
    const p = idx / (cfg.labels.length - 1);
    const wave =
      Math.sin(p * Math.PI * 2.6) * (cfg.growth * 0.08) * (1 - p * 0.4);
    const bWave =
      Math.cos(p * Math.PI * 2.1) * (cfg.benchGrowth * 0.07) * (1 - p * 0.4);
    return {
      label,
      apexModel: Number((100 + cfg.growth * p + wave).toFixed(1)),
      sp500: Number((100 + cfg.benchGrowth * p + bWave).toFixed(1)),
    };
  });
}
