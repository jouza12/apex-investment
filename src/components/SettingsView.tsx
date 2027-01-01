"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  FileCheck2,
  Globe,
  Moon,
  Sun,
  User,
} from "lucide-react";
import { useApex } from "@/context/ApexContext";
import { cn, USD_TO_CZK } from "@/lib/utils";

export function SettingsView() {
  const {
    userProfile,
    updateUserProfile,
    currency,
    setCurrency,
    lang,
    setLang,
    usdToCzk,
    theme,
    setTheme,
    liveSimulation,
    setLiveSimulation,
  } = useApex();
  const isEn = lang === "en";

  const [name, setName] = useState(userProfile.name);
  const [profileSaved, setProfileSaved] = useState(false);

  React.useEffect(() => {
    setName(userProfile.name);
  }, [userProfile.name]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleResetDisclaimer = () => {
    try {
      window.localStorage.removeItem("apex_ai_disclaimer_accepted_v1");
    } catch {
      // ignore
    }
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {isEn ? "Settings" : "Nastavení"}
        </h1>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {isEn
            ? "Manage investor profile, language, currency, theme, and AI disclaimer"
            : "Správa profilu investora, jazyka, výchozí měny, vzhledu rozhraní a právního prohlášení"}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Investor Profile */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-[#111827] lg:col-span-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <User className="h-4.5 w-4.5 text-emerald-500" />
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isEn ? "Investor Profile" : "Profil investora"}
              </h2>
            </div>
            <span className="rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {userProfile.tier}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                {isEn ? "Investor Name" : "Jméno investora"}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isEn ? "Enter your name..." : "Zadejte své jméno..."}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              {profileSaved ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Změny uloženy
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                {isEn ? "Save Profile" : "Uložit profil"}
              </button>
            </div>
          </div>
        </form>

        {/* Preferences: Currency & Theme */}
        <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-[#111827] lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <Globe className="h-4.5 w-4.5 text-emerald-500" />
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {isEn ? "Display & Language Preferences" : "Předvolby zobrazení a jazyka"}
            </h2>
          </div>

          {/* Language */}
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {isEn ? "Interface Language" : "Jazyk rozhraní"}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                onClick={() => setLang("cs")}
                className={cn(
                  "rounded-xl border px-4 py-2.5 text-left text-xs font-bold transition",
                  lang === "cs"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    : "border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400"
                )}
              >
                🇨🇿 Čeština (CZ)
              </button>
              <button
                onClick={() => setLang("en")}
                className={cn(
                  "rounded-xl border px-4 py-2.5 text-left text-xs font-bold transition",
                  lang === "en"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    : "border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400"
                )}
              >
                🇬🇧 English (EN)
              </button>
            </div>
          </div>

          {/* Currency */}
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {isEn ? "Default Currency" : "Výchozí měna cen a cílů"}
            </div>
            <p className="text-[11px] text-slate-400">
              {isEn ? "Live FX rate:" : "Aktuální přepočetní kurz:"} 1 USD ={" "}
              {usdToCzk.toFixed(2)} CZK
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-3">
              {(["CZK", "USD"] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={cn(
                    "rounded-xl border px-4 py-3 text-left transition",
                    currency === c
                      ? "border-emerald-500 bg-emerald-500/10"
                      : "border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                  )}
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {c === "CZK"
                      ? "Kč Česká koruna (CZK)"
                      : "$ Americký dolar (USD)"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Barevný motiv
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-3">
              <button
                onClick={() => setTheme("dark")}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold transition",
                  theme === "dark"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                    : "border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400"
                )}
              >
                <Moon className="h-4 w-4" />
                Tmavý režim (#0B0F19)
              </button>
              <button
                onClick={() => setTheme("light")}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold transition",
                  theme === "light"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-700"
                    : "border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400"
                )}
              >
                <Sun className="h-4 w-4" />
                Světlý režim
              </button>
            </div>
          </div>

          {/* Live Data Toggle */}
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5 dark:bg-slate-900/70">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Živá aktualizace tržních kurzů
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Automatická aktualizace cen každé 3,5 sekundy
              </div>
            </div>
            <button
              onClick={() => setLiveSimulation(!liveSimulation)}
              className={cn(
                "relative h-6 w-11 rounded-full transition-colors",
                liveSimulation
                  ? "bg-emerald-600"
                  : "bg-slate-300 dark:bg-slate-700"
              )}
            >
              <span
                className={cn(
                  "block h-4.5 w-4.5 translate-y-0.5 rounded-full bg-white shadow-xs transition-transform",
                  liveSimulation ? "translate-x-5.5" : "translate-x-1"
                )}
              />
            </button>
          </div>
        </div>

        {/* AI Disclaimer */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-[#111827] lg:col-span-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-500">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Právní prohlášení a souhlas s AI poradenstvím
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Potvrzeno · Veškerá doporučení generuje AI a autor aplikace
                  nenese žádnou odpovědnost.
                </p>
              </div>
            </div>
            <button
              onClick={handleResetDisclaimer}
              className="shrink-0 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Zobrazit prohlášení znovu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
