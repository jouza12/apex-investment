"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Check, ShieldAlert, Sparkles } from "lucide-react";
import { ApexLogo } from "@/components/ApexLogo";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "apex_ai_disclaimer_accepted_v1";

export function DisclaimerGate({ children }: { children: React.ReactNode }) {
  const [checkedStorage, setCheckedStorage] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [isBoxChecked, setIsBoxChecked] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "true") {
        setAccepted(true);
      }
    } catch {
      // ignore storage errors
    } finally {
      setCheckedStorage(true);
    }
  }, []);

  const handleContinue = () => {
    if (!isBoxChecked) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore storage errors
    }
    setAccepted(true);
  };

  if (!checkedStorage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0F19]">
        <div className="h-9 w-9 animate-pulse rounded-full bg-emerald-500/30" />
      </div>
    );
  }

  if (accepted) {
    return <>{children}</>;
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0F19] px-4 py-10 text-slate-100">
      {/* Subtle background glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/12 blur-3xl" />

      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-slate-800 bg-[#111827] p-6 shadow-2xl sm:p-8">
        {/* Brand Header */}
        <div className="flex items-center gap-3">
          <ApexLogo className="h-10 w-10 shrink-0" />
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white">
              APEX INVESTMENT
            </div>
            <div className="text-[11px] font-medium tracking-wider text-emerald-400 uppercase">
              AI Investiční Poradce
            </div>
          </div>
        </div>

        {/* Warning Banner */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <h1 className="font-display text-base font-bold text-white">
              Důležité upozornění před vstupem
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-amber-200/90">
              Než otevřeš aplikaci, přečti si prosím následující prohlášení a
              potvrď svůj souhlas.
            </p>
          </div>
        </div>

        {/* Legal / AI Disclaimer Body */}
        <div className="mt-5 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-xs leading-relaxed text-slate-300">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <p>
              <strong>Veškerá doporučení generuje umělá inteligence (AI):</strong>{" "}
              Všechny pokyny, signály, skóre, cílové ceny a analýzy zobrazené v
              této aplikaci jsou automaticky generovány pomocí AI —{" "}
              <strong>nejedná se o osobní doporučení autora aplikace</strong> ani
              o licencované investiční poradenství.
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p>
              <strong>Vyloučení odpovědnosti:</strong> Autor a provozovatel této
              aplikace <strong>nenese žádnou právní ani finanční odpovědnost</strong>{" "}
              za tvá investiční rozhodnutí, případné ztráty či škody vzniklé na
              základě informací z této aplikace. Veškeré investování probíhá
              výhradně na tvé vlastní riziko.
            </p>
          </div>
        </div>

        {/* Mandatory Checkbox */}
        <div
          role="checkbox"
          aria-checked={isBoxChecked}
          tabIndex={0}
          onClick={() => setIsBoxChecked((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              setIsBoxChecked((v) => !v);
            }
          }}
          className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-emerald-500/40 focus:border-emerald-500 focus:outline-none"
        >
          <span
            className={cn(
              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
              isBoxChecked
                ? "border-emerald-500 bg-emerald-500 text-white"
                : "border-slate-600 bg-slate-900 text-transparent"
            )}
          >
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </span>
          <span className="text-xs leading-relaxed text-slate-200 select-none">
            <strong>Souhlasím a beru na vědomí</strong>, že veškeré pokyny a
            doporučení v aplikaci pocházejí od AI (nikoli od autora aplikace), a
            že autor aplikace nenese žádnou odpovědnost za má finanční
            rozhodnutí.
          </span>
        </div>

        {/* Enter Button */}
        <button
          type="button"
          disabled={!isBoxChecked}
          onClick={handleContinue}
          className={cn(
            "mt-5 w-full rounded-xl py-3.5 text-sm font-bold transition",
            isBoxChecked
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-500"
              : "cursor-not-allowed bg-slate-800 text-slate-500"
          )}
        >
          {isBoxChecked
            ? "Souhlasím a vstoupit do Apex Investment"
            : "Nejprve zaškrtni souhlas výše"}
        </button>
      </div>
    </div>
  );
}
