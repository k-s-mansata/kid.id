"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  CircleHelp,
  FileText,
  FlaskConical,
  HeartPulse,
  Home,
  Pill,
  ShieldAlert,
  User,
  X,
} from "lucide-react";
import { KidIdProvider, useKidId } from "@/context/KidIdContext";
import { UI_COPY } from "@/lib/i18n";
import { TabId } from "@/lib/types";
import { LogoMark } from "@/components/ui/Logo";
import { DemoLinkHandler, PresenterLogo } from "./DemoControls";
import { WelcomeScreen } from "./WelcomeScreen";
import { HomeScreen } from "./HomeScreen";
import { HealthScreen } from "./HealthScreen";
import { SosScreen } from "./SosScreen";
import { MedsScreen } from "./MedsScreen";
import { DocsScreen } from "./DocsScreen";
import { ProfileScreen } from "./ProfileScreen";
import { GuideProvider, useGuide } from "@/components/guide/GuideProvider";
import { GUIDE_COPY } from "@/components/guide/tours";

const SHELL_COPY = {
  en: { overview: "Overview", back: "Back to overview", beta: "Beta", betaInfo: "Test version details", prototype: "Browser prototype", close: "Close", nav: "Primary" },
  ru: { overview: "Обзор", back: "Назад к обзору", beta: "Бета", betaInfo: "О тестовой версии", prototype: "Прототип в браузере", close: "Закрыть", nav: "Основное меню" },
} as const;

function GuideButton() {
  const { openHub, completedCount } = useGuide();
  const { store } = useKidId();
  const label = GUIDE_COPY[store.lang].guide;
  return (
    <button
      type="button"
      onClick={openHub}
      data-guide="nav.guide"
      aria-label={label}
      title={label}
      className="relative inline-flex items-center gap-1.5 h-8 rounded-full px-2 min-[390px]:pr-3 bg-[var(--teal-50)] text-[var(--teal-700)] text-[12px] font-semibold ring-1 ring-inset ring-[var(--teal-100)] hover:bg-[var(--teal-100)] transition-colors cursor-pointer"
    >
      <CircleHelp className="h-4 w-4 shrink-0" />
      <span className="hidden min-[390px]:inline">{label}</span>
      {completedCount === 0 && (
        <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[var(--coral-500)] ring-2 ring-[var(--bg-paper)]" />
      )}
    </button>
  );
}

/**
 * Shown while saved data is read and decrypted: the real header and tab bar
 * around placeholder blocks shaped like the Home screen, so nothing jumps.
 */
function AppSkeleton() {
  return (
    <div
      className="min-h-dvh bg-[var(--bg-canvas)] md:bg-dots flex justify-center"
      aria-busy="true"
      aria-label="Loading"
    >
      <div className="w-full max-w-[var(--app-max)] min-h-dvh bg-[var(--bg-paper)] relative flex flex-col sm:shadow-[0_0_0_1px_var(--border-hairline),0_30px_80px_-20px_rgba(6,34,33,0.18)]">
        <header className="sticky top-0 z-30 w-full bg-[var(--bg-paper)]/85 border-b border-[var(--border-hairline)]/80 pt-[env(safe-area-inset-top)]">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center h-14 px-3 md:px-5">
            <span className="skeleton justify-self-start h-5 w-20 rounded-full" />
            <span className="inline-flex items-center gap-2.5">
              <LogoMark size={28} />
              <span className="skeleton h-4 w-14 rounded-full" />
            </span>
            <span className="justify-self-end flex gap-1.5">
              <span className="skeleton h-8 w-8 rounded-full" />
              <span className="skeleton h-8 w-[72px] rounded-full" />
            </span>
          </div>
        </header>
        <main className="w-full flex-1 px-4 md:px-6 pt-4 space-y-4">
          <div className="skeleton-deep rounded-[var(--radius-xl)] p-5 space-y-5">
            <div className="flex items-center gap-4">
              <span className="h-14 w-14 rounded-2xl bg-white/10" />
              <span className="space-y-2.5">
                <span className="block h-6 w-28 rounded-full bg-white/15" />
                <span className="block h-4 w-40 rounded-full bg-white/10" />
              </span>
            </div>
            <span className="block h-[68px] rounded-2xl bg-white/[0.07]" />
          </div>
          <div className="skeleton h-[76px] rounded-[var(--radius-xl)]" />
          <div className="skeleton h-[104px] rounded-[var(--radius-xl)]" />
          <div className="skeleton h-[148px] rounded-[var(--radius-xl)]" />
        </main>
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[var(--app-max)] z-40 bg-white/90 shadow-[var(--shadow-nav)] pb-[env(safe-area-inset-bottom)]">
          <div className="grid grid-cols-6 h-[var(--nav-h)] px-0.5 md:px-4">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="flex flex-col items-center justify-center gap-1.5">
                <span className="skeleton h-6 w-6 rounded-lg" />
                <span className="skeleton h-2 w-9 rounded-full" />
              </span>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}

function PrototypeInner() {
  const { store, hydrated } = useKidId();
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [showInfoBanner, setShowInfoBanner] = useState(false);
  const infoRef = useRef<HTMLDivElement>(null);
  const t = UI_COPY[store.lang];
  const sc = SHELL_COPY[store.lang];

  useEffect(() => {
    if (!showInfoBanner) return;
    const onDown = (e: MouseEvent) => {
      if (infoRef.current && !infoRef.current.contains(e.target as Node)) {
        setShowInfoBanner(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [showInfoBanner]);

  const navigate = useCallback((tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  if (!hydrated) return <AppSkeleton />;

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = [
    { id: "home", label: t.tabs.home, icon: Home },
    { id: "health", label: t.tabs.health, icon: HeartPulse },
    { id: "sos", label: t.tabs.sos, icon: ShieldAlert },
    { id: "meds", label: t.tabs.meds, icon: Pill },
    { id: "docs", label: t.tabs.docs, icon: FileText },
    { id: "profile", label: t.tabs.profile, icon: User },
  ];

  return (
    <GuideProvider onNavigate={navigate}>
    <DemoLinkHandler onNavigate={navigate} />
    <div className="min-h-dvh bg-[var(--bg-canvas)] md:bg-dots flex justify-center selection:bg-[var(--teal-100)]">
      {/* App frame: full-bleed on phones, centred column on tablets/desktop */}
      <div className="w-full max-w-[var(--app-max)] min-h-dvh bg-[var(--bg-paper)] relative flex flex-col sm:shadow-[0_0_0_1px_var(--border-hairline),0_30px_80px_-20px_rgba(6,34,33,0.18)]">
        {/* Header */}
        <header className="sticky top-0 z-30 w-full bg-[var(--bg-paper)]/85 backdrop-blur-xl backdrop-saturate-150 border-b border-[var(--border-hairline)]/80 pt-[env(safe-area-inset-top)]">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center h-14 px-3 md:px-5">
            <Link
              href="/"
              className="justify-self-start inline-flex items-center gap-0.5 h-10 pl-1.5 pr-3 rounded-full text-[13px] font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
              aria-label={sc.back}
            >
              <ChevronLeft className="h-5 w-5" />
              <span className="hidden min-[380px]:inline">{sc.overview}</span>
            </Link>

            <PresenterLogo onNavigate={navigate} />

            {/* Prototype info popover */}
            <div className="justify-self-end flex items-center gap-1.5">
            <div ref={infoRef} className="relative">
              <button
                type="button"
                onClick={() => setShowInfoBanner(!showInfoBanner)}
                data-guide="nav.beta"
                className="inline-flex items-center gap-1.5 h-8 rounded-full px-2 min-[420px]:pr-2.5 bg-[var(--status-warning-bg)] text-[var(--status-warning)] text-[11px] font-bold uppercase tracking-wider ring-1 ring-inset ring-[var(--status-warning)]/15 hover:ring-[var(--status-warning)]/30 transition cursor-pointer"
                aria-label={sc.betaInfo}
                aria-expanded={showInfoBanner}
              >
                <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden min-[420px]:inline">{sc.beta}</span>
              </button>

              {showInfoBanner && (
                <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(18rem,calc(100vw-2rem))] rounded-2xl bg-white p-4 shadow-[var(--shadow-elevated)] ring-1 ring-[var(--border-hairline)] animate-pop-in">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                      <span className="icon-tile icon-tile-warning icon-tile-sm">
                        <FlaskConical className="h-4 w-4" />
                      </span>
                      {sc.prototype}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowInfoBanner(false)}
                      className="h-7 w-7 -mr-1 -mt-0.5 inline-flex items-center justify-center rounded-full text-[var(--ink-subtle)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                      aria-label={sc.close}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-[13px] text-[var(--ink-muted)] leading-relaxed">
                    {t.banner}
                  </p>
                </div>
              )}
            </div>
            <GuideButton />
            </div>
          </div>
        </header>

        {/* Screen content */}
        <main className="w-full flex-1 px-4 md:px-6 pt-4 pb-[calc(var(--nav-h)+env(safe-area-inset-bottom)+2rem)]">
          {!store.profile ? (
            <WelcomeScreen onDone={() => navigate("home")} />
          ) : (
            <div key={activeTab}>
              {activeTab === "home" && <HomeScreen onNavigate={navigate} />}
              {activeTab === "health" && <HealthScreen />}
              {activeTab === "sos" && <SosScreen />}
              {activeTab === "meds" && <MedsScreen />}
              {activeTab === "docs" && <DocsScreen />}
              {activeTab === "profile" && (
                <ProfileScreen onDemoLoaded={() => navigate("home")} />
              )}
            </div>
          )}
        </main>

        {/* Bottom tab bar */}
        {store.profile && (
          <nav
            aria-label={sc.nav}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[var(--app-max)] z-40 bg-white/90 backdrop-blur-xl backdrop-saturate-150 shadow-[var(--shadow-nav)] pb-[env(safe-area-inset-bottom)]"
          >
            <div data-guide="nav.tabs" className="grid grid-cols-6 h-[var(--nav-h)] px-0.5 md:px-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const isSos = item.id === "sos";

                return (
                  <button
                    key={item.id}
                    type="button"
                    data-guide={`nav.tab.${item.id}`}
                    onClick={() => navigate(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className="group flex flex-col items-center justify-center gap-1 cursor-pointer min-w-0"
                  >
                    <span
                      className={`relative flex h-8 w-12 items-center justify-center rounded-full transition-all duration-300 ease-[var(--ease-out)] ${
                        isActive
                          ? isSos
                            ? "bg-[var(--coral-500)] text-white shadow-[var(--shadow-coral)]"
                            : "bg-[var(--teal-50)] text-[var(--teal-700)] ring-1 ring-inset ring-[var(--teal-100)]"
                          : isSos
                          ? "text-[var(--coral-500)] group-hover:bg-[var(--coral-50)]"
                          : "text-[var(--ink-subtle)] group-hover:text-[var(--ink-primary)] group-hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <Icon className="h-[21px] w-[21px]" strokeWidth={isActive ? 2.2 : 1.9} />
                    </span>
                    <span
                      className={`max-w-full truncate text-[10.5px] min-[400px]:text-[11px] leading-none tracking-[-0.02em] transition-colors ${
                        isActive
                          ? isSos
                            ? "font-bold text-[var(--coral-600)]"
                            : "font-bold text-[var(--ink-primary)]"
                          : "font-medium text-[var(--ink-subtle)]"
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
    </GuideProvider>
  );
}

export function PrototypeShell() {
  return (
    <KidIdProvider>
      <PrototypeInner />
    </KidIdProvider>
  );
}
