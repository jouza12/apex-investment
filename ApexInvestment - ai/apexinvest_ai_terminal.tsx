import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Shield,
  ShieldAlert,
  Search,
  Bell,
  DollarSign,
  PieChart,
  Activity,
  HelpCircle,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Download,
  X,
  Plus,
  Trash2,
  Sparkles,
  Calendar,
  Sliders,
  Lock,
  User,
  Globe,
  Zap,
  Info,
  Check,
  Share2,
  Bot,
  Send,
  Layers,
  Award,
  ExternalLink,
  Users,
  Scale,
  Radio,
  Calculator,
  Compass,
} from 'lucide-react';

// ============================================================================
// 1. EXPANDED S&P 100, S&P 500, ETF & CRYPTO UNIVERSE
// ============================================================================

const RAW_INDEX_CATALOG = [
  // Core Indices, ETFs & Macro Benchmarks
  ['SPY', 'SPDR S&P 500 ETF Trust', 'ETF & Indices', 'Broad Market Index', 592.4, 1.0, 27.4, 1.24, '$612B', ['S&P 500', 'ETF & Indices']],
  ['OEF', 'iShares S&P 100 ETF', 'ETF & Indices', 'Mega-Cap S&P 100 Index', 284.6, 1.02, 29.1, 1.08, '$15.4B', ['S&P 100', 'ETF & Indices']],
  ['VOO', 'Vanguard S&P 500 ETF', 'ETF & Indices', 'Broad Market Index', 544.1, 1.0, 27.3, 1.26, '$568B', ['S&P 500', 'ETF & Indices']],
  ['QQQ', 'Invesco QQQ Trust (NASDAQ-100)', 'ETF & Indices', 'Tech & Growth Index', 508.2, 1.16, 33.8, 0.56, '$308B', ['ETF & Indices']],
  ['DIA', 'SPDR Dow Jones Industrial Avg ETF', 'ETF & Indices', 'Blue-Chip 30 Index', 438.9, 0.88, 23.6, 1.68, '$37B', ['ETF & Indices']],
  ['IWM', 'iShares Russell 2000 Small-Cap ETF', 'ETF & Indices', 'US Small-Cap Index', 231.4, 1.22, 24.9, 1.32, '$74B', ['ETF & Indices']],
  ['SCHD', 'Schwab US Dividend Equity ETF', 'ETF & Indices', 'High-Dividend Value ETF', 85.7, 0.74, 17.8, 3.45, '$64B', ['ETF & Indices', 'Dividend Aristocrats']],
  ['TLT', 'iShares 20+ Year Treasury Bond ETF', 'ETF & Indices', 'Sovereign Fixed Income', 92.4, 0.28, null, 4.12, '$61B', ['ETF & Indices']],
  ['GLD', 'SPDR Gold Shares ETF', 'Commodities', 'Precious Metals', 244.8, 0.14, null, 0.0, '$74B', ['ETF & Indices', 'Crypto & Commodities']],

  // Crypto & Spot Bullion (Live Binance REST)
  ['BTC', 'Bitcoin Spot Index', 'Crypto', 'Digital Assets', 91450.0, 2.35, null, 0.0, '$1.81T', ['Crypto & Commodities'], 'BTCUSDT', 'BTC-USD'],
  ['ETH', 'Ethereum Spot Index', 'Crypto', 'Smart Contract L1', 3120.5, 2.52, null, 0.0, '$376B', ['Crypto & Commodities'], 'ETHUSDT', 'ETH-USD'],
  ['SOL', 'Solana Spot Index', 'Crypto', 'High-Throughput L1', 238.4, 2.85, null, 0.0, '$112B', ['Crypto & Commodities'], 'SOLUSDT', 'SOL-USD'],
  ['GOLD', 'Physical Gold Bullion (PAXG)', 'Commodities', 'Precious Metals', 2645.0, 0.14, null, 0.0, '$17.8T', ['Crypto & Commodities'], 'PAXGUSDT', 'GC=F'],

  // S&P 100 & S&P 500 — Information Technology
  ['AAPL', 'Apple Inc.', 'Technology', 'Consumer Technology', 229.8, 1.18, 35.1, 0.44, '$3.48T', ['S&P 100', 'S&P 500']],
  ['MSFT', 'Microsoft Corporation', 'Technology', 'Enterprise Cloud & AI', 424.6, 0.94, 34.6, 0.78, '$3.15T', ['S&P 100', 'S&P 500']],
  ['NVDA', 'NVIDIA Corporation', 'Technology', 'AI & Semiconductors', 138.45, 1.68, 52.4, 0.03, '$3.39T', ['S&P 100', 'S&P 500']],
  ['AVGO', 'Broadcom Inc.', 'Technology', 'Semiconductors & Infra', 172.3, 1.32, 41.2, 1.24, '$804B', ['S&P 100', 'S&P 500']],
  ['ORCL', 'Oracle Corporation', 'Technology', 'Enterprise Cloud & DB', 186.4, 1.05, 36.8, 0.86, '$516B', ['S&P 100', 'S&P 500']],
  ['CRM', 'Salesforce Inc.', 'Technology', 'Enterprise SaaS', 324.5, 1.28, 44.1, 0.49, '$310B', ['S&P 100', 'S&P 500']],
  ['AMD', 'Advanced Micro Devices', 'Technology', 'Semiconductors', 142.8, 1.72, 48.5, 0.0, '$231B', ['S&P 100', 'S&P 500']],
  ['ADBE', 'Adobe Inc.', 'Technology', 'Creative & Cloud Software', 504.2, 1.26, 38.4, 0.0, '$222B', ['S&P 100', 'S&P 500']],
  ['CSCO', 'Cisco Systems Inc.', 'Technology', 'Networking Hardware', 57.8, 0.84, 19.2, 2.77, '$231B', ['S&P 100', 'S&P 500']],
  ['ACN', 'Accenture plc', 'Technology', 'IT Consulting & AI', 356.1, 1.08, 29.5, 1.66, '$223B', ['S&P 100', 'S&P 500']],
  ['IBM', 'International Business Machines', 'Technology', 'Hybrid Cloud & AI', 214.6, 0.72, 23.4, 3.11, '$198B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['QCOM', 'QUALCOMM Incorporated', 'Technology', 'Mobile & Edge AI Chips', 164.2, 1.31, 18.9, 2.07, '$183B', ['S&P 100', 'S&P 500']],
  ['TXN', 'Texas Instruments Inc.', 'Technology', 'Analog Semiconductors', 204.5, 1.02, 34.2, 2.66, '$186B', ['S&P 100', 'S&P 500']],
  ['INTU', 'Intuit Inc.', 'Technology', 'Financial Software', 638.0, 1.24, 46.2, 0.65, '$178B', ['S&P 100', 'S&P 500']],
  ['NOW', 'ServiceNow Inc.', 'Technology', 'Workflow Automation', 1015.0, 1.19, 64.5, 0.0, '$209B', ['S&P 500']],
  ['AMAT', 'Applied Materials Inc.', 'Technology', 'Semiconductor Equipment', 176.4, 1.48, 20.6, 0.91, '$145B', ['S&P 500']],
  ['LRCX', 'Lam Research Corp.', 'Technology', 'Wafer Fab Equipment', 76.2, 1.52, 22.8, 1.21, '$98B', ['S&P 500']],
  ['KLAC', 'KLA Corporation', 'Technology', 'Process Control Chips', 668.0, 1.41, 27.4, 0.96, '$89B', ['S&P 500']],
  ['MU', 'Micron Technology Inc.', 'Technology', 'Memory & HBM Storage', 102.4, 1.56, 24.1, 0.45, '$113B', ['S&P 500']],
  ['ADI', 'Analog Devices Inc.', 'Technology', 'Analog & Mixed-Signal', 224.8, 1.12, 38.6, 1.64, '$111B', ['S&P 500']],
  ['PANW', 'Palo Alto Networks Inc.', 'Technology', 'Cybersecurity', 384.2, 1.21, 54.0, 0.0, '$125B', ['S&P 500']],
  ['CRWD', 'CrowdStrike Holdings', 'Technology', 'Cloud Cybersecurity', 348.5, 1.38, 68.0, 0.0, '$85B', ['S&P 500']],
  ['SNPS', 'Synopsys Inc.', 'Technology', 'EDA Chip Design Software', 542.0, 1.15, 49.3, 0.0, '$83B', ['S&P 500']],
  ['CDNS', 'Cadence Design Systems', 'Technology', 'EDA & System Design', 298.4, 1.14, 53.2, 0.0, '$81B', ['S&P 500']],
  ['INTC', 'Intel Corporation', 'Technology', 'Semiconductors & Foundry', 24.3, 1.12, 31.5, 0.0, '$104B', ['S&P 100', 'S&P 500']],
  ['APH', 'Amphenol Corporation', 'Technology', 'Interconnect & Sensors', 71.4, 1.16, 37.8, 0.92, '$86B', ['S&P 500']],
  ['MSI', 'Motorola Solutions Inc.', 'Technology', 'Mission-Critical Comms', 488.2, 0.86, 41.2, 0.89, '$81B', ['S&P 500']],
  ['ROP', 'Roper Technologies Inc.', 'Technology', 'Vertical Software', 558.0, 0.79, 39.4, 0.54, '$60B', ['S&P 500', 'Dividend Aristocrats']],
  ['ADSK', 'Autodesk Inc.', 'Technology', '3D Design & Engineering', 302.5, 1.34, 48.1, 0.0, '$65B', ['S&P 500']],
  ['FTNT', 'Fortinet Inc.', 'Technology', 'Network Security', 94.6, 1.18, 42.5, 0.0, '$72B', ['S&P 500']],

  // S&P 100 & S&P 500 — Communication Services
  ['GOOGL', 'Alphabet Inc. (Class A)', 'Communication', 'Search, Cloud & AI', 176.8, 1.06, 23.4, 0.45, '$2.18T', ['S&P 100', 'S&P 500']],
  ['GOOG', 'Alphabet Inc. (Class C)', 'Communication', 'Search, Cloud & AI', 178.2, 1.06, 23.6, 0.45, '$2.19T', ['S&P 100', 'S&P 500']],
  ['META', 'Meta Platforms Inc.', 'Communication', 'Social Media & AI', 574.2, 1.24, 26.8, 0.35, '$1.45T', ['S&P 100', 'S&P 500']],
  ['NFLX', 'Netflix Inc.', 'Communication', 'Global Streaming', 842.0, 1.32, 46.5, 0.0, '$360B', ['S&P 100', 'S&P 500']],
  ['DIS', 'The Walt Disney Company', 'Communication', 'Media & Theme Parks', 113.4, 1.18, 25.4, 0.88, '$206B', ['S&P 100', 'S&P 500']],
  ['TMUS', 'T-Mobile US Inc.', 'Communication', '5G Wireless Telecom', 238.6, 0.58, 25.9, 1.48, '$277B', ['S&P 100', 'S&P 500']],
  ['VZ', 'Verizon Communications', 'Communication', 'Telecom & Fiber', 42.8, 0.44, 15.6, 6.33, '$180B', ['S&P 100', 'S&P 500']],
  ['T', 'AT&T Inc.', 'Communication', 'Telecom Infrastructure', 22.9, 0.56, 13.8, 4.85, '$164B', ['S&P 100', 'S&P 500']],
  ['CMCSA', 'Comcast Corporation', 'Communication', 'Broadband & Media', 42.6, 0.94, 11.4, 2.91, '$164B', ['S&P 100', 'S&P 500']],
  ['CHTR', 'Charter Communications', 'Communication', 'Cable & Broadband', 384.0, 1.08, 12.1, 0.0, '$55B', ['S&P 100', 'S&P 500']],
  ['EA', 'Electronic Arts Inc.', 'Communication', 'Interactive Gaming', 162.4, 0.78, 32.4, 0.47, '$43B', ['S&P 500']],
  ['TTWO', 'Take-Two Interactive', 'Communication', 'Interactive Gaming', 184.2, 0.92, 44.0, 0.0, '$32B', ['S&P 500']],

  // S&P 100 & S&P 500 — Consumer Discretionary
  ['AMZN', 'Amazon.com Inc.', 'Consumer', 'E-Commerce & AWS Cloud', 202.8, 1.15, 42.6, 0.0, '$2.13T', ['S&P 100', 'S&P 500']],
  ['TSLA', 'Tesla Inc.', 'Consumer', 'EVs, Energy & Autonomy', 338.5, 2.28, 86.4, 0.0, '$1.08T', ['S&P 100', 'S&P 500']],
  ['HD', 'The Home Depot Inc.', 'Consumer', 'Home Improvement Retail', 412.6, 0.98, 27.5, 2.18, '$409B', ['S&P 100', 'S&P 500']],
  ['MCD', 'McDonald’s Corporation', 'Consumer', 'Global Quick-Service', 294.8, 0.64, 25.1, 2.41, '$211B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['LOW', 'Lowe’s Companies Inc.', 'Consumer', 'Home Improvement Retail', 268.4, 1.04, 22.3, 1.71, '$152B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['BKNG', 'Booking Holdings Inc.', 'Consumer', 'Online Travel Platform', 5040.0, 1.34, 32.8, 0.69, '$167B', ['S&P 100', 'S&P 500']],
  ['TJX', 'The TJX Companies Inc.', 'Consumer', 'Off-Price Apparel Retail', 120.4, 0.86, 28.9, 1.25, '$136B', ['S&P 500']],
  ['NKE', 'NIKE Inc.', 'Consumer', 'Athletic Footwear & Apparel', 76.8, 1.09, 22.4, 2.08, '$114B', ['S&P 100', 'S&P 500']],
  ['SBUX', 'Starbucks Corporation', 'Consumer', 'Specialty Coffee Retail', 98.4, 0.96, 29.6, 2.48, '$111B', ['S&P 100', 'S&P 500']],
  ['TGT', 'Target Corporation', 'Consumer', 'General Merchandise Retail', 132.5, 1.12, 14.2, 3.38, '$61B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['F', 'Ford Motor Company', 'Consumer', 'Automobiles & EVs', 11.1, 1.48, 11.8, 5.41, '$44B', ['S&P 100', 'S&P 500']],
  ['GM', 'General Motors Company', 'Consumer', 'Automobiles & Mobility', 56.4, 1.36, 5.8, 0.85, '$62B', ['S&P 100', 'S&P 500']],
  ['CMG', 'Chipotle Mexican Grill', 'Consumer', 'Fast-Casual Dining', 60.2, 1.18, 54.2, 0.0, '$82B', ['S&P 500']],
  ['MAR', 'Marriott International', 'Consumer', 'Global Hospitality', 278.4, 1.29, 28.4, 0.91, '$78B', ['S&P 500']],
  ['HLT', 'Hilton Worldwide Holdings', 'Consumer', 'Global Hospitality', 246.8, 1.24, 34.1, 0.24, '$60B', ['S&P 500']],
  ['ORLY', 'O’Reilly Automotive Inc.', 'Consumer', 'Auto Parts Retail', 1215.0, 0.72, 29.8, 0.0, '$70B', ['S&P 500']],
  ['AZO', 'AutoZone Inc.', 'Consumer', 'Auto Parts Retail', 3180.0, 0.68, 21.4, 0.0, '$53B', ['S&P 500']],
  ['ROST', 'Ross Stores Inc.', 'Consumer', 'Off-Price Retail', 146.2, 0.98, 23.6, 1.01, '$48B', ['S&P 500']],

  // S&P 100 & S&P 500 — Consumer Staples (Defensive)
  ['WMT', 'Walmart Inc.', 'Consumer', 'Global Hypermarkets', 86.4, 0.54, 34.8, 0.96, '$694B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['COST', 'Costco Wholesale Corp.', 'Consumer', 'Membership Warehouses', 936.0, 0.78, 55.4, 0.5, '$415B', ['S&P 100', 'S&P 500']],
  ['PG', 'Procter & Gamble Co.', 'Consumer', 'Household & Personal Care', 171.8, 0.45, 27.6, 2.34, '$404B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['KO', 'The Coca-Cola Company', 'Consumer', 'Global Beverages', 64.9, 0.58, 24.2, 2.99, '$280B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['PEP', 'PepsiCo Inc.', 'Consumer', 'Beverages & Snacks', 162.4, 0.53, 23.8, 3.34, '$223B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['PM', 'Philip Morris International', 'Consumer', 'Smoke-Free & Tobacco', 131.2, 0.62, 21.4, 4.12, '$204B', ['S&P 100', 'S&P 500']],
  ['MDLZ', 'Mondelez International', 'Consumer', 'Global Snacking', 65.8, 0.56, 20.1, 2.86, '$88B', ['S&P 100', 'S&P 500']],
  ['MO', 'Altria Group Inc.', 'Consumer', 'Tobacco & Nicotine', 55.4, 0.58, 9.6, 7.36, '$94B', ['S&P 100', 'S&P 500']],
  ['CL', 'Colgate-Palmolive Co.', 'Consumer', 'Oral & Personal Care', 94.2, 0.44, 26.8, 2.12, '$77B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['KMB', 'Kimberly-Clark Corp.', 'Consumer', 'Essential Paper Goods', 136.8, 0.42, 18.9, 3.57, '$46B', ['S&P 500', 'Dividend Aristocrats']],
  ['GIS', 'General Mills Inc.', 'Consumer', 'Packaged Foods', 66.4, 0.36, 15.4, 3.61, '$37B', ['S&P 500']],
  ['KHC', 'The Kraft Heinz Company', 'Consumer', 'Packaged Foods', 32.8, 0.54, 14.8, 4.88, '$40B', ['S&P 100', 'S&P 500']],
  ['SYY', 'Sysco Corporation', 'Consumer', 'Foodservice Distribution', 76.2, 0.84, 19.2, 2.68, '$37B', ['S&P 500', 'Dividend Aristocrats']],

  // S&P 100 & S&P 500 — Financials
  ['BRK.B', 'Berkshire Hathaway Inc. (Class B)', 'Financials', 'Diversified Conglomerate', 468.5, 0.84, 21.6, 0.0, '$1.01T', ['S&P 100', 'S&P 500']],
  ['JPM', 'JPMorgan Chase & Co.', 'Financials', 'Global Money-Center Bank', 244.8, 1.08, 13.4, 2.04, '$690B', ['S&P 100', 'S&P 500']],
  ['V', 'Visa Inc.', 'Financials', 'Global Payments Network', 308.4, 0.92, 31.2, 0.76, '$612B', ['S&P 100', 'S&P 500']],
  ['MA', 'Mastercard Incorporated', 'Financials', 'Global Payments Network', 522.6, 0.98, 37.8, 0.51, '$481B', ['S&P 100', 'S&P 500']],
  ['BAC', 'Bank of America Corp.', 'Financials', 'Commercial & Retail Bank', 46.2, 1.28, 14.1, 2.25, '$354B', ['S&P 100', 'S&P 500']],
  ['WFC', 'Wells Fargo & Company', 'Financials', 'US Banking & Wealth', 73.4, 1.14, 14.6, 2.18, '$246B', ['S&P 100', 'S&P 500']],
  ['GS', 'The Goldman Sachs Group', 'Financials', 'Investment Banking', 588.4, 1.32, 17.8, 2.04, '$186B', ['S&P 100', 'S&P 500']],
  ['MS', 'Morgan Stanley', 'Financials', 'Wealth Mgmt & IB', 132.6, 1.29, 18.9, 2.79, '$214B', ['S&P 100', 'S&P 500']],
  ['AXP', 'American Express Company', 'Financials', 'Premium Credit & Payments', 292.4, 1.22, 21.2, 0.96, '$206B', ['S&P 100', 'S&P 500']],
  ['SPGI', 'S&P Global Inc.', 'Financials', 'Credit Ratings & Indices', 506.8, 1.08, 42.1, 0.72, '$159B', ['S&P 500', 'Dividend Aristocrats']],
  ['BLK', 'BlackRock Inc.', 'Financials', 'Asset Management (iShares)', 1035.0, 1.24, 24.6, 1.97, '$153B', ['S&P 100', 'S&P 500']],
  ['C', 'Citigroup Inc.', 'Financials', 'Global Institutional Bank', 69.8, 1.38, 12.9, 3.21, '$132B', ['S&P 100', 'S&P 500']],
  ['SCHW', 'The Charles Schwab Corp.', 'Financials', 'Brokerage & Wealth Mgmt', 79.4, 1.12, 26.8, 1.26, '$141B', ['S&P 100', 'S&P 500']],
  ['CB', 'Chubb Limited', 'Financials', 'Property & Casualty Ins.', 286.4, 0.68, 12.4, 1.27, '$115B', ['S&P 500', 'Dividend Aristocrats']],
  ['PGR', 'The Progressive Corp.', 'Financials', 'Auto & Property Insurance', 258.2, 0.56, 19.8, 0.16, '$151B', ['S&P 500']],
  ['MMC', 'Marsh & McLennan Cos.', 'Financials', 'Insurance Brokerage', 226.4, 0.84, 27.6, 1.44, '$111B', ['S&P 500']],
  ['ICE', 'Intercontinental Exchange', 'Financials', 'NYSE & Clearing Houses', 158.6, 0.94, 33.4, 1.13, '$91B', ['S&P 500']],
  ['CME', 'CME Group Inc.', 'Financials', 'Derivatives Exchanges', 232.4, 0.52, 24.1, 1.98, '$84B', ['S&P 500']],
  ['PYPL', 'PayPal Holdings Inc.', 'Financials', 'Digital Payments', 86.4, 1.42, 19.6, 0.0, '$87B', ['S&P 100', 'S&P 500']],
  ['COF', 'Capital One Financial', 'Financials', 'Consumer Banking & Cards', 184.2, 1.36, 15.8, 1.3, '$70B', ['S&P 100', 'S&P 500']],
  ['USB', 'U.S. Bancorp', 'Financials', 'Super-Regional Banking', 51.4, 1.06, 13.9, 3.89, '$80B', ['S&P 100', 'S&P 500']],
  ['BK', 'Bank of New York Mellon', 'Financials', 'Custody & Asset Servicing', 79.2, 1.02, 15.1, 2.37, '$58B', ['S&P 100', 'S&P 500']],
  ['AIG', 'American International Group', 'Financials', 'Global Insurance', 76.8, 0.98, 13.6, 2.08, '$48B', ['S&P 100', 'S&P 500']],
  ['MET', 'MetLife Inc.', 'Financials', 'Life Insurance & Annuities', 84.2, 1.04, 14.8, 2.59, '$58B', ['S&P 100', 'S&P 500']],

  // S&P 100 & S&P 500 — Healthcare
  ['LLY', 'Eli Lilly and Company', 'Healthcare', 'GLP-1 & Oncology Pharma', 762.4, 0.52, 64.2, 0.68, '$724B', ['S&P 100', 'S&P 500']],
  ['UNH', 'UnitedHealth Group Inc.', 'Healthcare', 'Managed Care & Optum', 598.6, 0.58, 23.4, 1.41, '$551B', ['S&P 100', 'S&P 500']],
  ['JNJ', 'Johnson & Johnson', 'Healthcare', 'Pharma & MedTech', 156.2, 0.53, 15.8, 3.18, '$376B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['ABBV', 'AbbVie Inc.', 'Healthcare', 'Immunology & Biopharma', 176.8, 0.61, 28.4, 3.71, '$312B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['MRK', 'Merck & Co. Inc.', 'Healthcare', 'Oncology & Vaccines', 101.4, 0.44, 17.6, 3.19, '$257B', ['S&P 100', 'S&P 500']],
  ['TMO', 'Thermo Fisher Scientific', 'Healthcare', 'Life Sciences Tools', 534.2, 0.84, 32.1, 0.29, '$204B', ['S&P 100', 'S&P 500']],
  ['ABT', 'Abbott Laboratories', 'Healthcare', 'Medical Devices & Diagnostics', 117.6, 0.72, 34.8, 1.87, '$204B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['ISRG', 'Intuitive Surgical Inc.', 'Healthcare', 'Robotic Surgery Systems', 538.4, 1.24, 72.1, 0.0, '$191B', ['S&P 500']],
  ['DHR', 'Danaher Corporation', 'Healthcare', 'Bioprocessing & Diagnostics', 238.6, 0.88, 38.4, 0.45, '$172B', ['S&P 100', 'S&P 500']],
  ['AMGN', 'Amgen Inc.', 'Healthcare', 'Biotechnology Therapeutics', 284.2, 0.56, 26.4, 3.17, '$153B', ['S&P 100', 'S&P 500']],
  ['PFE', 'Pfizer Inc.', 'Healthcare', 'Global Biopharma', 25.8, 0.62, 16.4, 6.51, '$146B', ['S&P 100', 'S&P 500']],
  ['SYK', 'Stryker Corporation', 'Healthcare', 'Orthopedic & Neuro MedTech', 384.6, 0.92, 39.2, 0.83, '$146B', ['S&P 500']],
  ['VRTX', 'Vertex Pharmaceuticals', 'Healthcare', 'Specialty Biotech', 468.2, 0.48, 34.6, 0.0, '$121B', ['S&P 500']],
  ['BSX', 'Boston Scientific Corp.', 'Healthcare', 'Cardiovascular MedTech', 89.4, 0.78, 56.2, 0.0, '$132B', ['S&P 500']],
  ['MDT', 'Medtronic plc', 'Healthcare', 'Medical Devices', 86.2, 0.76, 24.8, 3.25, '$110B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['BMY', 'Bristol-Myers Squibb', 'Healthcare', 'Oncology & Hematology', 58.4, 0.48, 16.2, 4.11, '$118B', ['S&P 100', 'S&P 500']],
  ['GILD', 'Gilead Sciences Inc.', 'Healthcare', 'Antiviral & Oncology', 91.6, 0.42, 18.4, 3.36, '$114B', ['S&P 100', 'S&P 500']],
  ['ELV', 'Elevance Health Inc.', 'Healthcare', 'Health Benefits & Care', 408.2, 0.74, 15.6, 1.6, '$94B', ['S&P 500']],
  ['CI', 'The Cigna Group', 'Healthcare', 'Health Services & Pharmacy', 332.4, 0.66, 18.2, 1.68, '$92B', ['S&P 500']],
  ['CVS', 'CVS Health Corporation', 'Healthcare', 'Pharmacy & Health Plans', 56.8, 0.64, 11.8, 4.68, '$71B', ['S&P 100', 'S&P 500']],
  ['REGN', 'Regeneron Pharmaceuticals', 'Healthcare', 'Biotech & Ophthalmology', 768.0, 0.54, 19.4, 0.0, '$84B', ['S&P 500']],
  ['ZTS', 'Zoetis Inc.', 'Healthcare', 'Animal Health Medicines', 176.4, 0.82, 32.6, 0.98, '$80B', ['S&P 500']],
  ['BDX', 'Becton, Dickinson & Co.', 'Healthcare', 'Medical Supplies & Tech', 224.8, 0.54, 28.4, 1.85, '$65B', ['S&P 500', 'Dividend Aristocrats']],

  // S&P 100 & S&P 500 — Industrials & Aerospace
  ['GE', 'GE Aerospace', 'Industrials', 'Jet Engines & Defense', 182.4, 1.18, 32.4, 0.61, '$197B', ['S&P 100', 'S&P 500']],
  ['CAT', 'Caterpillar Inc.', 'Industrials', 'Heavy Construction & Mining', 392.6, 1.09, 17.8, 1.44, '$189B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['RTX', 'RTX Corporation', 'Industrials', 'Aerospace & Missile Defense', 121.4, 0.68, 26.8, 2.08, '$161B', ['S&P 100', 'S&P 500']],
  ['UNP', 'Union Pacific Corporation', 'Industrials', 'Class I Freight Railroad', 242.8, 1.04, 22.1, 2.21, '$147B', ['S&P 100', 'S&P 500']],
  ['HON', 'Honeywell International', 'Industrials', 'Automation & Aerospace', 226.4, 1.02, 25.4, 2.0, '$147B', ['S&P 100', 'S&P 500']],
  ['ETN', 'Eaton Corporation plc', 'Industrials', 'Electrical Power Grid', 362.8, 1.12, 37.6, 1.04, '$143B', ['S&P 500']],
  ['LMT', 'Lockheed Martin Corp.', 'Industrials', 'Defense & Aeronautics', 538.4, 0.48, 19.6, 2.45, '$128B', ['S&P 100', 'S&P 500']],
  ['DE', 'Deere & Company', 'Industrials', 'Precision Agriculture', 418.2, 1.06, 15.8, 1.4, '$114B', ['S&P 100', 'S&P 500']],
  ['ADP', 'Automatic Data Processing', 'Industrials', 'Payroll & HR Cloud', 302.4, 0.78, 31.8, 1.85, '$123B', ['S&P 500', 'Dividend Aristocrats']],
  ['UPS', 'United Parcel Service', 'Industrials', 'Global Package Logistics', 134.8, 1.06, 19.8, 4.84, '$115B', ['S&P 100', 'S&P 500']],
  ['BA', 'The Boeing Company', 'Industrials', 'Commercial Airliners', 146.2, 1.48, null, 0.0, '$109B', ['S&P 100', 'S&P 500']],
  ['GD', 'General Dynamics Corp.', 'Industrials', 'Defense & Gulfstream Jets', 284.6, 0.64, 21.4, 1.99, '$78B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['NOC', 'Northrop Grumman Corp.', 'Industrials', 'Stealth & Space Defense', 494.2, 0.44, 19.8, 1.67, '$72B', ['S&P 500']],
  ['MMM', '3M Company', 'Industrials', 'Industrial Materials', 131.4, 1.02, 15.6, 2.13, '$72B', ['S&P 100', 'S&P 500']],
  ['EMR', 'Emerson Electric Co.', 'Industrials', 'Industrial Automation', 128.6, 1.18, 29.4, 1.64, '$73B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['FDX', 'FedEx Corporation', 'Industrials', 'Express Freight & Logistics', 296.4, 1.24, 16.4, 1.86, '$72B', ['S&P 100', 'S&P 500']],
  ['WM', 'Waste Management Inc.', 'Industrials', 'Environmental Services', 222.4, 0.68, 33.8, 1.35, '$89B', ['S&P 500']],
  ['ITW', 'Illinois Tool Works Inc.', 'Industrials', 'Specialized Industrial Mfg', 274.2, 1.08, 24.6, 2.19, '$81B', ['S&P 500', 'Dividend Aristocrats']],
  ['CSX', 'CSX Corporation', 'Industrials', 'East Coast Freight Rail', 36.4, 1.12, 19.8, 1.32, '$70B', ['S&P 500']],
  ['NSC', 'Norfolk Southern Corp.', 'Industrials', 'Freight Rail Network', 258.4, 1.16, 22.4, 2.09, '$58B', ['S&P 500']],

  // S&P 100 & S&P 500 — Energy
  ['XOM', 'Exxon Mobil Corporation', 'Energy', 'Integrated Oil, Gas & LNG', 119.4, 0.88, 14.6, 3.32, '$526B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['CVX', 'Chevron Corporation', 'Energy', 'Integrated Oil & Gas', 161.2, 0.94, 16.8, 4.04, '$290B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['COP', 'ConocoPhillips', 'Energy', 'Exploration & Production', 112.8, 1.12, 13.4, 2.77, '$132B', ['S&P 100', 'S&P 500']],
  ['EOG', 'EOG Resources Inc.', 'Energy', 'Shale Oil & Natural Gas', 131.4, 1.16, 11.2, 2.97, '$74B', ['S&P 500']],
  ['SLB', 'SLB (Schlumberger)', 'Energy', 'Oilfield Tech & Services', 44.6, 1.24, 14.1, 2.47, '$63B', ['S&P 500']],
  ['WMB', 'The Williams Companies', 'Energy', 'Natural Gas Pipelines', 56.8, 0.86, 22.8, 3.35, '$69B', ['S&P 500']],
  ['OKE', 'ONEOK Inc.', 'Energy', 'Midstream NGL & Gas', 108.4, 1.14, 21.6, 3.65, '$63B', ['S&P 500']],
  ['MPC', 'Marathon Petroleum Corp.', 'Energy', 'Refining & Marketing', 156.2, 1.18, 11.4, 2.33, '$51B', ['S&P 500']],
  ['PSX', 'Phillips 66', 'Energy', 'Refining & Midstream', 132.4, 1.14, 14.2, 3.47, '$55B', ['S&P 500']],
  ['VLO', 'Valero Energy Corporation', 'Energy', 'Fuels & Renewable Diesel', 141.8, 1.22, 11.9, 3.02, '$45B', ['S&P 500']],
  ['KMI', 'Kinder Morgan Inc.', 'Energy', 'Energy Infrastructure', 27.6, 0.82, 23.4, 4.17, '$61B', ['S&P 500']],
  ['OXY', 'Occidental Petroleum', 'Energy', 'Permian Oil & Carbon', 51.4, 1.28, 13.8, 1.71, '$48B', ['S&P 500']],

  // S&P 100 & S&P 500 — Utilities (Defensive Yield)
  ['NEE', 'NextEra Energy Inc.', 'Utilities', 'Renewables & Florida Grid', 76.4, 0.68, 22.4, 2.7, '$157B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['SO', 'The Southern Company', 'Utilities', 'Electric & Nuclear Utility', 87.2, 0.48, 21.2, 3.3, '$95B', ['S&P 100', 'S&P 500']],
  ['DUK', 'Duke Energy Corporation', 'Utilities', 'Regulated Electric & Gas', 114.8, 0.46, 19.8, 3.64, '$89B', ['S&P 100', 'S&P 500']],
  ['CEG', 'Constellation Energy Corp.', 'Utilities', 'Nuclear Clean Power', 248.6, 1.14, 28.4, 0.57, '$78B', ['S&P 500']],
  ['SRE', 'Sempra', 'Utilities', 'Energy Grid & LNG', 91.4, 0.66, 19.4, 2.71, '$58B', ['S&P 500']],
  ['AEP', 'American Electric Power', 'Utilities', 'Transmission Grid Utility', 98.6, 0.49, 18.6, 3.77, '$52B', ['S&P 500']],
  ['D', 'Dominion Energy Inc.', 'Utilities', 'Regulated Power & Offshore', 58.4, 0.56, 21.8, 4.57, '$49B', ['S&P 500']],
  ['EXC', 'Exelon Corporation', 'Utilities', 'Transmission & Distribution', 39.8, 0.54, 16.4, 3.82, '$40B', ['S&P 100', 'S&P 500']],

  // S&P 100 & S&P 500 — Real Estate (REITs)
  ['PLD', 'Prologis Inc.', 'Real Estate', 'Industrial Logistics REIT', 114.2, 1.04, 34.2, 3.36, '$106B', ['S&P 500']],
  ['AMT', 'American Tower Corp.', 'Real Estate', '5G Cell Towers REIT', 202.4, 0.78, 36.8, 3.2, '$94B', ['S&P 100', 'S&P 500']],
  ['EQIX', 'Equinix Inc.', 'Real Estate', 'AI Data Centers REIT', 942.0, 0.84, 78.4, 1.81, '$90B', ['S&P 500']],
  ['WELL', 'Welltower Inc.', 'Real Estate', 'Senior Housing & Healthcare', 136.8, 0.92, 68.2, 1.96, '$85B', ['S&P 500']],
  ['SPG', 'Simon Property Group', 'Real Estate', 'Premier Retail Malls REIT', 178.4, 1.32, 23.6, 4.71, '$58B', ['S&P 100', 'S&P 500']],
  ['O', 'Realty Income Corporation', 'Real Estate', 'Monthly Dividend Net Lease', 57.6, 0.74, 48.2, 5.49, '$50B', ['S&P 500', 'Dividend Aristocrats']],
  ['DLR', 'Digital Realty Trust', 'Real Estate', 'Cloud & AI Data Centers', 186.4, 0.86, 52.4, 2.62, '$62B', ['S&P 500']],
  ['PSA', 'Public Storage', 'Real Estate', 'Self-Storage Facilities', 334.2, 0.72, 31.4, 3.59, '$58B', ['S&P 500']],

  // S&P 100 & S&P 500 — Materials
  ['LIN', 'Linde plc', 'Materials', 'Industrial Gases & Hydrogen', 456.8, 0.88, 33.4, 1.22, '$218B', ['S&P 100', 'S&P 500', 'Dividend Aristocrats']],
  ['SHW', 'The Sherwin-Williams Co.', 'Materials', 'Paints & Coatings', 388.4, 1.08, 36.2, 0.74, '$98B', ['S&P 500', 'Dividend Aristocrats']],
  ['APD', 'Air Products & Chemicals', 'Materials', 'Industrial Gases & Clean H2', 324.6, 0.84, 24.8, 2.18, '$72B', ['S&P 500', 'Dividend Aristocrats']],
  ['ECL', 'Ecolab Inc.', 'Materials', 'Water & Hygiene Tech', 248.2, 0.96, 36.4, 0.92, '$71B', ['S&P 500', 'Dividend Aristocrats']],
  ['FCX', 'Freeport-McMoRan Inc.', 'Materials', 'Copper & Gold Mining', 44.8, 1.54, 31.2, 1.34, '$64B', ['S&P 500']],
  ['NEM', 'Newmont Corporation', 'Materials', 'World’s Largest Gold Miner', 43.2, 0.54, 18.6, 2.31, '$49B', ['S&P 500']],
  ['NUE', 'Nucor Corporation', 'Materials', 'Steel & Recycling', 152.4, 1.38, 14.8, 1.42, '$36B', ['S&P 500', 'Dividend Aristocrats']],
  ['DOW', 'Dow Inc.', 'Materials', 'Specialty Chemicals', 46.8, 1.18, 22.4, 5.98, '$33B', ['S&P 100', 'S&P 500']],
];

const ASSET_UNIVERSE = RAW_INDEX_CATALOG.map((row) => {
  const [
    symbol,
    name,
    gicsSector,
    industry,
    refPrice,
    beta,
    peRatio,
    dividendYield,
    marketCap,
    indices,
    binancePair = null,
    yahooSymbolOverride = null,
  ] = row;

  const yahooSymbol = yahooSymbolOverride || symbol.replace('.', '-');
  const assetClass =
    gicsSector === 'Crypto'
      ? 'Crypto'
      : gicsSector === 'Commodities'
      ? 'Commodity'
      : gicsSector === 'ETF & Indices'
      ? symbol === 'TLT'
        ? 'Bond ETF'
        : 'ETF'
      : 'Equity';

  const refVol = Math.max(0.12, Math.min(0.85, Number((beta * 0.21 + 0.04).toFixed(2))));
  const annualDividendPerShare = Number(((refPrice * dividendYield) / 100).toFixed(2));

  return {
    symbol,
    name,
    gicsSector,
    sector: industry,
    assetClass,
    indices: indices || ['S&P 500'],
    binancePair,
    yahooSymbol,
    refPrice,
    beta,
    refVol,
    peRatio,
    dividendYield,
    annualDividendPerShare,
    exDivDate: dividendYield > 0 ? '2026-12-15' : 'N/A',
    payDate: dividendYield > 0 ? '2027-01-15' : 'N/A',
    marketCap,
  };
});

const INDEX_FILTER_OPTIONS = [
  'ALL',
  'S&P 100',
  'S&P 500',
  'ETF & Indices',
  'Dividend Aristocrats',
  'Crypto & Commodities',
];

const GICS_SECTOR_OPTIONS = [
  'ALL',
  'Technology',
  'Communication',
  'Consumer',
  'Financials',
  'Healthcare',
  'Industrials',
  'Energy',
  'Utilities',
  'Real Estate',
  'Materials',
  'ETF & Indices',
  'Crypto',
];

const MACRO_EVENTS = [
  { id: 'ev-1', date: '2026-11-25', time: '14:30 CET', category: 'Macro', title: 'US Core PCE Price Index (MoM)', impact: 'High', forecast: '0.2%', previous: '0.3%' },
  { id: 'ev-2', date: '2026-12-04', time: '14:30 CET', category: 'Macro', title: 'US Non-Farm Payrolls & Unemployment Rate', impact: 'High', forecast: '165K / 4.1%', previous: '158K / 4.1%' },
  { id: 'ev-3', date: '2026-12-11', time: '14:30 CET', category: 'Macro', title: 'US Consumer Price Index (CPI YoY)', impact: 'High', forecast: '2.5%', previous: '2.6%' },
  { id: 'ev-4', date: '2026-12-18', time: '20:00 CET', category: 'Central Bank', title: 'FOMC Interest Rate Decision & Dot Plot', impact: 'Critical', forecast: '4.25%', previous: '4.50%' },
  { id: 'ev-5', date: '2027-01-28', time: '22:05 CET', category: 'Earnings', title: 'Microsoft (MSFT) & Meta (META) Q2/Q4 Earnings', impact: 'High', forecast: 'EPS $3.14 / $6.72', previous: 'Beat +5.1%' },
  { id: 'ev-6', date: '2027-02-24', time: '22:20 CET', category: 'Earnings', title: 'NVIDIA (NVDA) Q4 FY27 Earnings Release', impact: 'Critical', forecast: 'EPS $0.88', previous: 'Beat +9.4%' },
];

const STRESS_SCENARIOS = [
  { id: 'gfc2008', nameEn: '2008 Global Financial Crisis', nameCz: 'Globální finanční krize 2008', equityShock: -0.38, techShock: -0.44, cryptoShock: -0.65, goldShock: 0.14, bondShock: 0.12 },
  { id: 'rate2022', nameEn: '2022 Inflation & Rate Hike Shock', nameCz: 'Inflační šok & růst sazeb 2022', equityShock: -0.19, techShock: -0.33, cryptoShock: -0.58, goldShock: -0.02, bondShock: -0.24 },
  { id: 'ai_bust', nameEn: 'AI & Semiconductor Valuation Reset', nameCz: 'Korekce valuací AI a polovodičů', equityShock: -0.14, techShock: -0.36, cryptoShock: -0.28, goldShock: 0.06, bondShock: 0.05 },
  { id: 'crypto_winter', nameEn: 'Crypto Liquidity Winter (-65% BTC)', nameCz: 'Krypto zima (-65 % BTC)', equityShock: -0.04, techShock: -0.07, cryptoShock: -0.65, goldShock: 0.03, bondShock: 0.02 },
];

// ============================================================================
// 2. BILINGUAL FINANCIAL GLOSSARY & PLAIN-ENGLISH ANALOGIES
// ============================================================================

const GLOSSARY_TERMS = {
  beta: {
    en: {
      title: 'Beta Coefficient (β)',
      badge: 'Market Sensitivity',
      summary: 'Measures how wildly an asset moves compared to the overall S&P 500 market (Beta = 1.00).',
      analogy: 'Think of the S&P 500 as a steady passenger ferry (β = 1.0). A speedboat (NVDA β = 1.68, BTC β = 2.35) shoots ahead in calm water but bounces violently in storms. A heavy cargo ship (KO β = 0.58, Gold β = 0.14) barely rocks when waves hit.',
      rule: 'β < 0.80 = Defensive / Calmer • β ≈ 1.00 = Market Pace • β > 1.30 = Aggressive / High Swing',
    },
    cz: {
      title: 'Koeficient Beta (β)',
      badge: 'Citlivost na trh',
      summary: 'Měří, jak prudce se aktivum hýbe ve srovnání s celým trhem S&P 500 (Beta = 1,00).',
      analogy: 'Představ si index S&P 500 jako velký trajekt (β = 1,0). Rychlý motorový člun (NVDA β = 1,68, BTC β = 2,35) vystřelí dopředu za klidného počasí, ale v bouři prudce skáče. Těžká nákladní loď (Coca-Cola β = 0,58, Zlato β = 0,14) se ani ve vlnách skoro nekýve.',
      rule: 'β < 0,80 = Defenzivní / Klidnější • β ≈ 1,00 = Tempo trhu • β > 1,30 = Agresivní / Velké výkyvy',
    },
  },
  stability: {
    en: {
      title: 'AI Stability Score (0–100)',
      badge: 'Downside Resilience',
      summary: 'A composite 0–100 score combining Beta sensitivity and historical annualized volatility.',
      analogy: 'Like a vehicle safety rating: 75+ is an armored SUV built to protect capital during market storms; below 45 is a Formula 1 race car built for speed, not comfort.',
      rule: '75–100 = Defensive Core • 50–74 = Balanced Growth • 0–49 = High-Beta Speculative',
    },
    cz: {
      title: 'AI Skóre stability (0–100)',
      badge: 'Odolnost proti propadům',
      summary: 'Souhrnný ukazatel 0–100 kombinující koeficient Beta a historickou volatilitu aktiva.',
      analogy: 'Jako bezpečnostní hodnocení auta: 75+ je pancéřované SUV chránící kapitál v bouři; pod 45 je formule F1 stavěná na rychlost, nikoli na klidnou jízdu.',
      rule: '75–100 = Defenzivní jádro • 50–74 = Vyvážený růst • 0–49 = Vysoce kolísavé',
    },
  },
  rsi: {
    en: {
      title: 'RSI (14) — Relative Strength Index',
      badge: 'Momentum Gauge (0–100)',
      summary: 'Measures whether recent price moves have pushed an asset too far, too fast.',
      analogy: 'Like a stretched rubber band: above 70 means buyers stretched the price up quickly (overbought / overheated); below 30 means sellers stretched it down (oversold / potential bargain).',
      rule: 'RSI > 70 = Overbought (Caution) • 30–70 = Healthy Neutral • RSI < 30 = Oversold (Watch for bounce)',
    },
    cz: {
      title: 'RSI (14) — Index relativní síly',
      badge: 'Měřič přehřátí trhu (0–100)',
      summary: 'Ukazuje, zda nedávný pohyb ceny nevytlačil aktivum příliš rychle do extrému.',
      analogy: 'Jako natažená gumička: nad 70 znamená, že kupci cenu rychle natáhli nahoru (překoupený trh); pod 30 znamená, že ji prodejci stlačili dolů (přeprodaný trh).',
      rule: 'RSI > 70 = Překoupeno (Pozor) • 30–70 = Neutrální pásmo • RSI < 30 = Přeprodáno',
    },
  },
  sma: {
    en: {
      title: 'SMA 50 & SMA 200 (Moving Averages)',
      badge: 'Trend Direction',
      summary: 'The average closing price over the last 50 days (medium trend) and 200 days (institutional long-term trend).',
      analogy: 'Price is a runner; SMA 200 is the long-term highway. Running above SMA 200 signals a healthy uptrend; dropping below it warns of a structural bear trend.',
      rule: 'Price > SMA 50 > SMA 200 = Strong Uptrend • SMA 50 crossing above SMA 200 = Golden Cross',
    },
    cz: {
      title: 'SMA 50 & SMA 200 (Klouzavé průměry)',
      badge: 'Směr hlavního trendu',
      summary: 'Průměrná zavírací cena za posledních 50 dnů (střední trend) a 200 dnů (hlavní institucionální trend).',
      analogy: 'Cena je běžec a SMA 200 je dlouhodobá dálnice. Běh nad SMA 200 značí zdravý růstový trend; pokles pod tuto hranici varuje před oslabením.',
      rule: 'Cena > SMA 50 > SMA 200 = Silný růstový trend • Křížení SMA 50 nad 200 = Zlatý kříž',
    },
  },
  pe_ratio: {
    en: {
      title: 'P/E Ratio (Price-to-Earnings)',
      badge: 'Valuation Multiple',
      summary: 'How many dollars investors pay today for $1 of the company’s annual net profit.',
      analogy: 'If you buy a coffee shop for $200,000 that earns $20,000 profit per year, your P/E is 10x (10 years to earn back the price). High-growth tech often trades at 35x–60x.',
      rule: '10–20x = Value / Mature • 20–35x = Quality Compounder • 45x+ = High Growth Expectations',
    },
    cz: {
      title: 'P/E Ratio (Cena / Zisk na akcii)',
      badge: 'Ocenění firmy',
      summary: 'Kolik dolarů dnes investoři platí za 1 dolar ročního čistého zisku firmy.',
      analogy: 'Když koupíš kavárnu za 2 mil. Kč a ta vydělá 200 tis. Kč ročně, P/E je 10 (10 let návratnosti). Růstové technologické firmy mívají P/E 35–60.',
      rule: '10–20 = Hodnotová / Zralá firma • 20–35 = Kvalitní růst • 45+ = Vysoká očekávání',
    },
  },
  dividend: {
    en: {
      title: 'Dividend Yield (%)',
      badge: 'Passive Cash Flow',
      summary: 'Annual cash payout distributed to shareholders as a percentage of the current share price.',
      analogy: 'Like rental income from an apartment: even if the apartment’s market price fluctuates, the tenant still pays rent every quarter.',
      rule: '0% = Reinvested for growth • 2%–4% = Healthy Dividend Aristocrat • >6% = Check sustainability',
    },
    cz: {
      title: 'Dividendový výnos (%)',
      badge: 'Pasivní příjem v hotovosti',
      summary: 'Roční hotovostní výplata akcionářům vyjádřená v procentech z aktuální ceny akcie.',
      analogy: 'Jako nájem z bytu: i když tržní cena bytu kolísá, nájemník ti každé čtvrtletí posílá hotovost na účet.',
      rule: '0 % = Firma vše reinvestuje do růstu • 2–4 % = Stabilní dividendová akcie • >6 % = Ověř udržitelnost',
    },
  },
  sharpe: {
    en: {
      title: 'Sharpe Ratio',
      badge: 'Risk-Adjusted Return',
      summary: 'Measures how much excess return you earn per unit of volatility endured.',
      analogy: 'Two hikers reach the same peak: one took a safe trail (Sharpe 1.6), the other climbed a cliff without a rope (Sharpe 0.4). Higher Sharpe means smarter risk.',
      rule: '< 0.5 = Weak reward for risk • 1.0+ = Institutional Good • 1.5+ = Superior Risk-Adjusted Return',
    },
    cz: {
      title: 'Sharpe Ratio',
      badge: 'Výnos očištěný o riziko',
      summary: 'Měří, kolik nadvýnosu získáváš za každou jednotku podstoupené volatility.',
      analogy: 'Dva turisté vylezou na stejný vrchol: první šel bezpečnou cestou (Sharpe 1,6), druhý lezl po skále bez lana (Sharpe 0,4). Vyšší Sharpe = chytřejší riziko.',
      rule: '< 0,5 = Slabá odměna za riziko • 1,0+ = Dobrý výsledek • 1,5+ = Špičkový poměr výnos/riziko',
    },
  },
  max_drawdown: {
    en: {
      title: 'Max Drawdown',
      badge: 'Worst Peak-to-Trough Drop',
      summary: 'The largest percentage drop from a historical peak to a subsequent trough.',
      analogy: 'Measures the deepest underwater breath-hold your portfolio required before recovering to new highs.',
      rule: '< 15% = Conservative • 15%–30% = Normal Equity Cycle • > 50% = Deep Bear / Crypto Volatility',
    },
    cz: {
      title: 'Max Drawdown (Maximální propad)',
      badge: 'Největší pokles z vrcholu na dno',
      summary: 'Největší procentuální ztráta hodnoty z historického maxima na následující dno.',
      analogy: 'Ukazuje, jak hluboko pod hladinu se aktivum v minulosti potopilo, než se znovu vynořilo na nová maxima.',
      rule: '< 15 % = Konzervativní • 15–30 % = Běžný akciový cyklus • > 50 % = Hluboký propad',
    },
  },
};

// ============================================================================
// 3. QUANTITATIVE & FORMATTING HELPERS (ZERO RANDOM PRICE TICKS)
// ============================================================================

function formatCurrency(val, decimals = 2, currency = 'USD', usdCzkRate = 23.4) {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—';
  const converted = currency === 'CZK' ? val * usdCzkRate : val;
  const abs = Math.abs(converted);
  const d = currency === 'CZK' ? (abs >= 100 ? 0 : 2) : abs >= 1000 ? 2 : abs < 1 ? 4 : decimals;
  return new Intl.NumberFormat(currency === 'CZK' ? 'cs-CZ' : 'en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(converted);
}

function formatCompactNumber(num) {
  if (!num || !Number.isFinite(num)) return '—';
  if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return num.toFixed(0);
}

function calculateStabilityMetrics(beta, annualizedVol) {
  const b = Number.isFinite(beta) ? beta : 1.0;
  const v = Number.isFinite(annualizedVol) ? annualizedVol : 0.25;
  const betaPenalty = Math.max(0, b - 0.35) * 26;
  const volPenalty = Math.max(0, v - 0.1) * 65;
  const rawScore = Math.round(Math.max(8, Math.min(98, 100 - betaPenalty - volPenalty)));

  if (rawScore >= 72) {
    return {
      score: rawScore,
      tier: 'Defensive',
      labelEn: 'Very Steady',
      labelCz: 'Velmi stabilní',
      badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      barColor: 'bg-emerald-400',
    };
  }
  if (rawScore >= 46) {
    return {
      score: rawScore,
      tier: 'Balanced',
      labelEn: 'Market Pace',
      labelCz: 'Tempo trhu',
      badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
      barColor: 'bg-cyan-400',
    };
  }
  return {
    score: rawScore,
    tier: 'High-Beta',
    labelEn: 'Wild Swings',
    labelCz: 'Vysoké výkyvy',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    barColor: 'bg-amber-400',
  };
}

function computeTechnicalIndicators(candles) {
  if (!Array.isArray(candles) || candles.length === 0) {
    return {
      sma50: [],
      sma200: [],
      rsi14: [],
      latestRsi: 50,
      latestSma50: null,
      latestSma200: null,
      maxDrawdownPct: 0,
      sharpeRatio: 0,
      realizedVolPct: 0,
    };
  }

  const closes = candles.map((c) => c.close);
  const sma50 = closes.map((_, idx) => {
    const win = Math.min(50, idx + 1);
    if (win < 5) return null;
    let sum = 0;
    for (let i = idx - win + 1; i <= idx; i++) sum += closes[i];
    return sum / win;
  });

  const sma200 = closes.map((_, idx) => {
    const win = Math.min(200, idx + 1);
    if (win < 15) return null;
    let sum = 0;
    for (let i = idx - win + 1; i <= idx; i++) sum += closes[i];
    return sum / win;
  });

  // Wilder's RSI(14)
  const rsi14 = new Array(closes.length).fill(50);
  const period = 14;
  if (closes.length > period) {
    let gainSum = 0;
    let lossSum = 0;
    for (let i = 1; i <= period; i++) {
      const diff = closes[i] - closes[i - 1];
      if (diff >= 0) gainSum += diff;
      else lossSum -= diff;
    }
    let avgGain = gainSum / period;
    let avgLoss = lossSum / period;
    rsi14[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

    for (let i = period + 1; i < closes.length; i++) {
      const diff = closes[i] - closes[i - 1];
      const gain = diff > 0 ? diff : 0;
      const loss = diff < 0 ? -diff : 0;
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
      rsi14[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    }
  }

  // Max Drawdown & Annualized Sharpe from series
  let peak = closes[0];
  let maxDd = 0;
  const returns = [];
  for (let i = 0; i < closes.length; i++) {
    if (closes[i] > peak) peak = closes[i];
    const dd = peak > 0 ? ((peak - closes[i]) / peak) * 100 : 0;
    if (dd > maxDd) maxDd = dd;
    if (i > 0 && closes[i - 1] > 0) {
      returns.push((closes[i] - closes[i - 1]) / closes[i - 1]);
    }
  }

  let sharpe = 0.85;
  let realizedVolPct = 20;
  if (returns.length > 5) {
    const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance =
      returns.reduce((acc, r) => acc + Math.pow(r - mean, 2), 0) / (returns.length - 1);
    const dailyStd = Math.sqrt(variance);
    realizedVolPct = dailyStd * Math.sqrt(252) * 100;
    const rfDaily = 0.0425 / 252;
    sharpe = dailyStd > 0 ? ((mean - rfDaily) / dailyStd) * Math.sqrt(252) : 0;
  }

  return {
    sma50,
    sma200,
    rsi14,
    latestRsi: rsi14[rsi14.length - 1] ?? 50,
    latestSma50: sma50[sma50.length - 1] ?? null,
    latestSma200: sma200[sma200.length - 1] ?? null,
    maxDrawdownPct: Number(maxDd.toFixed(2)),
    sharpeRatio: Number(Math.max(-2.5, Math.min(4.0, sharpe)).toFixed(2)),
    realizedVolPct: Number(realizedVolPct.toFixed(1)),
  };
}

// Deterministic historical baseline curve (no Math.random ticks) when external CORS blocks Yahoo
function buildDeterministicHistory(symbol, anchorPrice, beta, timeframe) {
  const count = timeframe === '1D' ? 60 : timeframe === '1W' ? 70 : timeframe === '1M' ? 90 : 140;
  let seed = 0;
  for (let i = 0; i < symbol.length; i++) {
    seed = (seed * 31 + symbol.charCodeAt(i)) % 100000;
  }
  const pseudo = (n) => {
    const x = Math.sin(seed + n * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };

  const stepMs =
    timeframe === '1D'
      ? 15 * 60 * 1000
      : timeframe === '1W'
      ? 4 * 3600 * 1000
      : 24 * 3600 * 1000;
  const now = Date.now();
  const volScale = (beta || 1.0) * (timeframe === '1D' ? 0.0035 : 0.012);

  // Walk backwards from anchorPrice so the latest bar matches the exact reference/live price
  const rawCloses = new Array(count);
  rawCloses[count - 1] = anchorPrice;
  for (let i = count - 2; i >= 0; i--) {
    const wave = Math.sin((i + seed) * 0.19) * 0.45 + (pseudo(i) - 0.48);
    const pctMove = wave * volScale;
    rawCloses[i] = Math.max(0.5, rawCloses[i + 1] / (1 + pctMove));
  }

  return rawCloses.map((close, i) => {
    const open = i === 0 ? close * 0.998 : rawCloses[i - 1];
    const spread = Math.abs(close - open) + close * volScale * (0.4 + pseudo(i + 300) * 0.6);
    const high = Math.max(open, close) + spread * 0.55;
    const low = Math.max(0.1, Math.min(open, close) - spread * 0.55);
    const volume = Math.round((1500000 + pseudo(i + 700) * 4500000) * Math.max(0.4, beta));
    return {
      time: now - (count - 1 - i) * stepMs,
      open,
      high,
      low,
      close,
      volume,
    };
  });
}

// ============================================================================
// 4. REUSABLE UI COMPONENTS: CONCEPT TOOLTIP, GLOSSARY, MODALS & CHARTS
// ============================================================================

function ConceptTooltip({ termId, label, beginnerHints, lang = 'en', onOpenGlossary, align = 'left' }) {
  const [open, setOpen] = useState(false);
  const term = GLOSSARY_TERMS[termId]?.[lang] || GLOSSARY_TERMS[termId]?.en;

  if (!term) return <span>{label}</span>;

  return (
    <span
      className="relative inline-flex items-center gap-1 group"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <span>{label}</span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label={`Explain ${term.title}`}
        className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold transition cursor-pointer ${
          beginnerHints
            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500 hover:text-slate-950'
            : 'bg-slate-800 text-slate-400 hover:text-white'
        }`}
      >
        ?
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-50 top-full mt-2 w-72 p-3.5 rounded-xl bg-slate-950/95 border border-cyan-500/40 shadow-2xl text-left backdrop-blur-xl ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold text-white">{term.title}</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-cyan-500/15 text-cyan-300">
              {term.badge}
            </span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed mb-2">{term.summary}</p>
          <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 text-[11px] text-emerald-300/90 leading-relaxed mb-2">
            {term.analogy}
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-slate-800">
            <span className="text-[10px] font-mono text-slate-400">{term.rule.split('•')[0]}</span>
            {onOpenGlossary && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenGlossary(termId);
                }}
                className="text-[10px] font-semibold text-cyan-400 hover:underline cursor-pointer"
              >
                {lang === 'cz' ? 'Slovník →' : 'Glossary →'}
              </button>
            )}
          </div>
        </div>
      )}
    </span>
  );
}

function ComplianceAuthGate({ onUnlock, lang, setLang }) {
  const [username, setUsername] = useState('Analyst_Desk');
  const [accepted, setAccepted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!accepted || !username.trim()) return;
    onUnlock(username.trim());
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-xl w-full rounded-2xl bg-[#0b1120] border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-xl">
              A
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                ApexInvest <span className="text-emerald-400">AI Terminal</span>
              </h1>
              <p className="text-xs text-slate-400 font-mono">
                {lang === 'cz'
                  ? 'Čistý AI investiční výzkum & analýza rizik portfolia'
                  : 'Pure AI Investment Research & Portfolio Risk Diagnostics'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-mono">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 rounded cursor-pointer ${
                lang === 'en' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('cz')}
              className={`px-2 py-1 rounded cursor-pointer ${
                lang === 'cz' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400'
              }`}
            >
              CZ
            </button>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2.5 text-xs text-slate-300 leading-relaxed">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              {lang === 'cz'
                ? 'Povinné právní upozornění & AI Disclaimer'
                : 'Mandatory Legal & AI Research Disclaimer'}
            </span>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
            <li>
              {lang === 'cz'
                ? 'Veškeré výstupy, skóre stability, technické skeny a AI komentáře slouží výhradně pro vzdělávací a analytické účely.'
                : 'All outputs, stability scores, technical scans, and AI analyses are generated strictly for educational and analytical research purposes.'}
            </li>
            <li>
              {lang === 'cz'
                ? 'Aplikace neposkytuje regulované investiční poradenství ani doporučení k nákupu či prodeji cenných papírů.'
                : 'This platform does not provide regulated financial advice, investment recommendations, or brokerage execution.'}
            </li>
            <li>
              {lang === 'cz'
                ? 'Uživatel přebírá 100 % odpovědnosti za svá investiční rozhodnutí a zprošťuje tvůrce jakékoliv odpovědnosti.'
                : 'You assume 100% responsibility for your own investment decisions and release the creators from any liability.'}
            </li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
              {lang === 'cz' ? 'Název analytického profilu' : 'Research Workspace Handle'}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/80 border border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-emerald-500"
            />
            <span className="text-xs text-slate-300 leading-relaxed">
              {lang === 'cz'
                ? 'Beru na vědomí, že jde o AI analytický nástroj bez regulovaného investičního poradenství, a nesu plnou odpovědnost za svá rozhodnutí.'
                : 'I understand and accept that ApexInvest AI Terminal is an educational AI research tool, not regulated financial advice, and I assume full responsibility for my decisions.'}
            </span>
          </label>

          <button
            type="submit"
            disabled={!accepted || !username.trim()}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 font-bold text-sm hover:opacity-95 transition disabled:opacity-40 cursor-pointer"
          >
            {lang === 'cz' ? 'Vstoupit do AI Terminálu →' : 'Launch AI Research Terminal →'}
          </button>
        </form>
      </div>
    </div>
  );
}

function GlossaryModal({ isOpen, onClose, initialTermId, lang }) {
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(initialTermId || 'beta');

  useEffect(() => {
    if (initialTermId && GLOSSARY_TERMS[initialTermId]) {
      setActiveId(initialTermId);
    }
  }, [initialTermId]);

  if (!isOpen) return null;

  const entries = Object.entries(GLOSSARY_TERMS).filter(([_, obj]) => {
    const item = obj[lang] || obj.en;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.analogy.toLowerCase().includes(q)
    );
  });

  const selected = GLOSSARY_TERMS[activeId]?.[lang] || GLOSSARY_TERMS.beta[lang];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-3xl w-full rounded-2xl bg-[#0b1120] border border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-white text-base">
              {lang === 'cz'
                ? 'Finanční slovník & Praktické analogie'
                : 'Financial Concept Dictionary & Analogies'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 min-h-[380px]">
          <div className="border-r border-slate-800 p-3 space-y-2 bg-slate-950/60">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'cz' ? 'Hledat pojem (např. Beta)...' : 'Search term (e.g. Beta)...'}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:border-cyan-500 focus:outline-none"
            />
            <div className="space-y-1 max-h-72 overflow-y-auto">
              {entries.map(([key, obj]) => {
                const item = obj[lang] || obj.en;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveId(key)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition cursor-pointer ${
                      activeId === key
                        ? 'bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30'
                        : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-2 p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-lg font-bold text-white">{selected.title}</h4>
              <span className="px-2 py-0.5 rounded-md text-xs font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                {selected.badge}
              </span>
            </div>

            <div className="space-y-1">
              <div className="text-[11px] font-mono uppercase text-slate-400">
                {lang === 'cz' ? 'Co to znamená' : 'Plain-Language Definition'}
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{selected.summary}</p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
              <div className="text-[11px] font-mono uppercase text-emerald-400 font-bold">
                {lang === 'cz' ? 'Přirovnání z reálného života' : 'Real-World Analogy'}
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{selected.analogy}</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">
                {lang === 'cz' ? 'Rychlé pravidlo pro praxi' : 'Rule of Thumb'}
              </div>
              <div className="text-xs font-mono text-cyan-300">{selected.rule}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DataFeedModal({ isOpen, onClose, apiKeys, onSaveKeys, onRefreshNow, lang }) {
  const [finnhub, setFinnhub] = useState(apiKeys.finnhub || '');
  const [alphaVantage, setAlphaVantage] = useState(apiKeys.alphaVantage || '');
  const [gemini, setGemini] = useState(apiKeys.gemini || '');

  useEffect(() => {
    setFinnhub(apiKeys.finnhub || '');
    setAlphaVantage(apiKeys.alphaVantage || '');
    setGemini(apiKeys.gemini || '');
  }, [apiKeys, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveKeys({
      finnhub: finnhub.trim(),
      alphaVantage: alphaVantage.trim(),
      gemini: gemini.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-lg w-full rounded-2xl bg-[#0b1120] border border-slate-800 p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-white text-base">
              {lang === 'cz'
                ? 'Živá tržní data & AI API konektory'
                : 'Live Market Data & AI API Connectors'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          {lang === 'cz'
            ? 'Kryptoměny a zlato (BTC, ETH, SOL, GOLD) běží živě přes veřejné Binance REST API bez nutnosti klíče. Pro živé kotace akcií S&P 100 / S&P 500 a plný Gemini AI model můžeš vložit své bezplatné API klíče (uloží se pouze lokálně v prohlížeči).'
            : 'Crypto & Gold (BTC, ETH, SOL, GOLD) stream live via public Binance REST API with zero keys. Add free Finnhub / Alpha Vantage / Gemini keys below for live S&P 100 / S&P 500 quotes and generative AI research (stored locally in your browser only).'}
        </p>

        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">
              Finnhub API Key (Live US Stocks & ETFs)
            </label>
            <input
              type="password"
              value={finnhub}
              onChange={(e) => setFinnhub(e.target.value)}
              placeholder="d0abc123..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">
              Alpha Vantage API Key (Backup Stock Quotes)
            </label>
            <input
              type="password"
              value={alphaVantage}
              onChange={(e) => setAlphaVantage(e.target.value)}
              placeholder="ABCD1234..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">
              Google Gemini API Key (Live LLM Research Copilot)
            </label>
            <input
              type="password"
              value={gemini}
              onChange={(e) => setGemini(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white font-mono focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onRefreshNow}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {lang === 'cz' ? 'Aktualizovat data teď' : 'Sync Feeds Now'}
            </button>

            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {lang === 'cz' ? 'Uložit klíče' : 'Save Connectors'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FinancialChart({
  candles,
  compareCandles,
  compareSymbol,
  primarySymbol,
  chartType,
  indicators,
  showRsi,
  lang,
}) {
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!Array.isArray(candles) || candles.length < 2) {
    return (
      <div className="h-80 flex items-center justify-center text-xs text-slate-400 font-mono">
        {lang === 'cz' ? 'Načítám tržní data grafu...' : 'Loading market chart series...'}
      </div>
    );
  }

  const isCompareMode = Array.isArray(compareCandles) && compareCandles.length >= 2 && compareSymbol;
  const width = 920;
  const mainHeight = showRsi ? 245 : 320;
  const rsiHeight = showRsi ? 85 : 0;
  const totalHeight = mainHeight + rsiHeight + 24;
  const padL = 14;
  const padR = 64;
  const padT = 16;
  const padB = 22;
  const plotW = width - padL - padR;
  const plotH = mainHeight - padT - padB;

  const basePrimary = candles[0].close || 1;
  const primaryNorm = candles.map((c) => ((c.close - basePrimary) / basePrimary) * 100);

  let compareNorm = [];
  if (isCompareMode) {
    const len = Math.min(candles.length, compareCandles.length);
    const slice = compareCandles.slice(compareCandles.length - len);
    const baseCmp = slice[0]?.close || 1;
    compareNorm = candles.map((_, idx) => {
      const cIdx = idx - (candles.length - slice.length);
      if (cIdx < 0 || !slice[cIdx]) return 0;
      return ((slice[cIdx].close - baseCmp) / baseCmp) * 100;
    });
  }

  let minVal = Infinity;
  let maxVal = -Infinity;

  if (isCompareMode) {
    for (let i = 0; i < candles.length; i++) {
      minVal = Math.min(minVal, primaryNorm[i], compareNorm[i] ?? 0);
      maxVal = Math.max(maxVal, primaryNorm[i], compareNorm[i] ?? 0);
    }
  } else {
    for (let i = 0; i < candles.length; i++) {
      const c = candles[i];
      minVal = Math.min(minVal, c.low);
      maxVal = Math.max(maxVal, c.high);
      if (indicators.sma50 && Number.isFinite(indicators.sma50[i])) {
        minVal = Math.min(minVal, indicators.sma50[i]);
        maxVal = Math.max(maxVal, indicators.sma50[i]);
      }
      if (indicators.sma200 && Number.isFinite(indicators.sma200[i])) {
        minVal = Math.min(minVal, indicators.sma200[i]);
        maxVal = Math.max(maxVal, indicators.sma200[i]);
      }
    }
  }

  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal) || maxVal === minVal) {
    minVal = (candles[0]?.close || 100) * 0.98;
    maxVal = (candles[0]?.close || 100) * 1.02;
  }
  const rangePad = (maxVal - minVal) * 0.08 || 1;
  minVal -= rangePad;
  maxVal += rangePad;

  const xAt = (i) => padL + (i / Math.max(1, candles.length - 1)) * plotW;
  const yAt = (v) => padT + ((maxVal - v) / (maxVal - minVal)) * plotH;

  const buildLinePath = (arr) =>
    arr
      .map((val, i) => (Number.isFinite(val) ? `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(val).toFixed(1)}` : ''))
      .filter(Boolean)
      .join(' ');

  const closeLinePath = buildLinePath(isCompareMode ? primaryNorm : candles.map((c) => c.close));
  const compareLinePath = isCompareMode ? buildLinePath(compareNorm) : '';
  const sma50Path = !isCompareMode && indicators.sma50 ? buildLinePath(indicators.sma50) : '';
  const sma200Path = !isCompareMode && indicators.sma200 ? buildLinePath(indicators.sma200) : '';

  const areaPath = `${closeLinePath} L${xAt(candles.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;

  const activeIdx = hoverIdx !== null && candles[hoverIdx] ? hoverIdx : candles.length - 1;
  const activeBar = candles[activeIdx];
  const candleW = Math.max(2.5, Math.min(10, (plotW / candles.length) * 0.62));

  const gridLevels = [0, 0.25, 0.5, 0.75, 1].map((t) => minVal + t * (maxVal - minVal));

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
    setHoverIdx(Math.round(ratio * (candles.length - 1)));
  };

  return (
    <div className="space-y-2">
      {/* Interactive Crosshair Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800/80">
        {isCompareMode ? (
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-emerald-400 font-bold">
              {primarySymbol}: {primaryNorm[activeIdx] >= 0 ? '+' : ''}
              {primaryNorm[activeIdx]?.toFixed(2)}%
            </span>
            <span className="text-cyan-400 font-bold">
              {compareSymbol}: {compareNorm[activeIdx] >= 0 ? '+' : ''}
              {compareNorm[activeIdx]?.toFixed(2)}%
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <span>
              O: <strong className="text-slate-200">{formatCurrency(activeBar.open)}</strong>
            </span>
            <span>
              H: <strong className="text-emerald-400">{formatCurrency(activeBar.high)}</strong>
            </span>
            <span>
              L: <strong className="text-rose-400">{formatCurrency(activeBar.low)}</strong>
            </span>
            <span>
              C: <strong className="text-white">{formatCurrency(activeBar.close)}</strong>
            </span>
            <span>
              Vol: <strong className="text-slate-300">{formatCompactNumber(activeBar.volume)}</strong>
            </span>
          </div>
        )}
        <span className="text-slate-500">
          {new Date(activeBar.time).toLocaleDateString()}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${totalHeight}`}
        className="w-full h-auto select-none overflow-visible"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="apexAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal Grid & Right Axis Labels */}
        {gridLevels.map((lvl, idx) => {
          const y = yAt(lvl);
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#1e293b"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={width - padR + 6}
                y={y + 4}
                fill="#64748b"
                fontSize="10"
                fontFamily="monospace"
              >
                {isCompareMode ? `${lvl >= 0 ? '+' : ''}${lvl.toFixed(1)}%` : lvl >= 1000 ? lvl.toFixed(0) : lvl.toFixed(2)}
              </text>
            </g>
          );
        })}

        {/* Zero line in Compare Overlay Mode */}
        {isCompareMode && 0 >= minVal && 0 <= maxVal && (
          <line
            x1={padL}
            y1={yAt(0)}
            x2={width - padR}
            y2={yAt(0)}
            stroke="#475569"
            strokeWidth="1"
          />
        )}

        {/* Primary Series: Compare Line, Area Line, or Candlesticks */}
        {isCompareMode ? (
          <>
            <path d={closeLinePath} fill="none" stroke="#10b981" strokeWidth="2.4" />
            <path d={compareLinePath} fill="none" stroke="#22d3ee" strokeWidth="2.2" />
          </>
        ) : chartType === 'area' ? (
          <>
            <path d={areaPath} fill="url(#apexAreaGrad)" />
            <path d={closeLinePath} fill="none" stroke="#10b981" strokeWidth="2.2" />
          </>
        ) : (
          candles.map((c, i) => {
            const x = xAt(i);
            const isUp = c.close >= c.open;
            const color = isUp ? '#10b981' : '#f43f5e';
            const top = yAt(Math.max(c.open, c.close));
            const bot = yAt(Math.min(c.open, c.close));
            const bodyH = Math.max(1.5, bot - top);
            return (
              <g key={i}>
                <line x1={x} y1={yAt(c.high)} x2={x} y2={yAt(c.low)} stroke={color} strokeWidth="1.2" />
                <rect
                  x={x - candleW / 2}
                  y={top}
                  width={candleW}
                  height={bodyH}
                  fill={color}
                  rx="0.8"
                />
              </g>
            );
          })
        )}

        {/* SMA 50 & SMA 200 Overlays */}
        {sma50Path && <path d={sma50Path} fill="none" stroke="#38bdf8" strokeWidth="1.6" />}
        {sma200Path && <path d={sma200Path} fill="none" stroke="#f59e0b" strokeWidth="1.6" />}

        {/* Hover Crosshair */}
        {hoverIdx !== null && (
          <line
            x1={xAt(hoverIdx)}
            y1={padT}
            x2={xAt(hoverIdx)}
            y2={mainHeight - padB}
            stroke="#94a3b8"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
        )}

        {/* RSI (14) Oscillator Sub-Panel */}
        {showRsi && Array.isArray(indicators.rsi14) && (
          <g transform={`translate(0, ${mainHeight + 8})`}>
            <rect
              x={padL}
              y={0}
              width={plotW}
              height={rsiHeight}
              fill="#060b16"
              stroke="#1e293b"
              rx="4"
            />
            {/* 70 Overbought & 30 Oversold Bands */}
            <line
              x1={padL}
              y1={rsiHeight * 0.3}
              x2={width - padR}
              y2={rsiHeight * 0.3}
              stroke="#f43f5e"
              strokeOpacity="0.45"
              strokeDasharray="3 3"
            />
            <line
              x1={padL}
              y1={rsiHeight * 0.7}
              x2={width - padR}
              y2={rsiHeight * 0.7}
              stroke="#10b981"
              strokeOpacity="0.45"
              strokeDasharray="3 3"
            />
            <text x={width - padR + 6} y={rsiHeight * 0.3 + 3} fill="#f43f5e" fontSize="9" fontFamily="monospace">
              70
            </text>
            <text x={width - padR + 6} y={rsiHeight * 0.7 + 3} fill="#10b981" fontSize="9" fontFamily="monospace">
              30
            </text>
            <path
              d={indicators.rsi14
                .map((r, i) => {
                  const yR = ((100 - Math.max(0, Math.min(100, r))) / 100) * rsiHeight;
                  return `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yR.toFixed(1)}`;
                })
                .join(' ')}
              fill="none"
              stroke="#a855f7"
              strokeWidth="1.6"
            />
          </g>
        )}
      </svg>
    </div>
  );
}

function SectorAllocationDonut({ items, lang }) {
  const palette = ['#10b981', '#22d3ee', '#818cf8', '#f59e0b', '#f43f5e', '#a855f7', '#38bdf8'];
  const total = items.reduce((s, x) => s + x.value, 0);

  if (total <= 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-slate-500">
        {lang === 'cz' ? 'Zatím žádné zapsané pozice.' : 'No holdings tracked yet.'}
      </div>
    );
  }

  let acc = 0;
  const r = 52;
  const circ = 2 * Math.PI * r;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <svg viewBox="0 0 140 140" className="w-36 h-36 shrink-0 -rotate-90">
        {items.map((item, idx) => {
          const pct = item.value / total;
          const dash = pct * circ;
          const offset = -acc * circ;
          acc += pct;
          return (
            <circle
              key={item.name}
              cx="70"
              cy="70"
              r={r}
              fill="transparent"
              stroke={palette[idx % palette.length]}
              strokeWidth="18"
              strokeDasharray={`${dash} ${circ}`}
              strokeDashoffset={offset}
            />
          );
        })}
      </svg>

      <div className="flex-1 w-full space-y-1.5 text-xs">
        {items.map((item, idx) => {
          const pct = ((item.value / total) * 100).toFixed(1);
          return (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: palette[idx % palette.length] }}
                />
                <span className="text-slate-300">{item.name}</span>
              </div>
              <span className="font-mono text-white font-semibold">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 5. MAIN APPLICATION: APEXINVEST AI TERMINAL (PURE AI RESEARCH TOOL)
// ============================================================================

export default function App() {
  // Language & Educational Mode
  const [lang, setLang] = useState(() => localStorage.getItem('apex_lang') || 'cz');
  const [beginnerHints, setBeginnerHints] = useState(true);

  // Feature 2: Currency Switcher (USD / CZK)
  const [currency, setCurrency] = useState(() => localStorage.getItem('apex_currency') || 'USD');
  const [usdCzkRate, setUsdCzkRate] = useState(() => {
    const saved = parseFloat(localStorage.getItem('apex_usd_czk'));
    return Number.isFinite(saved) && saved > 0 ? saved : 23.45;
  });

  // User Auth & Disclaimer Persistence
  const [currentUser, setCurrentUser] = useState(() => localStorage.getItem('apex_user') || '');

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState('dashboard');

  // Assets State (Initialized from S&P 100 / S&P 500 / ETF / Crypto Catalog)
  const [assets, setAssets] = useState(() =>
    ASSET_UNIVERSE.map((a) => ({
      ...a,
      price: a.refPrice,
      prevClose: a.refPrice,
      changePct: 0,
      volume24h: 0,
      dataSource: a.binancePair ? 'LIVE' : 'REF',
    }))
  );

  // Watchlist & Selected Symbol (Supports URL ?watch= & ?sym= sharing)
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const sharedWatch = params.get('watch');
      if (sharedWatch) {
        return sharedWatch
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean);
      }
      const saved = localStorage.getItem('apex_watchlist');
      return saved ? JSON.parse(saved) : ['SPY', 'OEF', 'NVDA', 'AAPL', 'MSFT', 'JNJ', 'SCHD', 'BTC'];
    } catch {
      return ['SPY', 'OEF', 'NVDA', 'AAPL', 'MSFT', 'JNJ', 'SCHD', 'BTC'];
    }
  });

  const [selectedSymbol, setSelectedSymbol] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('sym') || 'NVDA').toUpperCase();
  });

  // Chart Controls
  const [timeframe, setTimeframe] = useState('1M');
  const [chartType, setChartType] = useState('candle');
  const [showSma50, setShowSma50] = useState(true);
  const [showSma200, setShowSma200] = useState(true);
  const [showRsi, setShowRsi] = useState(true);
  const [compareSymbol, setCompareSymbol] = useState('');
  const [candles, setCandles] = useState([]);
  const [compareCandles, setCompareCandles] = useState([]);
  const [chartLoading, setChartLoading] = useState(false);

  // Screener & S&P 100 / S&P 500 Explorer Filters
  const [screenerSearch, setScreenerSearch] = useState('');
  const [indexFilter, setIndexFilter] = useState('ALL');
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [stabilityFilter, setStabilityFilter] = useState('ALL');
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [customTickerInput, setCustomTickerInput] = useState('');

  // Read-Only Real Portfolio Tracker (Empty by default — zero fake pre-filled holdings)
  const [realHoldings, setRealHoldings] = useState(() => {
    try {
      const saved = localStorage.getItem('apex_real_holdings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [newPosSymbol, setNewPosSymbol] = useState('SPY');
  const [newPosShares, setNewPosShares] = useState('');
  const [newPosCost, setNewPosCost] = useState('');

  // Stress Test Scenario
  const [selectedStressId, setSelectedStressId] = useState('gfc2008');

  // Feature 3: Smart Rebalancing & DCA Calculator State
  const [dcaMonthlyUsd, setDcaMonthlyUsd] = useState(0);
  const [targetWeights, setTargetWeights] = useState({
    indexEtf: 50,
    techGrowth: 25,
    defensiveDiv: 15,
    cryptoGold: 10,
  });

  // Feature 5: Interactive Compound Interest, Fees (TER) & Inflation Calculator
  const [calcInitialUsd, setCalcInitialUsd] = useState(0);
  const [calcMonthlyUsd, setCalcMonthlyUsd] = useState(100);
  const [calcYears, setCalcYears] = useState(20);
  const [calcReturnPct, setCalcReturnPct] = useState(9.0);
  const [calcInflationPct, setCalcInflationPct] = useState(2.5);
  const [calcLowFeePct, setCalcLowFeePct] = useState(0.07);
  const [calcHighFeePct, setCalcHighFeePct] = useState(1.8);
  const [showTabGuide, setShowTabGuide] = useState(true);

  // Feature 4: Live Activity Radar (Active vs. Passive Presence Telemetry)
  const [sessionId] = useState(() => {
    const existing = sessionStorage.getItem('apex_session_id');
    if (existing) return existing;
    const id = `usr-${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem('apex_session_id', id);
    return id;
  });
  const [isUserActive, setIsUserActive] = useState(true);
  const [lastInteractionAt, setLastInteractionAt] = useState(() => Date.now());
  const [aiQueryCount, setAiQueryCount] = useState(0);
  const [radarSessions, setRadarSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('apex_radar_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activityEvents, setActivityEvents] = useState([]);

  // Price Alerts
  const [alerts, setAlerts] = useState(() => {
    try {
      const saved = localStorage.getItem('apex_alerts');
      return saved
        ? JSON.parse(saved)
        : [
            { id: 'al-1', symbol: 'NVDA', condition: 'below', target: 125.0, triggered: false },
            { id: 'al-2', symbol: 'BTC', condition: 'above', target: 98000.0, triggered: false },
          ];
    } catch {
      return [];
    }
  });
  const [alertSymbol, setAlertSymbol] = useState('NVDA');
  const [alertCondition, setAlertCondition] = useState('above');
  const [alertTarget, setAlertTarget] = useState('145');

  // AI Research Copilot State
  const [aiMessages, setAiMessages] = useState([
    {
      role: 'assistant',
      text:
        lang === 'cz'
          ? 'Vítej v ApexInvest AI Terminal. Jsem tvůj kvantitativní výzkumný kopilot. Zeptej se mě na technické indikátory, Betu, valuaci P/E nebo rizika tvého zapsaného portfolia v indexech S&P 100 a S&P 500.'
          : 'Welcome to ApexInvest AI Terminal. I am your quantitative research copilot. Ask me about technical indicators, Beta sensitivity, P/E valuation, or concentration risks across your S&P 100 / S&P 500 holdings.',
    },
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiThinking, setAiThinking] = useState(false);

  // API Connectors & Modals
  const [apiKeys, setApiKeys] = useState(() => {
    try {
      const saved = localStorage.getItem('apex_api_keys');
      return saved ? JSON.parse(saved) : { finnhub: '', alphaVantage: '', gemini: '' };
    } catch {
      return { finnhub: '', alphaVantage: '', gemini: '' };
    }
  });
  const [inlineFinnhubInput, setInlineFinnhubInput] = useState('');
  const [feedModalOpen, setFeedModalOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [glossaryTermId, setGlossaryTermId] = useState('beta');
  const [toasts, setToasts] = useState([]);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  const pushToast = (title, message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [{ id, title, message, type }, ...prev.slice(0, 3)]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  // Persist Preferences
  useEffect(() => {
    localStorage.setItem('apex_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('apex_currency', currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('apex_usd_czk', String(usdCzkRate));
  }, [usdCzkRate]);

  useEffect(() => {
    if (currentUser) localStorage.setItem('apex_user', currentUser);
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('apex_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('apex_real_holdings', JSON.stringify(realHoldings));
  }, [realHoldings]);

  useEffect(() => {
    localStorage.setItem('apex_alerts', JSON.stringify(alerts));
  }, [alerts]);

  // Feature 4: Track User Activity (Active vs. Passive after 45s idle or tab hidden)
  useEffect(() => {
    if (!currentUser) return;

    const markActive = () => {
      setLastInteractionAt(Date.now());
      setIsUserActive(true);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        setIsUserActive(false);
      } else {
        markActive();
      }
    };

    window.addEventListener('mousemove', markActive, { passive: true });
    window.addEventListener('keydown', markActive);
    window.addEventListener('click', markActive);
    window.addEventListener('scroll', markActive, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    const idleInterval = setInterval(() => {
      const idleMs = Date.now() - lastInteractionAt;
      if (idleMs > 45000 || document.hidden) {
        setIsUserActive(false);
      }
    }, 3000);

    return () => {
      window.removeEventListener('mousemove', markActive);
      window.removeEventListener('keydown', markActive);
      window.removeEventListener('click', markActive);
      window.removeEventListener('scroll', markActive);
      document.removeEventListener('visibilitychange', handleVisibility);
      clearInterval(idleInterval);
    };
  }, [currentUser, lastInteractionAt]);

  // Sync Session Telemetry into Shared Radar Registry (supports multi-tab & shared browser storage)
  useEffect(() => {
    if (!currentUser) return;

    const syncPresence = () => {
      try {
        const raw = localStorage.getItem('apex_radar_sessions');
        const list = raw ? JSON.parse(raw) : [];
        const now = Date.now();
        const me = {
          id: sessionId,
          user: currentUser,
          status: isUserActive ? 'ACTIVE' : 'PASSIVE',
          symbol: selectedSymbol,
          tab: activeTab,
          aiQueries: aiQueryCount,
          lastSeen: now,
        };
        const updated = [me, ...list.filter((item) => item.id !== sessionId && now - item.lastSeen < 3600000)];
        localStorage.setItem('apex_radar_sessions', JSON.stringify(updated));
        setRadarSessions(updated);
      } catch {
        // Safe storage guard
      }
    };

    syncPresence();
    const hb = setInterval(syncPresence, 4000);
    const onStorage = (e) => {
      if (e.key === 'apex_radar_sessions' && e.newValue) {
        try {
          setRadarSessions(JSON.parse(e.newValue));
        } catch {
          // Ignore parse error
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      clearInterval(hb);
      window.removeEventListener('storage', onStorage);
    };
  }, [currentUser, sessionId, isUserActive, selectedSymbol, activeTab, aiQueryCount]);

  // Log User Navigation / Ticker Inspection Events for Admin Radar
  useEffect(() => {
    if (!currentUser) return;
    setActivityEvents((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        time: new Date().toLocaleTimeString(),
        user: currentUser,
        status: isUserActive ? 'ACTIVE' : 'PASSIVE',
        action:
          lang === 'cz'
            ? `Prohlíží ${selectedSymbol} na záložce ${activeTab.toUpperCase()}`
            : `Inspecting ${selectedSymbol} in ${activeTab.toUpperCase()}`,
      },
      ...prev.slice(0, 24),
    ]);
  }, [selectedSymbol, activeTab, currentUser]);

  // Live Market Data Fetcher (Public Binance REST + Optional Finnhub/AlphaVantage)
  const syncLiveQuotes = async () => {
    try {
      const binanceAssets = assets.filter((a) => a.binancePair);
      const quoteUpdates = {};

      await Promise.all(
        binanceAssets.map(async (item) => {
          try {
            const res = await fetch(
              `https://api.binance.com/api/v3/ticker/24hr?symbol=${item.binancePair}`
            );
            if (!res.ok) return;
            const data = await res.json();
            const lastPrice = parseFloat(data.lastPrice);
            const changePct = parseFloat(data.priceChangePercent);
            const quoteVol = parseFloat(data.quoteVolume);
            if (Number.isFinite(lastPrice) && lastPrice > 0) {
              quoteUpdates[item.symbol] = {
                price: lastPrice,
                changePct: Number.isFinite(changePct) ? changePct : 0,
                volume24h: Number.isFinite(quoteVol) ? quoteVol : 0,
                dataSource: 'LIVE',
              };
            }
          } catch {
            // Keep reference price if offline
          }
        })
      );

      // Optional Finnhub live stock quotes for watched/selected symbols
      if (apiKeys.finnhub) {
        const targetSyms = Array.from(new Set([selectedSymbol, ...watchlist.slice(0, 8)])).filter(
          (s) => !binanceAssets.some((b) => b.symbol === s)
        );
        await Promise.all(
          targetSyms.map(async (sym) => {
            try {
              const res = await fetch(
                `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(sym)}&token=${encodeURIComponent(apiKeys.finnhub)}`
              );
              if (!res.ok) return;
              const q = await res.json();
              if (Number.isFinite(q.c) && q.c > 0) {
                quoteUpdates[sym] = {
                  price: q.c,
                  changePct: Number.isFinite(q.dp) ? q.dp : 0,
                  volume24h: 0,
                  dataSource: 'LIVE',
                };
              }
            } catch {
              // Ignore individual rate limit
            }
          })
        );
      }

      if (Object.keys(quoteUpdates).length > 0) {
        setAssets((prev) =>
          prev.map((a) => (quoteUpdates[a.symbol] ? { ...a, ...quoteUpdates[a.symbol] } : a))
        );
        setLastSyncTime(new Date());
      }
    } catch {
      // Safe catch
    }
  };

  useEffect(() => {
    if (!currentUser) return;
    syncLiveQuotes();
    const timer = setInterval(syncLiveQuotes, 25000);
    return () => clearInterval(timer);
  }, [currentUser, apiKeys.finnhub, selectedSymbol]);

  // Load Real Historical Candles for Primary Symbol & Optional Compare Overlay
  useEffect(() => {
    if (!currentUser) return;
    let cancelled = false;

    const loadSeriesFor = async (sym) => {
      const meta = assets.find((u) => u.symbol === sym) || assets[0];
      const anchor = meta.price || meta.refPrice;

      if (meta.binancePair) {
        try {
          const interval =
            timeframe === '1D' ? '15m' : timeframe === '1W' ? '1h' : timeframe === '1M' ? '4h' : '1d';
          const limit = timeframe === '1Y' ? 220 : 120;
          const res = await fetch(
            `https://api.binance.com/api/v3/klines?symbol=${meta.binancePair}&interval=${interval}&limit=${limit}`
          );
          if (res.ok) {
            const rows = await res.json();
            if (Array.isArray(rows) && rows.length > 5) {
              return rows.map((r) => ({
                time: r[0],
                open: parseFloat(r[1]),
                high: parseFloat(r[2]),
                low: parseFloat(r[3]),
                close: parseFloat(r[4]),
                volume: parseFloat(r[5]),
              }));
            }
          }
        } catch {
          // Fallback to deterministic curve
        }
      }
      return buildDeterministicHistory(meta.symbol, anchor, meta.beta, timeframe);
    };

    const run = async () => {
      setChartLoading(true);
      const mainData = await loadSeriesFor(selectedSymbol);
      if (!cancelled) {
        setCandles(mainData);
      }
      if (compareSymbol) {
        const cmpData = await loadSeriesFor(compareSymbol);
        if (!cancelled) {
          setCompareCandles(cmpData);
        }
      } else if (!cancelled) {
        setCompareCandles([]);
      }
      if (!cancelled) setChartLoading(false);
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [currentUser, selectedSymbol, compareSymbol, timeframe]);

  // Evaluate Price Alerts on Quote Changes
  useEffect(() => {
    setAlerts((prev) =>
      prev.map((al) => {
        if (al.triggered) return al;
        const asset = assets.find((a) => a.symbol === al.symbol);
        if (!asset) return al;
        const hit =
          (al.condition === 'above' && asset.price >= al.target) ||
          (al.condition === 'below' && asset.price <= al.target);
        if (hit) {
          pushToast(
            `Price Alert: ${al.symbol}`,
            `${al.symbol} reached ${formatCurrency(asset.price)} (${al.condition} ${formatCurrency(al.target)})`,
            'success'
          );
          return { ...al, triggered: true };
        }
        return al;
      })
    );
  }, [assets]);

  // ==========================================================================
  // 6. QUANTITATIVE & PORTFOLIO DIAGNOSTICS
  // ==========================================================================
  const selectedAsset = useMemo(
    () => assets.find((a) => a.symbol === selectedSymbol) || assets[0],
    [assets, selectedSymbol]
  );

  const activeAnalytics = useMemo(() => {
    const stability = calculateStabilityMetrics(selectedAsset.beta, selectedAsset.refVol);
    const indicators = computeTechnicalIndicators(candles);
    const rsi = indicators.latestRsi;
    const sma50 = indicators.latestSma50;
    const sma200 = indicators.latestSma200;

    let trendLabel = lang === 'cz' ? 'Neutrální konsolidace' : 'Neutral Consolidation';
    let signalTone = 'text-cyan-300';
    if (sma50 && sma200 && selectedAsset.price > sma50 && sma50 > sma200) {
      trendLabel = lang === 'cz' ? 'Silný býčí trend (Nad SMA 50 & 200)' : 'Strong Uptrend (Above SMA 50 & 200)';
      signalTone = 'text-emerald-400';
    } else if (sma200 && selectedAsset.price < sma200) {
      trendLabel = lang === 'cz' ? 'Medvědí / Oslabený trend (Pod SMA 200)' : 'Bearish / Weak Trend (Below SMA 200)';
      signalTone = 'text-rose-400';
    }

    let rsiState = lang === 'cz' ? 'Zdravé pásmo (30–70)' : 'Healthy Neutral (30–70)';
    if (rsi >= 70) rsiState = lang === 'cz' ? 'Překoupeno (>70) — Pozor na korekci' : 'Overbought (>70) — Extended';
    else if (rsi <= 30) rsiState = lang === 'cz' ? 'Přeprodáno (<30) — Možný odraz' : 'Oversold (<30) — Potential Bounce';

    return { stability, indicators, trendLabel, signalTone, rsiState };
  }, [selectedAsset, candles, lang]);

  const handleAddCustomTicker = (e) => {
    e.preventDefault();
    const clean = customTickerInput.trim().toUpperCase().replace(/[^A-Z0-9.\-]/g, '');
    if (!clean) return;

    const existing = assets.find((a) => a.symbol === clean);
    if (existing) {
      setSelectedSymbol(existing.symbol);
      if (!watchlist.includes(existing.symbol)) {
        setWatchlist((prev) => [existing.symbol, ...prev]);
      }
      setCustomTickerInput('');
      pushToast(
        lang === 'cz' ? `Načten ticker ${existing.symbol}` : `Focused on ${existing.symbol}`,
        existing.name,
        'info'
      );
      return;
    }

    const newEntry = {
      symbol: clean,
      name: `${clean} (Custom Market Ticker)`,
      gicsSector: 'Custom Equity',
      sector: 'Global Equity / ETF',
      assetClass: 'Equity',
      indices: ['Custom'],
      binancePair: null,
      yahooSymbol: clean.replace('.', '-'),
      refPrice: 100.0,
      price: 100.0,
      prevClose: 100.0,
      changePct: 0.0,
      volume24h: 0,
      beta: 1.05,
      refVol: 0.28,
      peRatio: null,
      dividendYield: 0.0,
      annualDividendPerShare: 0.0,
      exDivDate: 'N/A',
      payDate: 'N/A',
      marketCap: 'Custom',
      dataSource: 'REF',
    };

    setAssets((prev) => [newEntry, ...prev]);
    setWatchlist((prev) => [clean, ...prev]);
    setSelectedSymbol(clean);
    setCustomTickerInput('');
    pushToast(
      lang === 'cz' ? `Přidán vlastní ticker ${clean}` : `Added Custom Ticker ${clean}`,
      lang === 'cz'
        ? 'Načítám tržní křivku a technické indikátory...'
        : 'Loaded market curve & technical indicators...',
      'success'
    );
  };

  const filteredAssets = useMemo(() => {
    return assets
      .map((a) => ({
        ...a,
        stability: calculateStabilityMetrics(a.beta, a.refVol),
        isStarred: watchlist.includes(a.symbol),
      }))
      .filter((a) => {
        if (onlyStarred && !a.isStarred) return false;
        if (indexFilter !== 'ALL' && !(a.indices || []).includes(indexFilter)) return false;
        if (sectorFilter !== 'ALL' && a.gicsSector !== sectorFilter) return false;
        if (stabilityFilter !== 'ALL' && a.stability.tier !== stabilityFilter) return false;
        if (screenerSearch.trim()) {
          const q = screenerSearch.toLowerCase();
          return (
            a.symbol.toLowerCase().includes(q) ||
            a.name.toLowerCase().includes(q) ||
            a.sector.toLowerCase().includes(q) ||
            a.gicsSector.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [assets, watchlist, onlyStarred, indexFilter, sectorFilter, stabilityFilter, screenerSearch]);

  // Portfolio Risk Diagnostics (Read-Only)
  const portfolioStats = useMemo(() => {
    let totalValue = 0;
    let totalCost = 0;
    let weightedBetaSum = 0;
    let annualDividendIncome = 0;
    const sectorMap = {};

    const enriched = realHoldings
      .map((pos) => {
        const meta = assets.find((a) => a.symbol === pos.symbol);
        if (!meta) return null;
        const marketVal = pos.shares * meta.price;
        const costBasis = pos.shares * pos.avgCost;
        const pnl = marketVal - costBasis;
        const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
        const annualDiv = pos.shares * meta.annualDividendPerShare;

        totalValue += marketVal;
        totalCost += costBasis;
        weightedBetaSum += marketVal * meta.beta;
        annualDividendIncome += annualDiv;
        sectorMap[meta.gicsSector] = (sectorMap[meta.gicsSector] || 0) + marketVal;

        return {
          ...pos,
          meta,
          marketVal,
          costBasis,
          pnl,
          pnlPct,
          annualDiv,
        };
      })
      .filter(Boolean);

    const portfolioBeta = totalValue > 0 ? weightedBetaSum / totalValue : 0;
    const totalPnl = totalValue - totalCost;
    const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
    const portfolioYield = totalValue > 0 ? (annualDividendIncome / totalValue) * 100 : 0;

    const sectorBreakdown = Object.entries(sectorMap)
      .map(([name, value]) => ({
        name,
        value,
        pct: totalValue > 0 ? (value / totalValue) * 100 : 0,
      }))
      .sort((a, b) => b.value - a.value);

    const concentrationWarning =
      sectorBreakdown.length > 0 && sectorBreakdown[0].pct > 55 ? sectorBreakdown[0] : null;

    // Stress Test Calculation
    const scenario = STRESS_SCENARIOS.find((s) => s.id === selectedStressId) || STRESS_SCENARIOS[0];
    let stressedValue = 0;
    enriched.forEach((pos) => {
      let shock = scenario.equityShock;
      if (pos.meta.gicsSector === 'Technology' || pos.meta.gicsSector === 'Communication') {
        shock = scenario.techShock;
      } else if (pos.meta.gicsSector === 'Crypto') {
        shock = scenario.cryptoShock;
      } else if (pos.meta.gicsSector === 'Commodities') {
        shock = scenario.goldShock;
      } else if (pos.meta.assetClass === 'Bond ETF') {
        shock = scenario.bondShock;
      }
      stressedValue += pos.marketVal * (1 + shock);
    });
    const stressLoss = stressedValue - totalValue;
    const stressLossPct = totalValue > 0 ? (stressLoss / totalValue) * 100 : 0;

    return {
      enriched,
      totalValue,
      totalCost,
      totalPnl,
      totalPnlPct,
      portfolioBeta,
      annualDividendIncome,
      portfolioYield,
      sectorBreakdown,
      concentrationWarning,
      stressedValue,
      stressLoss,
      stressLossPct,
    };
  }, [realHoldings, assets, selectedStressId]);

  // Feature 3: Smart Rebalancing & DCA Allocation Engine
  const rebalancingPlan = useMemo(() => {
    const buckets = [
      {
        key: 'indexEtf',
        labelEn: 'Core Index ETFs (S&P 500 / 100)',
        labelCz: 'Indexové ETF (S&P 500 / 100)',
        example: 'SPY, VOO, OEF, QQQ',
        currentVal: 0,
      },
      {
        key: 'techGrowth',
        labelEn: 'Growth & Tech Equities',
        labelCz: 'Růstové & Tech akcie',
        example: 'NVDA, AAPL, MSFT',
        currentVal: 0,
      },
      {
        key: 'defensiveDiv',
        labelEn: 'Defensive & Dividend',
        labelCz: 'Defenzivní & Dividendové',
        example: 'JNJ, KO, SCHD, TLT',
        currentVal: 0,
      },
      {
        key: 'cryptoGold',
        labelEn: 'Crypto & Gold Hedge',
        labelCz: 'Krypto & Zlato',
        example: 'BTC, ETH, GLD, GOLD',
        currentVal: 0,
      },
    ];

    portfolioStats.enriched.forEach((pos) => {
      if (pos.meta.gicsSector === 'Crypto' || pos.meta.gicsSector === 'Commodities') {
        buckets[3].currentVal += pos.marketVal;
      } else if (pos.meta.gicsSector === 'ETF & Indices') {
        if (pos.symbol === 'SCHD' || pos.symbol === 'TLT') {
          buckets[2].currentVal += pos.marketVal;
        } else {
          buckets[0].currentVal += pos.marketVal;
        }
      } else if (pos.meta.gicsSector === 'Technology' || pos.meta.gicsSector === 'Communication') {
        buckets[1].currentVal += pos.marketVal;
      } else {
        buckets[2].currentVal += pos.marketVal;
      }
    });

    const total = portfolioStats.totalValue;
    const weightSum =
      Number(targetWeights.indexEtf) +
      Number(targetWeights.techGrowth) +
      Number(targetWeights.defensiveDiv) +
      Number(targetWeights.cryptoGold);

    const rows = buckets.map((b) => {
      const normalizedTargetPct =
        weightSum > 0 ? (Number(targetWeights[b.key]) / weightSum) * 100 : 25;
      const currentPct = total > 0 ? (b.currentVal / total) * 100 : 0;
      const targetVal = (total * normalizedTargetPct) / 100;
      const deltaUsd = targetVal - b.currentVal;
      return {
        ...b,
        currentPct,
        targetPct: normalizedTargetPct,
        targetVal,
        deltaUsd,
      };
    });

    // Pure Buy-Only DCA distribution toward underweight buckets
    const positiveDeficits = rows.map((r) => Math.max(0, r.deltaUsd));
    const totalDeficit = positiveDeficits.reduce((a, b) => a + b, 0);

    const rowsWithDca = rows.map((r, idx) => {
      const dcaUsd =
        totalDeficit > 0
          ? (positiveDeficits[idx] / totalDeficit) * dcaMonthlyUsd
          : (r.targetPct / 100) * dcaMonthlyUsd;
      return { ...r, dcaUsd };
    });

    return { rows: rowsWithDca, weightSum };
  }, [portfolioStats, targetWeights, dcaMonthlyUsd]);

  // Compound Interest, TER Fees & Inflation Projection Series
  const compoundProjection = useMemo(() => {
    const years = Math.max(1, Math.min(40, Number(calcYears) || 20));
    const init = Math.max(0, Number(calcInitialUsd) || 0);
    const monthly = Math.max(0, Number(calcMonthlyUsd) || 0);
    const grossR = (Number(calcReturnPct) || 0) / 100;
    const inflR = (Number(calcInflationPct) || 0) / 100;
    const lowFeeR = (Number(calcLowFeePct) || 0) / 100;
    const highFeeR = (Number(calcHighFeePct) || 0) / 100;

    const rows = [];
    let balLowFee = init;
    let balHighFee = init;
    let totalInvested = init;

    const mRateLow = (grossR - lowFeeR) / 12;
    const mRateHigh = (grossR - highFeeR) / 12;

    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) {
        balLowFee = balLowFee * (1 + mRateLow) + monthly;
        balHighFee = balHighFee * (1 + mRateHigh) + monthly;
        totalInvested += monthly;
      }
      const inflationFactor = Math.pow(1 + inflR, y);
      const realBuyingPower = balLowFee / inflationFactor;
      rows.push({
        year: y,
        invested: totalInvested,
        lowFeeNominal: balLowFee,
        highFeeNominal: balHighFee,
        realBuyingPower,
        feeLost: balLowFee - balHighFee,
      });
    }

    const final = rows[rows.length - 1] || {
      invested: init,
      lowFeeNominal: init,
      highFeeNominal: init,
      realBuyingPower: init,
      feeLost: 0,
    };

    return { rows, final };
  }, [
    calcInitialUsd,
    calcMonthlyUsd,
    calcYears,
    calcReturnPct,
    calcInflationPct,
    calcLowFeePct,
    calcHighFeePct,
  ]);

  const toggleWatchlist = (sym) => {
    setWatchlist((prev) => (prev.includes(sym) ? prev.filter((s) => s !== sym) : [sym, ...prev]));
  };

  const openGlossaryFor = (termId) => {
    setGlossaryTermId(termId);
    setGlossaryOpen(true);
  };

  const handleShareWorkspace = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('watch', watchlist.slice(0, 15).join(','));
      url.searchParams.set('sym', selectedSymbol);
      await navigator.clipboard.writeText(url.toString());
      pushToast(
        lang === 'cz' ? 'Odkaz zkopírován do schránky' : 'Shareable Link Copied',
        lang === 'cz'
          ? 'Pošli odkaz komukoliv — otevře se mu tvůj výběr aktiv.'
          : 'Send this URL to share your exact watchlist and selected asset.',
        'success'
      );
    } catch {
      pushToast('Share URL', window.location.href, 'info');
    }
  };

  const handleAddHolding = (e) => {
    e.preventDefault();
    const shares = parseFloat(newPosShares);
    const avgCost = parseFloat(newPosCost);
    if (!newPosSymbol || !Number.isFinite(shares) || shares <= 0 || !Number.isFinite(avgCost) || avgCost <= 0) {
      return;
    }
    setRealHoldings((prev) => {
      const idx = prev.findIndex((p) => p.symbol === newPosSymbol);
      if (idx >= 0) {
        const existing = prev[idx];
        const totalShares = existing.shares + shares;
        const blendedCost = (existing.shares * existing.avgCost + shares * avgCost) / totalShares;
        const copy = [...prev];
        copy[idx] = { symbol: newPosSymbol, shares: totalShares, avgCost: blendedCost };
        return copy;
      }
      return [...prev, { symbol: newPosSymbol, shares, avgCost }];
    });
    setNewPosShares('');
    setNewPosCost('');
    pushToast(
      lang === 'cz' ? `Vlastní pozice ${newPosSymbol} uložena` : `Position ${newPosSymbol} Recorded`,
      `${shares} @ ${formatCurrency(avgCost)}`,
      'success'
    );
  };

  const handleAddAlert = (e) => {
    e.preventDefault();
    const target = parseFloat(alertTarget);
    if (!alertSymbol || !Number.isFinite(target) || target <= 0) return;
    setAlerts((prev) => [
      {
        id: `al-${Date.now()}`,
        symbol: alertSymbol,
        condition: alertCondition,
        target,
        triggered: false,
      },
      ...prev,
    ]);
    pushToast(
      lang === 'cz' ? 'Cenový alert aktivován' : 'Price Alert Set',
      `${alertSymbol} ${alertCondition} ${formatCurrency(target)}`,
      'info'
    );
  };

  const handleExportCsv = () => {
    const header = 'Symbol,Name,Index,Sector,Price,Beta,StabilityScore,PE_Ratio,DividendYield\n';
    const rows = filteredAssets
      .map(
        (a) =>
          `${a.symbol},"${a.name}","${(a.indices || []).join('|')}",${a.gicsSector},${a.price.toFixed(2)},${a.beta},${a.stability.score},${a.peRatio ?? 'N/A'},${a.dividendYield}%`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `apexinvest_ai_screener_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // AI Copilot Query Handler (Supports Live Gemini API Key + Quantitative Local Synthesis)
  const handleAskAi = async (customPrompt) => {
    const promptText = (customPrompt || aiInput).trim();
    if (!promptText || aiThinking) return;

    setAiQueryCount((c) => c + 1);
    setActivityEvents((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        time: new Date().toLocaleTimeString(),
        user: currentUser,
        status: 'ACTIVE',
        action: lang === 'cz' ? `AI dotaz: "${promptText.slice(0, 42)}..."` : `AI query: "${promptText.slice(0, 42)}..."`,
      },
      ...prev.slice(0, 24),
    ]);

    setAiMessages((prev) => [...prev, { role: 'user', text: promptText }]);
    if (!customPrompt) setAiInput('');
    setAiThinking(true);

    const contextSummary = `Selected Asset: ${selectedAsset.symbol} (${selectedAsset.name}), Price: ${formatCurrency(
      selectedAsset.price
    )}, Beta: ${selectedAsset.beta}, Stability Score: ${activeAnalytics.stability.score}/100, P/E: ${
      selectedAsset.peRatio ?? 'N/A'
    }, Dividend Yield: ${selectedAsset.dividendYield}%, RSI(14): ${activeAnalytics.indicators.latestRsi.toFixed(
      1
    )}, Trend: ${activeAnalytics.trendLabel}. User Portfolio Total: ${formatCurrency(
      portfolioStats.totalValue
    )}, Weighted Beta: ${portfolioStats.portfolioBeta.toFixed(2)}.`;

    try {
      if (apiKeys.gemini) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            apiKeys.gemini
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are ApexInvest AI Research Analyst. Reply in ${
                        lang === 'cz' ? 'Czech' : 'English'
                      }. Be concise, structured, educational, and end with a brief non-financial-advice disclaimer.\n\nContext: ${contextSummary}\n\nUser Question: ${promptText}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            setAiMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
            setAiThinking(false);
            return;
          }
        }
      }

      // Quantitative Research Engine Synthesis when no external Gemini key is supplied
      const isCz = lang === 'cz';
      const hasHoldings = portfolioStats.enriched.length > 0;
      const portfolioNoteCz = hasHoldings
        ? `• **Kontext tvého portfolia:** Vážená Beta tvých zapsaných pozic je **${portfolioStats.portfolioBeta.toFixed(2)}**.`
        : `• **Poznámka k portfoliu:** Nemáš zapsané žádné vlastní pozice (čistý režim AI poradce).`;
      const portfolioNoteEn = hasHoldings
        ? `• **Your Portfolio Context:** Weighted Beta across your recorded positions is **${portfolioStats.portfolioBeta.toFixed(2)}**.`
        : `• **Portfolio Note:** No personal holdings recorded (pure AI research advisor mode).`;

      const reply = isCz
        ? `📊 **AI Investiční rozbor (${selectedAsset.symbol} — ${selectedAsset.name})**\n• **Rizikový profil & Beta:** Beta činí **${selectedAsset.beta.toFixed(2)}** a AI Skóre stability je **${activeAnalytics.stability.score}/100** (${activeAnalytics.stability.labelCz}). ${
            selectedAsset.beta > 1.25
              ? 'Aktivum reaguje výrazně prudčeji než index S&P 500 — vhodné spíše jako menší dynamická složka.'
              : 'Aktivum má defenzivnější charakter s nižší citlivostí na výkyvy trhu.'
          }\n• **Technické indikátory:** RSI(14) je na hodnotě **${activeAnalytics.indicators.latestRsi.toFixed(1)}** (${activeAnalytics.rsiState}). Trend: ${activeAnalytics.trendLabel}.\n• **Valuace & Dividenda:** P/E = **${selectedAsset.peRatio ?? 'N/A'}**, dividendový výnos = **${selectedAsset.dividendYield}%**.\n${portfolioNoteCz}\n\n⚠️ *Vzdělávací AI poradce — nejde o regulované investiční poradenství.*`
        : `📊 **AI Investment Brief (${selectedAsset.symbol} — ${selectedAsset.name})**\n• **Risk & Beta Profile:** Beta is **${selectedAsset.beta.toFixed(2)}** with an AI Stability Score of **${activeAnalytics.stability.score}/100** (${activeAnalytics.stability.labelEn}). ${
            selectedAsset.beta > 1.25
              ? 'Expect amplified swings relative to the S&P 500.'
              : 'Exhibits defensive cushioning relative to broad equities.'
          }\n• **Technical Setup:** RSI(14) reads **${activeAnalytics.indicators.latestRsi.toFixed(1)}** (${activeAnalytics.rsiState}). Trend: ${activeAnalytics.trendLabel}.\n• **Valuation & Yield:** P/E = **${selectedAsset.peRatio ?? 'N/A'}**, Dividend Yield = **${selectedAsset.dividendYield}%**.\n${portfolioNoteEn}\n\n⚠️ *Educational AI advisor only — not regulated financial advice.*`;

      setAiMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            lang === 'cz'
              ? 'Nepodařilo se spojit s externím AI modelem. Zkontroluj API klíč nebo zkus dotaz znovu.'
              : 'Unable to reach external AI endpoint. Check your API key or try again.',
        },
      ]);
    } finally {
      setAiThinking(false);
    }
  };

  const handleSaveInlineFinnhub = (e) => {
    e.preventDefault();
    const cleanKey = inlineFinnhubInput.trim();
    if (!cleanKey) return;
    const updated = { ...apiKeys, finnhub: cleanKey };
    setApiKeys(updated);
    localStorage.setItem('apex_api_keys', JSON.stringify(updated));
    setInlineFinnhubInput('');
    syncLiveQuotes();
    pushToast(
      lang === 'cz' ? 'Finnhub.io klíč aktivován!' : 'Finnhub.io Key Activated!',
      lang === 'cz'
        ? 'Stahuji živé kurzy pro S&P 500, S&P 100 a ETF...'
        : 'Fetching live quotes for S&P 500, S&P 100 & ETFs...',
      'success'
    );
  };

  if (!currentUser) {
    return <ComplianceAuthGate onUnlock={setCurrentUser} lang={lang} setLang={setLang} />;
  }

  const tickerBarSymbols = ['SPY', 'OEF', 'QQQ', 'NVDA', 'AAPL', 'MSFT', 'BRK.B', 'GLD', 'BTC', 'ETH'];
  const tickerItems = tickerBarSymbols
    .map((s) => assets.find((a) => a.symbol === s))
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col">
      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="p-3.5 rounded-xl bg-slate-900/95 border border-emerald-500/40 shadow-2xl backdrop-blur-xl text-xs"
          >
            <div className="font-bold text-emerald-300">{toast.title}</div>
            <div className="text-slate-300 mt-0.5">{toast.message}</div>
          </div>
        ))}
      </div>

      {/* Top Institutional Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#080d1a]/95 backdrop-blur-xl border-b border-slate-800/90 px-4 py-2.5">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-lg">
              A
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white tracking-tight text-base">
                  ApexInvest <span className="text-emerald-400">AI Terminal</span>
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  S&P 100 • S&P 500 • AI RESEARCH
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                {lang === 'cz' ? 'Analytik' : 'Analyst'}: <span className="text-slate-200">{currentUser}</span>
              </div>
            </div>
          </div>

          {/* Primary Module Navigation */}
          <nav className="flex flex-wrap items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            {[
              { id: 'dashboard', labelEn: 'Market & Screener', labelCz: '1. Trh & S&P Screener', icon: Activity },
              { id: 'portfolio', labelEn: 'Portfolio & Rebalance', labelCz: '2. Moje Portfolio', icon: PieChart },
              { id: 'calculator', labelEn: 'Compound Calc', labelCz: '3. Kalkulačka zhodnocení', icon: Calculator },
              { id: 'dividends', labelEn: 'Dividends & Macro', labelCz: '4. Dividendy & Kalendář', icon: Calendar },
              { id: 'alerts', labelEn: 'Price Alerts', labelCz: '5. Cenové hlídače', icon: Bell },
              { id: 'radar', labelEn: 'Live Radar', labelCz: '6. Live Radar', icon: Radio },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{lang === 'cz' ? tab.labelCz : tab.labelEn}</span>
                </button>
              );
            })}
          </nav>

          {/* Utility Controls: Currency USD/CZK, Hints, Glossary, Share, Live Feeds, Language */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              onClick={() => setCurrency((c) => (c === 'USD' ? 'CZK' : 'USD'))}
              title={lang === 'cz' ? 'Přepnout měnu zobrazení (USD / CZK)' : 'Switch Display Currency (USD / CZK)'}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-mono font-bold text-[11px] cursor-pointer"
            >
              {currency === 'USD' ? '$ USD' : `Kč CZK (${usdCzkRate})`}
            </button>

            <button
              onClick={() => setBeginnerHints((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg border font-mono text-[11px] transition cursor-pointer ${
                beginnerHints
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              {lang === 'cz' ? `Vysvětlivky: ${beginnerHints ? 'ZAP' : 'VYP'}` : `Hints: ${beginnerHints ? 'ON' : 'OFF'}`}
            </button>

            <button
              onClick={() => setGlossaryOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              <span>{lang === 'cz' ? 'Slovník pojmů' : 'Glossary'}</span>
            </button>

            <button
              onClick={handleShareWorkspace}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{lang === 'cz' ? 'Sdílet' : 'Share'}</span>
            </button>

            <button
              onClick={() => setFeedModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-mono text-[11px] cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{lang === 'cz' ? 'Živá data / API' : 'Live Feeds'}</span>
            </button>

            <button
              onClick={() => setLang((l) => (l === 'cz' ? 'en' : 'cz'))}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 font-mono font-bold text-slate-300 hover:text-white cursor-pointer"
            >
              {lang.toUpperCase()}
            </button>
          </div>
        </div>
      </header>

      {/* Global Indices & Macro Tickers Strip */}
      <div className="bg-[#050811] border-b border-slate-800/80 px-4 py-2 overflow-x-auto">
        <div className="max-w-[1600px] mx-auto flex items-center gap-3 min-w-max">
          {tickerItems.map((item) => {
            const isPos = item.changePct >= 0;
            const active = item.symbol === selectedSymbol;
            return (
              <button
                key={item.symbol}
                onClick={() => {
                  setSelectedSymbol(item.symbol);
                  setActiveTab('dashboard');
                }}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg border text-xs transition cursor-pointer ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-500/40'
                    : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <span className="font-mono font-bold text-white">{item.symbol}</span>
                <span className="font-mono text-slate-200">{formatCurrency(item.price, 2, currency, usdCzkRate)}</span>
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    isPos ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isPos ? '+' : ''}
                  {item.changePct.toFixed(2)}%
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orientation Banner: Plain-Language Explanation of Every Page */}
      {showTabGuide && (
        <div className="max-w-[1600px] w-full mx-auto px-4 pt-4">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-[#0b1326] to-slate-900 border border-cyan-500/30 text-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-cyan-300">
                <Compass className="w-4 h-4" />
                <span>
                  {lang === 'cz'
                    ? 'Průvodce aplikací — Co dělá která záložka? (Klikni pro přepnutí)'
                    : 'App Orientation — What does each tab do?'}
                </span>
              </div>
              <button
                onClick={() => setShowTabGuide(false)}
                className="text-slate-400 hover:text-white text-[11px] font-mono cursor-pointer"
              >
                {lang === 'cz' ? 'Skrýt průvodce ✕' : 'Hide guide ✕'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2">
              {[
                {
                  id: 'dashboard',
                  titleCz: '1. Trh & S&P Screener',
                  descCz: 'Hlavní přehled grafů, technických indikátorů (RSI, SMA) a vyhledávání akcií z S&P 100/500.',
                  titleEn: '1. Market & Screener',
                  descEn: 'Live charts, RSI/SMA indicators, and S&P 100/500 stock screener.',
                },
                {
                  id: 'portfolio',
                  titleCz: '2. Moje Portfolio',
                  descCz: 'Zapiš své reálné pozice, otestuj dopad krizí a spočítej pravidelný DCA nákup.',
                  titleEn: '2. Portfolio & Rebalance',
                  descEn: 'Log real holdings, run crisis stress-tests, and calculate monthly DCA.',
                },
                {
                  id: 'calculator',
                  titleCz: '3. Kalkulačka zhodnocení',
                  descCz: 'Spočítej složené úročení na 5–40 let, vliv poplatků (TER) a reálnou hodnotu po inflaci.',
                  titleEn: '3. Compound Calculator',
                  descEn: 'Project 5–40 year compounding, fund fee drag (TER), and inflation.',
                },
                {
                  id: 'dividends',
                  titleCz: '4. Dividendy & Kalendář',
                  descCz: 'Odhad pasivního ročního příjmu z dividend a důležité ekonomické události (CPI, sazby).',
                  titleEn: '4. Dividends & Macro',
                  descEn: 'Projected passive dividend income and upcoming CPI / FOMC dates.',
                },
                {
                  id: 'alerts',
                  titleCz: '5. Cenové hlídače',
                  descCz: 'Nastav cílovou cenu akcie/krypta — aplikace tě upozorní, až jí trh dosáhne.',
                  titleEn: '5. Price Alerts',
                  descEn: 'Set target price thresholds and get notified when reached.',
                },
                {
                  id: 'radar',
                  titleCz: '6. Live Radar',
                  descCz: 'Přehled návštěvníků v aplikaci — vidíš, kdo je aktivní (ACTIVE) a kdo nečinný (PASSIVE).',
                  titleEn: '6. Live Radar',
                  descEn: 'Real-time presence monitor showing ACTIVE vs. PASSIVE visitors.',
                },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-emerald-500/15 border-emerald-500/40'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-white mb-0.5">
                    {lang === 'cz' ? item.titleCz : item.titleEn}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-snug">
                    {lang === 'cz' ? item.descCz : item.descEn}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left/Center Main Workspace (8 cols on XL) */}
        <div className="xl:col-span-8 space-y-5">
          {activeTab === 'dashboard' && (
            <>
              {/* Interactive Asset Technical & Quantitative Chart Card */}
              <div className="rounded-2xl bg-[#0b1120]/95 border border-slate-800/90 p-5 shadow-xl">
                {/* Quote Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-4 border-b border-slate-800/80">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-bold text-white tracking-tight font-mono">
                        {selectedAsset.symbol}
                      </h2>
                      {(selectedAsset.indices || []).map((idxTag) => (
                        <span
                          key={idxTag}
                          className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                        >
                          {idxTag}
                        </span>
                      ))}
                      <span className="px-2 py-0.5 text-xs font-medium rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                        {selectedAsset.gicsSector} • {selectedAsset.sector}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-xs font-semibold rounded-md border inline-flex items-center gap-1 ${activeAnalytics.stability.badgeClass}`}
                      >
                        <Shield className="w-3 h-3" />
                        {lang === 'cz' ? 'Stabilita' : 'Stability'}: {activeAnalytics.stability.score}/100 (
                        {lang === 'cz'
                          ? activeAnalytics.stability.labelCz
                          : activeAnalytics.stability.labelEn}
                        )
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {selectedAsset.name} • Market Cap: <strong className="text-slate-200">{selectedAsset.marketCap}</strong> •{' '}
                      <span className="text-slate-500">
                        {selectedAsset.dataSource === 'LIVE'
                          ? 'LIVE BINANCE / API FEED'
                          : 'REFERENCE MARKET DATA'}
                      </span>
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-bold font-mono text-white">
                      {formatCurrency(selectedAsset.price, 2, currency, usdCzkRate)}
                    </div>
                    <div
                      className={`text-xs font-mono font-semibold ${
                        selectedAsset.changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {selectedAsset.changePct >= 0 ? '+' : ''}
                      {selectedAsset.changePct.toFixed(2)}% (24h)
                    </div>
                  </div>
                </div>

                {/* Inline Finnhub.io API Key Notice & Input Box for S&P 500 / Stocks */}
                {!apiKeys.finnhub && (
                  <div className="mb-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="font-bold text-amber-300 flex items-center gap-1.5">
                        <Zap className="w-4 h-4 shrink-0" />
                        <span>
                          {lang === 'cz'
                            ? 'Pro živé ceny akcií S&P 500, S&P 100 a ETF vlož bezplatný Finnhub.io API klíč'
                            : 'Enter a free Finnhub.io API key to stream live S&P 500, S&P 100 & ETF prices'}
                        </span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        {lang === 'cz' ? (
                          <>
                            Kryptoměny (BTC, ETH, SOL, GOLD) běží živě automaticky. Pokud chceš sledovat{' '}
                            <strong className="text-white">S&P 500, S&P 100 a americké akcie</strong> v reálném čase,
                            zaregistruj se zdarma na{' '}
                            <a
                              href="https://finnhub.io"
                              target="_blank"
                              rel="noreferrer"
                              className="text-cyan-300 underline hover:text-cyan-200 font-semibold"
                            >
                              finnhub.io
                            </a>{' '}
                            a vlož svůj klíč přímo do této kolonky:
                          </>
                        ) : (
                          <>
                            Crypto & Gold stream live automatically. To track{' '}
                            <strong className="text-white">S&P 500, S&P 100 & US equities</strong> in real time, grab
                            a free key at{' '}
                            <a
                              href="https://finnhub.io"
                              target="_blank"
                              rel="noreferrer"
                              className="text-cyan-300 underline hover:text-cyan-200 font-semibold"
                            >
                              finnhub.io
                            </a>{' '}
                            and paste it here:
                          </>
                        )}
                      </p>
                    </div>

                    <form onSubmit={handleSaveInlineFinnhub} className="flex items-center gap-2 shrink-0">
                      <input
                        type="text"
                        value={inlineFinnhubInput}
                        onChange={(e) => setInlineFinnhubInput(e.target.value)}
                        placeholder={
                          lang === 'cz' ? 'Vlož Finnhub.io API klíč...' : 'Paste Finnhub.io API key...'
                        }
                        className="px-3 py-2 rounded-lg bg-slate-950 border border-amber-500/40 text-xs font-mono text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none w-56"
                      />
                      <button
                        type="submit"
                        disabled={!inlineFinnhubInput.trim()}
                        className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        {lang === 'cz' ? 'Aktivovat klíč' : 'Activate Key'}
                      </button>
                    </form>
                  </div>
                )}

                {/* Beginner Quick-Read Plain-English Summary Banner */}
                {beginnerHints && (
                  <div className="mb-4 p-3.5 rounded-xl bg-gradient-to-r from-cyan-500/10 via-slate-900 to-emerald-500/10 border border-cyan-500/25 text-xs text-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5" />
                        {lang === 'cz'
                          ? `Rychlé čtení aktiva ${selectedAsset.symbol} pro investora:`
                          : `Plain-English Quick Read for ${selectedAsset.symbol}:`}
                      </div>
                      <p className="text-slate-300">
                        {lang === 'cz'
                          ? `Beta ${selectedAsset.beta.toFixed(2)} znamená, že se tato akcie obvykle hýbe o ${Math.round(
                              selectedAsset.beta * 100
                            )} % tak prudce jako index S&P 500. Aktuální RSI je ${activeAnalytics.indicators.latestRsi.toFixed(
                              0
                            )} (${activeAnalytics.rsiState}).`
                          : `A Beta of ${selectedAsset.beta.toFixed(2)} means this asset typically moves ${Math.round(
                              selectedAsset.beta * 100
                            )}% as much as the S&P 500. Current RSI is ${activeAnalytics.indicators.latestRsi.toFixed(
                              0
                            )} (${activeAnalytics.rsiState}).`}
                      </p>
                    </div>
                    <button
                      onClick={() => openGlossaryFor('beta')}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] font-semibold text-cyan-300 hover:border-cyan-400 cursor-pointer"
                    >
                      {lang === 'cz' ? 'Vysvětlit pojmy ?' : 'Learn Concepts ?'}
                    </button>
                  </div>
                )}

                {/* Chart Toolbar: Timeframes, Chart Type, Indicators, Compare Overlay */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-mono">
                    {['1D', '1W', '1M', '1Y'].map((tf) => (
                      <button
                        key={tf}
                        onClick={() => setTimeframe(tf)}
                        className={`px-2.5 py-1 rounded cursor-pointer ${
                          timeframe === tf
                            ? 'bg-emerald-500 text-slate-950 font-bold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <button
                      onClick={() => setChartType((t) => (t === 'candle' ? 'area' : 'candle'))}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white font-mono cursor-pointer"
                    >
                      {chartType === 'candle' ? 'Candles' : 'Area Line'}
                    </button>

                    <button
                      onClick={() => setShowSma50((v) => !v)}
                      className={`px-2.5 py-1 rounded-lg border font-mono cursor-pointer ${
                        showSma50
                          ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                          : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      SMA 50
                    </button>

                    <button
                      onClick={() => setShowSma200((v) => !v)}
                      className={`px-2.5 py-1 rounded-lg border font-mono cursor-pointer ${
                        showSma200
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      SMA 200
                    </button>

                    <button
                      onClick={() => setShowRsi((v) => !v)}
                      className={`px-2.5 py-1 rounded-lg border font-mono cursor-pointer ${
                        showRsi
                          ? 'bg-purple-500/15 border-purple-500/40 text-purple-300'
                          : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      RSI (14)
                    </button>

                    {/* Compare Overlay Selector */}
                    <select
                      value={compareSymbol}
                      onChange={(e) => setCompareSymbol(e.target.value)}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300 focus:outline-none"
                    >
                      <option value="">
                        {lang === 'cz' ? 'Porovnat vs. (Vypnuto)' : 'Compare vs. (Off)'}
                      </option>
                      <option value="SPY">SPY (S&P 500)</option>
                      <option value="OEF">OEF (S&P 100)</option>
                      <option value="QQQ">QQQ (NASDAQ-100)</option>
                      <option value="GLD">GLD (Gold)</option>
                      <option value="BTC">BTC (Bitcoin)</option>
                    </select>
                  </div>
                </div>

                {chartLoading ? (
                  <div className="h-80 flex items-center justify-center text-xs font-mono text-slate-400">
                    {lang === 'cz' ? 'Synchronizuji historická data...' : 'Syncing historical series...'}
                  </div>
                ) : (
                  <FinancialChart
                    candles={candles}
                    compareCandles={compareCandles}
                    compareSymbol={compareSymbol}
                    primarySymbol={selectedAsset.symbol}
                    chartType={chartType}
                    indicators={{
                      sma50: showSma50 ? activeAnalytics.indicators.sma50 : null,
                      sma200: showSma200 ? activeAnalytics.indicators.sma200 : null,
                      rsi14: activeAnalytics.indicators.rsi14,
                    }}
                    showRsi={showRsi}
                    lang={lang}
                  />
                )}

                {/* Key Quantitative & Fundamental Cards Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-800/80 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div className="text-slate-400 mb-1">
                      <ConceptTooltip
                        termId="beta"
                        label="Beta (β)"
                        beginnerHints={beginnerHints}
                        lang={lang}
                        onOpenGlossary={openGlossaryFor}
                      />
                    </div>
                    <div className="text-base font-mono font-bold text-white">
                      {selectedAsset.beta.toFixed(2)}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div className="text-slate-400 mb-1">
                      <ConceptTooltip
                        termId="rsi"
                        label="RSI (14)"
                        beginnerHints={beginnerHints}
                        lang={lang}
                        onOpenGlossary={openGlossaryFor}
                      />
                    </div>
                    <div className="text-base font-mono font-bold text-purple-300">
                      {activeAnalytics.indicators.latestRsi.toFixed(1)}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div className="text-slate-400 mb-1">
                      <ConceptTooltip
                        termId="pe_ratio"
                        label="P/E Ratio"
                        beginnerHints={beginnerHints}
                        lang={lang}
                        onOpenGlossary={openGlossaryFor}
                      />
                    </div>
                    <div className="text-base font-mono font-bold text-cyan-300">
                      {selectedAsset.peRatio ? `${selectedAsset.peRatio}x` : 'N/A'}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div className="text-slate-400 mb-1">
                      <ConceptTooltip
                        termId="dividend"
                        label={lang === 'cz' ? 'Dividenda' : 'Div Yield'}
                        beginnerHints={beginnerHints}
                        lang={lang}
                        onOpenGlossary={openGlossaryFor}
                        align="right"
                      />
                    </div>
                    <div className="text-base font-mono font-bold text-emerald-400">
                      {selectedAsset.dividendYield.toFixed(2)}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Watchlist & S&P 100 / S&P 500 Asset Stability Screener */}
              <div className="rounded-2xl bg-[#0b1120]/95 border border-slate-800/90 p-5 shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Shield className="w-5 h-5 text-emerald-400" />
                      {lang === 'cz'
                        ? `S&P 100, S&P 500 & Globální AI Screener (${filteredAssets.length} / ${assets.length} aktiv)`
                        : `S&P 100, S&P 500 & Global AI Screener (${filteredAssets.length} / ${assets.length} assets)`}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {lang === 'cz'
                        ? 'Filtruj složky indexů S&P 100 / S&P 500, ETF a komodity podle stability, Bety a sektoru.'
                        : 'Filter S&P 100, S&P 500 constituents, index ETFs, and commodities by stability score, Beta, and sector.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <form onSubmit={handleAddCustomTicker} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={customTickerInput}
                        onChange={(e) => setCustomTickerInput(e.target.value)}
                        placeholder={
                          lang === 'cz'
                            ? '+ Přidat ticker (např. PLTR, ARM)...'
                            : '+ Add ticker (e.g. PLTR, ARM)...'
                        }
                        className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none w-52"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        + {lang === 'cz' ? 'Načíst' : 'Load'}
                      </button>
                    </form>

                    <button
                      onClick={handleExportCsv}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>CSV</span>
                    </button>
                  </div>
                </div>

                {/* Index Membership Filter Pills (S&P 100, S&P 500, ETFs, Dividend Aristocrats, Crypto) */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                    {INDEX_FILTER_OPTIONS.map((idxName) => (
                      <button
                        key={idxName}
                        onClick={() => setIndexFilter(idxName)}
                        className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold transition cursor-pointer ${
                          indexFilter === idxName
                            ? 'bg-cyan-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {idxName}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={sectorFilter}
                      onChange={(e) => setSectorFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                    >
                      {GICS_SECTOR_OPTIONS.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec === 'ALL'
                            ? lang === 'cz'
                              ? 'Všechny sektory (GICS)'
                              : 'All GICS Sectors'
                            : sec}
                        </option>
                      ))}
                    </select>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={screenerSearch}
                        onChange={(e) => setScreenerSearch(e.target.value)}
                        placeholder={
                          lang === 'cz' ? 'Hledat firmu nebo ticker...' : 'Search company or ticker...'
                        }
                        className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
                      {['ALL', 'Defensive', 'Balanced', 'High-Beta'].map((tier) => (
                        <button
                          key={tier}
                          onClick={() => setStabilityFilter(tier)}
                          className={`px-2.5 py-1 rounded font-medium transition cursor-pointer ${
                            stabilityFilter === tier
                              ? 'bg-emerald-500 text-slate-950 font-semibold'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {tier}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setOnlyStarred((v) => !v)}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
                        onlyStarred
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>★ Watchlist</span>
                    </button>
                  </div>
                </div>

                {/* Screener Table */}
                <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-[#0b1120] z-10">
                      <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                        <th className="py-2.5 px-3">Watch</th>
                        <th className="py-2.5 px-3">{lang === 'cz' ? 'Aktivum' : 'Asset'}</th>
                        <th className="py-2.5 px-3">{lang === 'cz' ? 'Index' : 'Index'}</th>
                        <th className="py-2.5 px-3 text-right">{lang === 'cz' ? 'Cena' : 'Price'}</th>
                        <th className="py-2.5 px-3 text-right">24h %</th>
                        <th className="py-2.5 px-3 text-right">
                          <ConceptTooltip
                            termId="beta"
                            label="Beta (β)"
                            beginnerHints={beginnerHints}
                            lang={lang}
                            onOpenGlossary={openGlossaryFor}
                            align="right"
                          />
                        </th>
                        <th className="py-2.5 px-3">
                          <ConceptTooltip
                            termId="stability"
                            label={lang === 'cz' ? 'Skóre stability' : 'Stability Score'}
                            beginnerHints={beginnerHints}
                            lang={lang}
                            onOpenGlossary={openGlossaryFor}
                          />
                        </th>
                        <th className="py-2.5 px-3 text-right">
                          <ConceptTooltip
                            termId="pe_ratio"
                            label="P/E"
                            beginnerHints={beginnerHints}
                            lang={lang}
                            onOpenGlossary={openGlossaryFor}
                            align="right"
                          />
                        </th>
                        <th className="py-2.5 px-3 text-right">
                          <ConceptTooltip
                            termId="dividend"
                            label="Div %"
                            beginnerHints={beginnerHints}
                            lang={lang}
                            onOpenGlossary={openGlossaryFor}
                            align="right"
                          />
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-xs">
                      {filteredAssets.map((asset) => {
                        const isSelected = asset.symbol === selectedSymbol;
                        const isPos = asset.changePct >= 0;
                        return (
                          <tr
                            key={asset.symbol}
                            onClick={() => setSelectedSymbol(asset.symbol)}
                            className={`transition cursor-pointer ${
                              isSelected ? 'bg-emerald-500/10' : 'hover:bg-slate-900/70'
                            }`}
                          >
                            <td
                              className="py-3 px-3 text-base"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleWatchlist(asset.symbol);
                              }}
                            >
                              <span
                                className={
                                  asset.isStarred
                                    ? 'text-amber-400'
                                    : 'text-slate-600 hover:text-slate-300'
                                }
                              >
                                {asset.isStarred ? '★' : '☆'}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-white">{asset.symbol}</span>
                                <span className="text-[10px] font-mono text-slate-500">
                                  {asset.marketCap}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {asset.name} • {asset.gicsSector}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex flex-wrap gap-1">
                                {(asset.indices || []).slice(0, 2).map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700/80 text-[10px] font-mono text-cyan-300"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-white">
                              {formatCurrency(asset.price, 2, currency, usdCzkRate)}
                            </td>
                            <td
                              className={`py-3 px-3 text-right font-mono tabular-nums font-semibold ${
                                isPos ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {isPos ? '+' : ''}
                              {asset.changePct.toFixed(2)}%
                            </td>
                            <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-200">
                              {asset.beta.toFixed(2)}
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                  <div
                                    className={`h-full ${asset.stability.barColor}`}
                                    style={{ width: `${asset.stability.score}%` }}
                                  />
                                </div>
                                <span className="font-mono font-bold text-slate-200">
                                  {asset.stability.score}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-slate-300">
                              {asset.peRatio ? `${asset.peRatio}x` : '—'}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-emerald-400">
                              {asset.dividendYield > 0 ? `${asset.dividendYield.toFixed(2)}%` : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: PORTFOLIO RISK X-RAY, REBALANCING & STRESS TESTER */}
          {activeTab === 'portfolio' && (
            <div className="space-y-5">
              {/* Empty-State Advisor Notice (Zero Fake Money) */}
              {portfolioStats.enriched.length === 0 && (
                <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-200">
                  <div className="space-y-1">
                    <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                      <Info className="w-4 h-4 shrink-0" />
                      <span>
                        {lang === 'cz'
                          ? 'Žádné předvyplněné ani fiktivní peníze — čistý AI investiční poradce'
                          : 'Zero Pre-Filled or Fake Money — Pure AI Investment Advisor'}
                      </span>
                    </div>
                    <p className="text-slate-300">
                      {lang === 'cz'
                        ? 'Zde nejsou žádné vymyšlené účty. Můžeš si nastavit cílové procentuální rozložení portfolia níže, nebo dobrovolně zapsat své vlastní skutečné pozice pro AI analýzu Bety a sektorového rizika.'
                        : 'There are no simulated accounts here. You can configure target percentage weights below, or optionally enter your own real positions for AI Beta and sector risk diagnostics.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Top Portfolio Metrics (Only shown when user has entered real positions) */}
              {portfolioStats.enriched.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{lang === 'cz' ? 'Hodnota zapsaných pozic' : 'Recorded Holdings Value'}</span>
                      {currency === 'CZK' && (
                        <input
                          type="number"
                          step="0.05"
                          value={usdCzkRate}
                          onChange={(e) => setUsdCzkRate(parseFloat(e.target.value) || 23.45)}
                          title="Kurz USD/CZK"
                          className="w-16 px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-[10px] font-mono text-amber-300 text-right"
                        />
                      )}
                    </div>
                    <div className="text-xl font-bold font-mono text-white mt-1">
                      {formatCurrency(portfolioStats.totalValue, 2, currency, usdCzkRate)}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
                    <div className="text-xs text-slate-400">
                      {lang === 'cz' ? 'Nerealizovaný P&L' : 'Unrealized P&L'}
                    </div>
                    <div
                      className={`text-xl font-bold font-mono mt-1 ${
                        portfolioStats.totalPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {portfolioStats.totalPnl >= 0 ? '+' : ''}
                      {formatCurrency(portfolioStats.totalPnl, 2, currency, usdCzkRate)} (
                      {portfolioStats.totalPnlPct.toFixed(1)}%)
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
                    <div className="text-xs text-slate-400">
                      <ConceptTooltip
                        termId="beta"
                        label={lang === 'cz' ? 'Vážená Beta portfolia' : 'Weighted Portfolio Beta'}
                        beginnerHints={beginnerHints}
                        lang={lang}
                        onOpenGlossary={openGlossaryFor}
                      />
                    </div>
                    <div className="text-xl font-bold font-mono text-cyan-300 mt-1">
                      {portfolioStats.portfolioBeta.toFixed(2)}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
                    <div className="text-xs text-slate-400">
                      <ConceptTooltip
                        termId="dividend"
                        label={lang === 'cz' ? 'Roční dividendy' : 'Projected Annual Div'}
                        beginnerHints={beginnerHints}
                        lang={lang}
                        onOpenGlossary={openGlossaryFor}
                        align="right"
                      />
                    </div>
                    <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
                      {formatCurrency(portfolioStats.annualDividendIncome, 2, currency, usdCzkRate)}
                    </div>
                  </div>
                </div>
              )}

              {/* Concentration Warning Alert */}
              {portfolioStats.concentrationWarning && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/35 flex items-center gap-3 text-xs text-amber-200">
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <strong>
                      {lang === 'cz' ? 'Upozornění na sektorovou koncentraci:' : 'Sector Concentration Alert:'}
                    </strong>{' '}
                    {lang === 'cz'
                      ? `Sektor ${portfolioStats.concentrationWarning.name} tvoří ${portfolioStats.concentrationWarning.pct.toFixed(
                          1
                        )} % tvého portfolia. Zvaž diverzifikaci do defenzivních sektorů S&P 500 (Healthcare, Consumer Staples, Utilities).`
                      : `${portfolioStats.concentrationWarning.name} accounts for ${portfolioStats.concentrationWarning.pct.toFixed(
                          1
                        )}% of your holdings. Consider diversifying into defensive S&P 500 sectors.`}
                  </div>
                </div>
              )}

              {/* Sector Breakdown & Macro Crisis Stress-Test Simulator */}
              {portfolioStats.enriched.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-800 space-y-4">
                    <h3 className="text-sm font-bold text-white">
                      {lang === 'cz' ? 'Sektorová alokace portfolia' : 'Portfolio GICS Sector Allocation'}
                    </h3>
                    <SectorAllocationDonut items={portfolioStats.sectorBreakdown} lang={lang} />
                  </div>

                  <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">
                        {lang === 'cz' ? 'Stres-test krizových scénářů' : 'Macro Crisis Stress-Test'}
                      </h3>
                      <span className="text-[11px] font-mono text-amber-400">RISK DIAGNOSTIC</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {STRESS_SCENARIOS.map((sc) => (
                        <button
                          key={sc.id}
                          onClick={() => setSelectedStressId(sc.id)}
                          className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                            selectedStressId === sc.id
                              ? 'bg-rose-500/15 border-rose-500/40 text-white font-semibold'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {lang === 'cz' ? sc.nameCz : sc.nameEn}
                        </button>
                      ))}
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-400">
                          {lang === 'cz' ? 'Odhadovaný dopad na portfolio' : 'Estimated Portfolio Impact'}
                        </div>
                        <div className="text-lg font-bold font-mono text-rose-400 mt-0.5">
                          {formatCurrency(portfolioStats.stressLoss, 2, currency, usdCzkRate)} (
                          {portfolioStats.stressLossPct.toFixed(1)}%)
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-slate-400">
                          {lang === 'cz' ? 'Hodnota po šoku' : 'Post-Shock Value'}
                        </div>
                        <div className="text-base font-bold font-mono text-white mt-0.5">
                          {formatCurrency(portfolioStats.stressedValue, 2, currency, usdCzkRate)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Feature 3: Smart Rebalancing & DCA Planner */}
              <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Scale className="w-5 h-5 text-cyan-400" />
                      {lang === 'cz'
                        ? 'AI Doporučení alokace & Pravidelného investování (DCA)'
                        : 'AI Target Allocation & DCA Split Advisor'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {lang === 'cz'
                        ? 'Nastav si ideální procentuální váhy jednotlivých složek portfolia (např. 50 % S&P 500, 25 % Tech, 15 % Dividendy, 10 % Krypto/Zlato).'
                        : 'Configure ideal percentage weights across core index ETFs, growth equities, defensive dividend payers, and hedges.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 text-xs">
                    <span className="text-slate-400 font-mono">
                      {lang === 'cz' ? 'Vlastní měsíční vklad (USD):' : 'Your Monthly Input (USD):'}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="50"
                      value={dcaMonthlyUsd}
                      onChange={(e) => setDcaMonthlyUsd(Math.max(0, parseFloat(e.target.value) || 0))}
                      placeholder="0"
                      className="w-24 px-2 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-emerald-400 font-bold text-right"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {rebalancingPlan.rows.map((bucket) => (
                    <div
                      key={bucket.key}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">
                          {lang === 'cz' ? bucket.labelCz : bucket.labelEn}
                        </span>
                        <span className="font-mono font-bold text-cyan-300">
                          {bucket.targetPct.toFixed(0)}%
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">{bucket.example}</div>

                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={targetWeights[bucket.key]}
                        onChange={(e) =>
                          setTargetWeights((prev) => ({
                            ...prev,
                            [bucket.key]: parseInt(e.target.value, 10) || 0,
                          }))
                        }
                        className="w-full accent-cyan-400 cursor-pointer"
                      />

                      <div className="pt-1 border-t border-slate-800/80 space-y-1 font-mono text-[11px]">
                        <div className="flex justify-between text-slate-400">
                          <span>{lang === 'cz' ? 'Cílový podíl:' : 'Target Share:'}</span>
                          <span className="text-slate-200">{bucket.targetPct.toFixed(0)}%</span>
                        </div>
                        {dcaMonthlyUsd > 0 && (
                          <div className="flex justify-between bg-emerald-500/10 px-2 py-1 rounded text-emerald-300 font-bold">
                            <span>{lang === 'cz' ? 'Rozdělení vkladu:' : 'Split Amount:'}</span>
                            <span>{formatCurrency(bucket.dcaUsd, 0, currency, usdCzkRate)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Optional Real Holdings Entry Form */}
              <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {lang === 'cz'
                        ? 'Volitelný zápis vlastních pozic (pro AI diagnostiku Bety a sektorů)'
                        : 'Optional Real Holdings Input (for AI Beta & Sector Diagnostics)'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {lang === 'cz'
                        ? 'Pokud chceš, aby AI poradce vyhodnotil riziko tvého skutečného portfolia, zadej zde své pozice. Data zůstávají jen v tvém prohlížeči.'
                        : 'Optionally enter your real positions so the AI advisor can evaluate your portfolio Beta and sector risk. Stored locally in your browser only.'}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleAddHolding} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <select
                    value={newPosSymbol}
                    onChange={(e) => setNewPosSymbol(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
                  >
                    {assets.map((a) => (
                      <option key={a.symbol} value={a.symbol}>
                        {a.symbol} — {a.name}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    step="any"
                    value={newPosShares}
                    onChange={(e) => setNewPosShares(e.target.value)}
                    placeholder={lang === 'cz' ? 'Počet kusů' : 'Quantity / Shares'}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
                  />

                  <input
                    type="number"
                    step="any"
                    value={newPosCost}
                    onChange={(e) => setNewPosCost(e.target.value)}
                    placeholder={lang === 'cz' ? 'Nákupní cena ($)' : 'Avg Cost ($)'}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
                  />

                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    + {lang === 'cz' ? 'Přidat k analýze' : 'Add to Analysis'}
                  </button>
                </form>

                {portfolioStats.enriched.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                          <th className="py-2 px-3">Ticker</th>
                          <th className="py-2 px-3 text-right">{lang === 'cz' ? 'Kusy' : 'Shares'}</th>
                          <th className="py-2 px-3 text-right">{lang === 'cz' ? 'Nákup' : 'Avg Cost'}</th>
                          <th className="py-2 px-3 text-right">{lang === 'cz' ? 'Aktuálně' : 'Current'}</th>
                          <th className="py-2 px-3 text-right">{lang === 'cz' ? 'Hodnota' : 'Value'}</th>
                          <th className="py-2 px-3 text-right">P&L</th>
                          <th className="py-2 px-3 text-right">Beta</th>
                          <th className="py-2 px-3 text-right"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {portfolioStats.enriched.map((pos) => (
                          <tr key={pos.symbol} className="hover:bg-slate-900/60">
                            <td className="py-2.5 px-3 font-mono font-bold text-white">{pos.symbol}</td>
                            <td className="py-2.5 px-3 text-right font-mono text-slate-300">{pos.shares}</td>
                            <td className="py-2.5 px-3 text-right font-mono text-slate-400">
                              {formatCurrency(pos.avgCost, 2, currency, usdCzkRate)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-white">
                              {formatCurrency(pos.meta.price, 2, currency, usdCzkRate)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-semibold text-white">
                              {formatCurrency(pos.marketVal, 2, currency, usdCzkRate)}
                            </td>
                            <td
                              className={`py-2.5 px-3 text-right font-mono font-semibold ${
                                pos.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {pos.pnl >= 0 ? '+' : ''}
                              {formatCurrency(pos.pnl, 2, currency, usdCzkRate)} ({pos.pnlPct.toFixed(1)}%)
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-cyan-300">
                              {pos.meta.beta.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                onClick={() =>
                                  setRealHoldings((prev) => prev.filter((p) => p.symbol !== pos.symbol))
                                }
                                className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: INTERACTIVE COMPOUND INTEREST, TER FEES & INFLATION CALCULATOR */}
          {activeTab === 'calculator' && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-800 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-emerald-400" />
                      {lang === 'cz'
                        ? 'Interaktivní kalkulačka složeného úročení, poplatků (TER) a inflace'
                        : 'Interactive Compound Interest, Fee Drag (TER) & Inflation Calculator'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {lang === 'cz'
                        ? 'Posuvníky si nastav počáteční vklad, měsíční úložku a dobu investování. Okamžitě uvidíš sílu složeného úročení i to, kolik peněz sežerou vysoké poplatky fondů.'
                        : 'Adjust initial deposit, monthly contribution, and horizon to see compounding power, fund fee drag, and inflation-adjusted purchasing power.'}
                    </p>
                  </div>

                  <button
                    onClick={() => setCalcInitialUsd(Math.round(portfolioStats.totalValue || 5000))}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-xs font-semibold text-cyan-300 cursor-pointer"
                  >
                    {lang === 'cz'
                      ? `Použít hodnotu mého portfolia (${formatCurrency(portfolioStats.totalValue, 0, currency, usdCzkRate)})`
                      : `Use My Portfolio Value (${formatCurrency(portfolioStats.totalValue, 0, currency, usdCzkRate)})`}
                  </button>
                </div>

                {/* Interactive Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">
                        {lang === 'cz' ? 'Počáteční vklad:' : 'Initial Deposit:'}
                      </span>
                      <span className="font-mono font-bold text-white">
                        {formatCurrency(calcInitialUsd, 0, currency, usdCzkRate)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100000"
                      step="500"
                      value={calcInitialUsd}
                      onChange={(e) => setCalcInitialUsd(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">
                        {lang === 'cz' ? 'Měsíční vklad (DCA):' : 'Monthly Contribution:'}
                      </span>
                      <span className="font-mono font-bold text-emerald-400">
                        {formatCurrency(calcMonthlyUsd, 0, currency, usdCzkRate)} / měs.
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="5000"
                      step="50"
                      value={calcMonthlyUsd}
                      onChange={(e) => setCalcMonthlyUsd(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">
                        {lang === 'cz' ? 'Investiční horizont:' : 'Time Horizon:'}
                      </span>
                      <span className="font-mono font-bold text-cyan-300">
                        {calcYears} {lang === 'cz' ? 'let' : 'years'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="3"
                      max="40"
                      step="1"
                      value={calcYears}
                      onChange={(e) => setCalcYears(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">
                        {lang === 'cz' ? 'Očekávaný roční výnos:' : 'Expected Annual Return:'}
                      </span>
                      <span className="font-mono font-bold text-white">{calcReturnPct.toFixed(1)}%</span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="15"
                      step="0.5"
                      value={calcReturnPct}
                      onChange={(e) => setCalcReturnPct(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">
                        {lang === 'cz' ? 'Poplatek levného ETF (TER):' : 'Low-Cost ETF Fee (TER):'}
                      </span>
                      <span className="font-mono font-bold text-emerald-400">
                        {calcLowFeePct.toFixed(2)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.03"
                      max="0.5"
                      step="0.02"
                      value={calcLowFeePct}
                      onChange={(e) => setCalcLowFeePct(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">
                        {lang === 'cz' ? 'Roční inflace (ztráta kupní síly):' : 'Annual Inflation Rate:'}
                      </span>
                      <span className="font-mono font-bold text-amber-400">
                        {calcInflationPct.toFixed(1)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="8"
                      step="0.5"
                      value={calcInflationPct}
                      onChange={(e) => setCalcInflationPct(Number(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </div>
                </div>

                {/* 4 Result Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-slate-400">
                      {lang === 'cz' ? 'Celkem vloženo z kapsy' : 'Total Principal Contributed'}
                    </div>
                    <div className="text-lg font-bold font-mono text-slate-200 mt-1">
                      {formatCurrency(compoundProjection.final.invested, 0, currency, usdCzkRate)}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/35">
                    <div className="text-[11px] text-emerald-300 font-semibold">
                      {lang === 'cz'
                        ? `Konečná hodnota (ETF ${calcLowFeePct.toFixed(2)}%)`
                        : `Final Value (Low-Fee ETF)`}
                    </div>
                    <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
                      {formatCurrency(compoundProjection.final.lowFeeNominal, 0, currency, usdCzkRate)}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/35">
                    <div className="text-[11px] text-cyan-300 font-semibold">
                      {lang === 'cz'
                        ? `Reálná kupní síla (po inflaci ${calcInflationPct}%)`
                        : `Real Purchasing Power (After Inflation)`}
                    </div>
                    <div className="text-lg font-bold font-mono text-cyan-300 mt-1">
                      {formatCurrency(compoundProjection.final.realBuyingPower, 0, currency, usdCzkRate)}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/35">
                    <div className="text-[11px] text-rose-300 font-semibold">
                      {lang === 'cz'
                        ? `Ztráta na poplatcích (vs. drahý fond ${calcHighFeePct}%)`
                        : `Fee Drag vs. ${calcHighFeePct}% Mutual Fund`}
                    </div>
                    <div className="text-lg font-bold font-mono text-rose-400 mt-1">
                      -{formatCurrency(compoundProjection.final.feeLost, 0, currency, usdCzkRate)}
                    </div>
                  </div>
                </div>

                {/* Visual Growth Bar Chart by Milestone Years */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-white">
                      {lang === 'cz'
                        ? 'Vývoj majetku v čase (Vlastní vklady vs. Zisk ze složeného úročení)'
                        : 'Wealth Growth Over Time (Principal vs. Compounding Gains)'}
                    </span>
                    <div className="flex items-center gap-4 text-[11px] font-mono">
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <span className="w-2.5 h-2.5 rounded-sm bg-slate-600" />
                        {lang === 'cz' ? 'Vloženo' : 'Principal'}
                      </span>
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                        {lang === 'cz' ? 'Zisk ze složeného úročení' : 'Compound Growth'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {compoundProjection.rows
                      .filter(
                        (r) =>
                          r.year === 1 ||
                          r.year === compoundProjection.rows.length ||
                          r.year % Math.max(1, Math.floor(calcYears / 8)) === 0
                      )
                      .map((r) => {
                        const maxVal = Math.max(1, compoundProjection.final.lowFeeNominal);
                        const principalPct = Math.min(100, (r.invested / maxVal) * 100);
                        const gainPct = Math.max(
                          0,
                          Math.min(100 - principalPct, ((r.lowFeeNominal - r.invested) / maxVal) * 100)
                        );
                        return (
                          <div key={r.year} className="space-y-1 text-xs">
                            <div className="flex justify-between font-mono text-[11px]">
                              <span className="text-slate-400">
                                {lang === 'cz' ? `Rok ${r.year}` : `Year ${r.year}`}
                              </span>
                              <span className="text-white font-semibold">
                                {formatCurrency(r.lowFeeNominal, 0, currency, usdCzkRate)}{' '}
                                <span className="text-cyan-400 font-normal">
                                  ({lang === 'cz' ? 'reálně' : 'real'}:{' '}
                                  {formatCurrency(r.realBuyingPower, 0, currency, usdCzkRate)})
                                </span>
                              </span>
                            </div>
                            <div className="w-full h-3 rounded-full bg-slate-900 overflow-hidden flex">
                              <div
                                className="bg-slate-600 h-full"
                                style={{ width: `${principalPct}%` }}
                              />
                              <div
                                className="bg-emerald-500 h-full"
                                style={{ width: `${gainPct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DIVIDEND TRACKER & MACRO CALENDAR */}
          {activeTab === 'dividends' && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {lang === 'cz'
                        ? 'Projekce pasivního dividendového příjmu'
                        : 'Projected Passive Dividend Income'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {lang === 'cz'
                        ? `Průměrný dividendový výnos portfolia: ${portfolioStats.portfolioYield.toFixed(2)} % ročně`
                        : `Portfolio Weighted Dividend Yield: ${portfolioStats.portfolioYield.toFixed(2)}% annually`}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">
                      {lang === 'cz' ? 'Odhad ročně / měsíčně' : 'Annual / Monthly Est.'}
                    </div>
                    <div className="text-lg font-bold font-mono text-emerald-400">
                      {formatCurrency(portfolioStats.annualDividendIncome, 2, currency, usdCzkRate)} /{' '}
                      {formatCurrency(portfolioStats.annualDividendIncome / 12, 2, currency, usdCzkRate)}
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                        <th className="py-2 px-3">Ticker</th>
                        <th className="py-2 px-3 text-right">Yield %</th>
                        <th className="py-2 px-3 text-right">
                          {lang === 'cz' ? 'Roční div./akcii' : 'Annual Div/Sh'}
                        </th>
                        <th className="py-2 px-3 text-right">
                          {lang === 'cz' ? 'Roční příjem' : 'Annual Income'}
                        </th>
                        <th className="py-2 px-3 text-right">Ex-Div Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {portfolioStats.enriched.map((pos) => (
                        <tr key={pos.symbol}>
                          <td className="py-2.5 px-3 font-mono font-bold text-white">{pos.symbol}</td>
                          <td className="py-2.5 px-3 text-right font-mono text-emerald-400">
                            {pos.meta.dividendYield.toFixed(2)}%
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-300">
                            {formatCurrency(pos.meta.annualDividendPerShare, 2, currency, usdCzkRate)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-white">
                            {formatCurrency(pos.annualDiv, 2, currency, usdCzkRate)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-400">
                            {pos.meta.exDivDate}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Macroeconomic & Earnings Calendar */}
              <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-800 space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-cyan-400" />
                  {lang === 'cz'
                    ? 'Makroekonomický & Výsledkový kalendář'
                    : 'Macroeconomic & Institutional Earnings Calendar'}
                </h3>
                <div className="space-y-2.5">
                  {MACRO_EVENTS.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-cyan-300 font-semibold">{ev.date}</span>
                          <span className="text-slate-500 font-mono">{ev.time}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">
                            {ev.category}
                          </span>
                        </div>
                        <div className="font-semibold text-white mt-1">{ev.title}</div>
                      </div>
                      <div className="text-right font-mono">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            ev.impact === 'Critical'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {ev.impact}
                        </span>
                        <div className="text-[11px] text-slate-400 mt-1">
                          Est: <strong className="text-slate-200">{ev.forecast}</strong> • Prev: {ev.previous}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PRICE ALERTS */}
          {activeTab === 'alerts' && (
            <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-400" />
                {lang === 'cz' ? 'Cenové hlídače (Price Alerts)' : 'Automated Price Threshold Alerts'}
              </h3>

              <form onSubmit={handleAddAlert} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  value={alertSymbol}
                  onChange={(e) => setAlertSymbol(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
                >
                  {assets.map((a) => (
                    <option key={a.symbol} value={a.symbol}>
                      {a.symbol} ({formatCurrency(a.price)})
                    </option>
                  ))}
                </select>

                <select
                  value={alertCondition}
                  onChange={(e) => setAlertCondition(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                >
                  <option value="above">{lang === 'cz' ? 'Stoupne nad (Above)' : 'Rises Above'}</option>
                  <option value="below">{lang === 'cz' ? 'Klesne pod (Below)' : 'Drops Below'}</option>
                </select>

                <input
                  type="number"
                  step="any"
                  value={alertTarget}
                  onChange={(e) => setAlertTarget(e.target.value)}
                  placeholder="Target Price ($)"
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
                />

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  + {lang === 'cz' ? 'Nastavit alert' : 'Create Alert'}
                </button>
              </form>

              <div className="space-y-2">
                {alerts.map((al) => (
                  <div
                    key={al.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-white">{al.symbol}</span>
                      <span className="text-slate-400">
                        {al.condition === 'above' ? '≥' : '≤'}{' '}
                        <strong className="text-cyan-300 font-mono">{formatCurrency(al.target)}</strong>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                          al.triggered
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {al.triggered ? 'TRIGGERED' : 'MONITORING'}
                      </span>
                    </div>
                    <button
                      onClick={() => setAlerts((prev) => prev.filter((x) => x.id !== al.id))}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: LIVE RADAR (ACTIVE VS PASSIVE VISITOR TELEMETRY) */}
          {activeTab === 'radar' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
                  <div className="text-xs text-slate-400">
                    {lang === 'cz' ? 'Aktivní relace (ACTIVE)' : 'Active Sessions (ACTIVE)'}
                  </div>
                  <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
                    {radarSessions.filter((s) => s.status === 'ACTIVE').length}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
                  <div className="text-xs text-slate-400">
                    {lang === 'cz' ? 'Pasivní / Nečinní (>45s)' : 'Passive / Idle (>45s)'}
                  </div>
                  <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
                    {radarSessions.filter((s) => s.status !== 'ACTIVE').length}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
                  <div className="text-xs text-slate-400">
                    {lang === 'cz' ? 'Tvůj aktuální stav' : 'Your Current Status'}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isUserActive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                      }`}
                    />
                    <span
                      className={`text-lg font-bold font-mono ${
                        isUserActive ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {isUserActive ? 'ACTIVE' : 'PASSIVE'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Users className="w-5 h-5 text-cyan-400" />
                      {lang === 'cz'
                        ? 'Live Radar přítomnosti & aktivity uživatelů'
                        : 'Live Visitor Presence & Engagement Telemetry'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {lang === 'cz'
                        ? 'Automaticky detekuje pohyb myši, klávesnici a aktivitu karty. Po 45s nečinnosti přepíná uživatele do stavu PASSIVE.'
                        : 'Automatically tracks cursor, keyboard, and tab focus. Switches users to PASSIVE after 45s of inactivity.'}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                        <th className="py-2 px-3">{lang === 'cz' ? 'Uživatel' : 'User'}</th>
                        <th className="py-2 px-3">{lang === 'cz' ? 'Stav' : 'State'}</th>
                        <th className="py-2 px-3">{lang === 'cz' ? 'Sledovaný ticker' : 'Viewing Ticker'}</th>
                        <th className="py-2 px-3">{lang === 'cz' ? 'Aktivní záložka' : 'Active Module'}</th>
                        <th className="py-2 px-3 text-right">{lang === 'cz' ? 'AI dotazy' : 'AI Queries'}</th>
                        <th className="py-2 px-3 text-right">{lang === 'cz' ? 'Poslední aktivita' : 'Last Seen'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {radarSessions.map((sess) => (
                        <tr key={sess.id} className="hover:bg-slate-900/60">
                          <td className="py-2.5 px-3 font-semibold text-white">
                            {sess.user}{' '}
                            {sess.id === sessionId && (
                              <span className="text-[10px] font-mono text-cyan-400">(You)</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                sess.status === 'ACTIVE'
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  sess.status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-amber-400'
                                }`}
                              />
                              {sess.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-cyan-300">{sess.symbol}</td>
                          <td className="py-2.5 px-3 font-mono uppercase text-slate-300">{sess.tab}</td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-200">
                            {sess.aiQueries}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-400">
                            {new Date(sess.lastSeen).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Live Activity Stream */}
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <div className="text-[11px] font-mono uppercase text-slate-400">
                    {lang === 'cz' ? 'Živý proud událostí relace' : 'Live Session Event Stream'}
                  </div>
                  <div className="max-h-44 overflow-y-auto space-y-1.5 text-xs">
                    {activityEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-500">{ev.time}</span>
                          <span className="font-semibold text-white">{ev.user}:</span>
                          <span className="text-slate-300">{ev.action}</span>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-bold ${
                            ev.status === 'ACTIVE' ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Automated AI Technical Scan + Gemini AI Research Copilot (4 cols on XL) */}
        <aside className="xl:col-span-4 space-y-5">
          {/* Automated AI Technical & Risk Scan Card */}
          <div className="rounded-2xl bg-[#0b1120]/95 border border-slate-800/90 p-5 shadow-xl space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                {lang === 'cz'
                  ? `AI Technický sken: ${selectedAsset.symbol}`
                  : `AI Technical Scan: ${selectedAsset.symbol}`}
              </h3>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  activeAnalytics.stability.score >= 70
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : activeAnalytics.stability.score >= 46
                    ? 'bg-cyan-500/15 text-cyan-300'
                    : 'bg-rose-500/15 text-rose-300'
                }`}
              >
                {activeAnalytics.stability.score >= 70
                  ? 'LOW RISK'
                  : activeAnalytics.stability.score >= 46
                  ? 'MEDIUM RISK'
                  : 'HIGH RISK'}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">{lang === 'cz' ? 'Trend' : 'Trend Direction'}</span>
                <span className={`font-semibold ${activeAnalytics.signalTone}`}>
                  {activeAnalytics.trendLabel}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">RSI (14)</span>
                <span className="font-mono text-slate-200">{activeAnalytics.rsiState}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[11px] text-slate-400">
                    <ConceptTooltip
                      termId="max_drawdown"
                      label="Max Drawdown"
                      beginnerHints={beginnerHints}
                      lang={lang}
                      onOpenGlossary={openGlossaryFor}
                    />
                  </div>
                  <div className="font-mono font-bold text-rose-400 mt-0.5">
                    -{activeAnalytics.indicators.maxDrawdownPct}%
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[11px] text-slate-400">
                    <ConceptTooltip
                      termId="sharpe"
                      label="Sharpe Ratio"
                      beginnerHints={beginnerHints}
                      lang={lang}
                      onOpenGlossary={openGlossaryFor}
                      align="right"
                    />
                  </div>
                  <div className="font-mono font-bold text-emerald-400 mt-0.5">
                    {activeAnalytics.indicators.sharpeRatio}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive AI Research & Portfolio Advisor Chat */}
          <div className="rounded-2xl bg-[#0b1120]/95 border border-slate-800/90 p-5 shadow-xl flex flex-col h-[540px]">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {lang === 'cz' ? 'AI Investiční & Rizikový Kopilot' : 'AI Investment & Risk Copilot'}
                  </h3>
                  <p className="text-[10px] font-mono text-slate-400">
                    {apiKeys.gemini ? 'Gemini 2.5 Flash Connected' : 'Quantitative Research Engine'}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {(lang === 'cz'
                ? [
                    `Zhodnoť riziko a Betu ${selectedAsset.symbol}`,
                    'Jak je na tom moje portfolio vs. S&P 500?',
                    'Vysvětli mi RSI a P/E u této akcie',
                  ]
                : [
                    `Analyze risk & Beta of ${selectedAsset.symbol}`,
                    'Review my portfolio concentration',
                    'Explain RSI & P/E for this asset',
                  ]
              ).map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleAskAi(chip)}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-cyan-300 transition cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {aiMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-emerald-500/15 border border-emerald-500/30 text-white ml-6'
                      : 'bg-slate-950 border border-slate-800 text-slate-200 mr-4'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              {aiThinking && (
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-[11px]">
                  {lang === 'cz' ? 'AI analyzuje data...' : 'AI analyzing market metrics...'}
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAskAi();
              }}
              className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder={
                  lang === 'cz'
                    ? 'Zeptej se AI na akcii, index nebo riziko...'
                    : 'Ask AI about any S&P stock, Beta, or risk...'
                }
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiThinking || !aiInput.trim()}
                className="p-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </aside>
      </main>

      {/* Modals */}
      <GlossaryModal
        isOpen={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        initialTermId={glossaryTermId}
        lang={lang}
      />

      <DataFeedModal
        isOpen={feedModalOpen}
        onClose={() => setFeedModalOpen(false)}
        apiKeys={apiKeys}
        onSaveKeys={(keys) => {
          setApiKeys(keys);
          localStorage.setItem('apex_api_keys', JSON.stringify(keys));
          syncLiveQuotes();
          pushToast(
            lang === 'cz' ? 'API klíče uloženy' : 'API Connectors Saved',
            lang === 'cz' ? 'Synchronizuji živá data...' : 'Syncing live feeds...',
            'success'
          );
        }}
        onRefreshNow={syncLiveQuotes}
        lang={lang}
      />
    </div>
  );
}