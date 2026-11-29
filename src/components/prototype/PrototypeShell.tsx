"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  HeartPulse,
  Home,
  Info,
  Pill,
  ShieldAlert,
  User,
  X,
} from "lucide-react";
import { KidIdProvider, useKidId } from "@/context/KidIdContext";
import { UI_COPY } from "@/lib/i18n";
import { TabId } from "@/lib/types";
import { WelcomeScreen } from "./WelcomeScreen";
import { HomeScreen } from "./HomeScreen";
import { HealthScreen } from "./HealthScreen";
import { SosScreen } from "./SosScreen";
import { MedsScreen } from "./MedsScreen";
import { DocsScreen } from "./DocsScreen";
import { ProfileScreen } from "./ProfileScreen";

function PrototypeInner() {
  const { store, hydrated } = useKidId();
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [showInfoBanner, setShowInfoBanner] = useState(false);
  const t = UI_COPY[store.lang];

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-paper)]">
        <div className="h-6 w-6 rounded-full border-2 border-[var(--accent-primary)] border-t-transparent animate-spin" />
      </div>
    );
  }

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "home", label: t.tabs.home, icon: Home },
    { id: "health", label: t.tabs.health, icon: HeartPulse },
    { id: "sos", label: t.tabs.sos, icon: ShieldAlert },
    { id: "meds", label: t.tabs.meds, icon: Pill },
    { id: "docs", label: t.tabs.docs, icon: FileText },
    { id: "profile", label: t.tabs.profile, icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#f1f5f4] flex justify-center selection:bg-[var(--accent-soft)]">
      {/* Authentic Mobile App Frame (Max 430px on desktop, 100% on mobile) */}
      <div className="w-full max-w-[430px] min-h-screen bg-[var(--bg-paper)] relative flex flex-col sm:shadow-2xl sm:border-x sm:border-[var(--border-hairline)]">
        {/* Compact, Clean App Header */}
        <header className="sticky top-0 z-30 w-full bg-white/90 backdrop-blur-md border-b border-[var(--border-hairline)] px-4 py-2.5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors py-1 px-1.5 -ml-1 rounded-lg hover:bg-gray-100"
            title="Back to Landing Page"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden xs:inline">Overview</span>
          </Link>

          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)] animate-pulse" />
            <span className="font-editorial text-lg font-medium text-[var(--ink-primary)]">
              KID.ID
            </span>
          </div>

          {/* Compact Info Icon Trigger with Tooltip */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowInfoBanner(!showInfoBanner)}
              className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-[var(--status-warning-bg)] text-[var(--status-warning)] hover:opacity-85 transition-opacity cursor-pointer border border-[var(--status-warning)]/20 shadow-2xs"
              title="Test version: data stays in this browser"
              aria-label="Test version details"
            >
              <Info className="h-4 w-4 shrink-0" />
            </button>

            {/* Info Dropdown Popover */}
            {showInfoBanner && (
              <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-72 rounded-2xl bg-white p-3.5 shadow-2xl border border-[var(--border-hairline)] animate-fade-in text-xs leading-relaxed text-[var(--ink-body)]">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="font-semibold text-[var(--status-warning)] flex items-center gap-1">
                    <Info className="h-3.5 w-3.5" />
                    Browser Prototype
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowInfoBanner(false)}
                    className="p-0.5 text-gray-400 hover:text-gray-600 rounded"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                  {t.banner}
                </p>
              </div>
            )}
          </div>
        </header>

        {/* Scrollable Screen Content with Safe Bottom Margin */}
        <main className="w-full flex-1 px-4 pt-3 pb-28">
          {!store.profile ? (
            <WelcomeScreen onDone={() => setActiveTab("home")} />
          ) : (
            <div key={activeTab}>
              {activeTab === "home" && <HomeScreen onNavigate={setActiveTab} />}
              {activeTab === "health" && <HealthScreen />}
              {activeTab === "sos" && <SosScreen />}
              {activeTab === "meds" && <MedsScreen />}
              {activeTab === "docs" && <DocsScreen />}
              {activeTab === "profile" && (
                <ProfileScreen onDemoLoaded={() => setActiveTab("home")} />
              )}
            </div>
          )}
        </main>

        {/* Docked Authentic Native-Feel Bottom Navigation Bar */}
        {store.profile && (
          <nav
            aria-label="Primary"
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white/95 backdrop-blur-xl border-t border-[var(--border-hairline)] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-40 pt-1.5 px-2 pb-[max(env(safe-area-inset-bottom),0.65rem)]"
          >
            <div className="grid grid-cols-6 gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const isSos = item.id === "sos";

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex flex-col items-center justify-center gap-1 py-1.5 px-0.5 rounded-xl transition-all cursor-pointer ${
                      isActive
                        ? isSos
                          ? "bg-[var(--accent-coral-soft)] text-[var(--accent-coral)]"
                          : "bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-gray-50"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        isActive
                          ? isSos
                            ? "text-[var(--accent-coral)]"
                            : "text-[var(--accent-primary)] scale-110"
                          : "text-gray-400"
                      } transition-transform`}
                    />
                    <span
                      className={`text-[10px] leading-none tracking-tight ${
                        isActive ? "font-bold" : "font-medium"
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}

export function PrototypeShell() {
  return (
    <KidIdProvider>
      <PrototypeInner />
    </KidIdProvider>
  );
}
