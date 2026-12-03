"use client";

import React, { useEffect, useRef, useState } from "react";
import { useKidId } from "@/context/KidIdContext";
import { useGuide } from "@/components/guide/GuideProvider";
import { useToast } from "@/components/ui/ToastAndConfirm";
import { Logo } from "@/components/ui/Logo";
import type { AppLang, TabId } from "@/lib/types";

const LONG_PRESS_MS = 650;

const COPY: Record<AppLang, { title: string; body: string; confirm: string; cancel: string; done: string }> = {
  en: {
    title: "Reset the demo?",
    body: "Loads fresh demo data, clears tour progress and skips the welcome card. Anything entered on this device is replaced.",
    confirm: "Reset demo",
    cancel: "Cancel",
    done: "Demo reset: fresh data loaded",
  },
  ru: {
    title: "Сбросить демо?",
    body: "Загрузятся свежие демо-данные, прогресс туров обнулится, приветственная карточка не появится. Всё, что введено на этом устройстве, будет заменено.",
    confirm: "Сбросить",
    cancel: "Отмена",
    done: "Демо сброшено: данные загружены",
  },
};

/** Shared by the long-press logo and the `?demo` link. */
function useDemoReset(onNavigate: (tab: TabId) => void) {
  const { loadDemoData, setLang } = useKidId();
  const { presenterReset } = useGuide();
  return (lang?: AppLang) => {
    if (lang) setLang(lang);
    loadDemoData(false);
    presenterReset();
    onNavigate("home");
  };
}

/**
 * The header logo. A long press (≈0.65 s) is a hidden presenter control that
 * resets the demo between meetings without clearing browser data.
 */
export function PresenterLogo({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const { store } = useKidId();
  const { showConfirm, showToast } = useToast();
  const reset = useDemoReset(onNavigate);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pressing, setPressing] = useState(false);
  const c = COPY[store.lang];

  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setPressing(false);
  };

  const start = () => {
    cancel();
    setPressing(true);
    timer.current = setTimeout(async () => {
      timer.current = null;
      setPressing(false);
      navigator.vibrate?.(12);
      const ok = await showConfirm({
        title: c.title,
        description: c.body,
        confirmLabel: c.confirm,
        cancelLabel: c.cancel,
      });
      if (ok) {
        reset();
        showToast(c.done, "success");
      }
    }, LONG_PRESS_MS);
  };

  useEffect(() => cancel, []);

  return (
    <span
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
      className={`select-none [-webkit-touch-callout:none] [-webkit-tap-highlight-color:transparent] transition-transform duration-500 ease-[var(--ease-out)] ${
        pressing ? "scale-[0.94]" : ""
      }`}
    >
      <Logo size={28} wordmarkClassName="text-[16px]" />
    </span>
  );
}

/**
 * `/app?demo` (or `?demo=ru`) opens straight into the demo: fresh demo data,
 * no onboarding and no welcome card. Handy as a link to send ahead of a meeting.
 */
export function DemoLinkHandler({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const reset = useDemoReset(onNavigate);
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;
    const params = new URLSearchParams(window.location.search);
    if (!params.has("demo")) return;
    const v = params.get("demo");
    reset(v === "ru" || v === "en" ? v : undefined);
    params.delete("demo");
    const qs = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash);
  });

  return null;
}
