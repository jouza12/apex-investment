import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type Currency = "USD" | "CZK";

export const USD_TO_CZK = 23.45;

export function formatCurrency(
  amountUsd: number,
  currency: Currency,
  options?: { compact?: boolean; showSign?: boolean; fxRate?: number }
): string {
  const rate = options?.fxRate ?? USD_TO_CZK;
  const value = currency === "CZK" ? amountUsd * rate : amountUsd;
  const absVal = Math.abs(value);
  const sign = value < 0 ? "-" : options?.showSign && value > 0 ? "+" : "";

  if (options?.compact) {
    if (absVal >= 1_000_000_000_000) {
      return `${sign}${currency === "USD" ? "$" : ""}${(absVal / 1_000_000_000_000).toFixed(2)}T${currency === "CZK" ? " Kč" : ""}`;
    }
    if (absVal >= 1_000_000_000) {
      return `${sign}${currency === "USD" ? "$" : ""}${(absVal / 1_000_000_000).toFixed(2)}B${currency === "CZK" ? " Kč" : ""}`;
    }
    if (absVal >= 1_000_000) {
      return `${sign}${currency === "USD" ? "$" : ""}${(absVal / 1_000_000).toFixed(2)}M${currency === "CZK" ? " Kč" : ""}`;
    }
    if (absVal >= 1_000) {
      return `${sign}${currency === "USD" ? "$" : ""}${(absVal / 1_000).toFixed(1)}k${currency === "CZK" ? " Kč" : ""}`;
    }
  }

  if (currency === "CZK") {
    return `${sign}${absVal.toLocaleString("cs-CZ", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} Kč`;
  }

  return `${sign}$${absVal.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatPercent(val: number, showSign = true): string {
  const sign = showSign && val > 0 ? "+" : "";
  return `${sign}${val.toFixed(2)}%`;
}
