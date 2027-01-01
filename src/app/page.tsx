"use client";

import React from "react";
import { useApex } from "@/context/ApexContext";
import { AppShell } from "@/components/AppShell";
import { DashboardView } from "@/components/DashboardView";
import { AdvisorView } from "@/components/AdvisorView";
import { MarketsView } from "@/components/MarketsView";
import { PortfolioView } from "@/components/PortfolioView";
import { SettingsView } from "@/components/SettingsView";
import { DisclaimerGate } from "@/components/DisclaimerGate";

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="h-48 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 xl:col-span-7" />
        <div className="h-48 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 xl:col-span-5" />
      </div>
      <div className="h-36 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="h-72 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 xl:col-span-7" />
        <div className="h-72 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 xl:col-span-5" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const { activeTab, isLoading } = useApex();

  return (
    <DisclaimerGate>
      <AppShell>
        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <>
            {activeTab === "dashboard" && <DashboardView />}
            {activeTab === "advisor" && <AdvisorView />}
            {activeTab === "markets" && <MarketsView />}
            {activeTab === "portfolio" && <PortfolioView />}
            {activeTab === "settings" && <SettingsView />}
          </>
        )}
      </AppShell>
    </DisclaimerGate>
  );
}
