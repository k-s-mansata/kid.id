"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { TourProvider, useTour, type PopoverContentProps, type StepType } from "@reactour/tour";
import { ArrowLeft, ArrowRight, Check, ChevronRight, RotateCcw, Signpost, X } from "lucide-react";
import { useKidId } from "@/context/KidIdContext";
import { useToast } from "@/components/ui/ToastAndConfirm";
import { BottomSheet } from "@/components/ui/BottomSheet";
import type { TabId } from "@/lib/types";
import { GUIDE_COPY, GUIDE_TOURS, type GuideStep, type GuideTour, type Placement } from "./tours";

/* -------------------------------------------------------------------------- */
/* Persistence (kept apart from the encrypted child data store)               */
/* -------------------------------------------------------------------------- */

const STORAGE_KEY = "kidid.guide.v1";

interface GuideProgress {
  introSeen: boolean;
  completed: string[];
}

function readProgress(): GuideProgress {
  if (typeof window === "undefined") return { introSeen: false, completed: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { introSeen: false, completed: [] };
    const parsed = JSON.parse(raw) as Partial<GuideProgress>;
    return {
      introSeen: Boolean(parsed.introSeen),
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
    };
  } catch {
    return { introSeen: false, completed: [] };
  }
}

const sel = (target: string) => `[data-guide="${target}"]`;
const exists = (target: string) =>
  typeof document !== "undefined" && document.querySelector(sel(target)) !== null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const EDGE = 12;
const GAP = 12;
const CARD_MAX = 352;

/**
 * Places the tour card ourselves so it always stays fully on screen on phones:
 * horizontally centred on the target and clamped to the edges, on the preferred
 * side when it fits, otherwise the side with room, otherwise pinned to the bottom.
 */
function placer(prefer?: Placement) {
  return (
    t: { top: number; bottom: number; left: number; width: number; windowWidth: number; windowHeight: number },
    prev: { height: number }
  ): [number, number] => {
    const ww = t.windowWidth;
    const wh = t.windowHeight;
    const w = Math.min(CARD_MAX, ww - EDGE * 2);
    const h = prev.height > 0 ? prev.height : 230;
    const x = Math.min(Math.max(t.left + t.width / 2 - w / 2, EDGE), ww - w - EDGE);

    const below = t.bottom + GAP;
    const above = t.top - GAP - h;
    const fitsBelow = below + h <= wh - EDGE;
    const fitsAbove = above >= EDGE;

    let y: number;
    if (prefer === "top" && fitsAbove) y = above;
    else if (prefer === "bottom" && fitsBelow) y = below;
    else if (fitsBelow) y = below;
    else if (fitsAbove) y = above;
    else y = wh - h - EDGE; // target taller than the screen: dock at the bottom
    return [x, Math.max(EDGE, y)];
  };
}

/* -------------------------------------------------------------------------- */
/* Context                                                                     */
/* -------------------------------------------------------------------------- */

type ActiveGuide =
  | { kind: "intro" }
  | { kind: "tour"; tour: GuideTour; steps: GuideStep[] }
  | null;

interface TourApi {
  setIsOpen: (open: boolean) => void;
  setSteps?: (steps: StepType[]) => void;
  setCurrentStep: (n: number) => void;
}

interface GuideContextValue {
  openHub: () => void;
  startTour: (id: string) => void;
  completedCount: number;
  totalCount: number;
  /** Presenter reset: clears tour progress and skips the first-visit card. */
  presenterReset: () => void;
}

interface GuideInternal {
  active: ActiveGuide;
  lang: "en" | "ru";
  nextTour: GuideTour | null;
  goTo: (n: number) => void;
  finish: (chainTo?: GuideTour | null) => void;
  requestClose: () => void;
  introOpen: () => void;
  introLater: () => void;
}

const GuideContext = createContext<GuideContextValue | null>(null);
const GuideInternalContext = createContext<GuideInternal | null>(null);

export function useGuide() {
  const ctx = useContext(GuideContext);
  if (!ctx) throw new Error("useGuide must be used within GuideProvider");
  return ctx;
}

/* -------------------------------------------------------------------------- */
/* Tour card (rendered by reactour as its popover content)                     */
/* -------------------------------------------------------------------------- */

function GuideCard({ currentStep }: PopoverContentProps) {
  const g = useContext(GuideInternalContext);
  if (!g || !g.active) return null;
  const c = GUIDE_COPY[g.lang];

  if (g.active.kind === "intro") {
    return (
      <div className="rounded-[22px] bg-white p-5 shadow-[var(--shadow-elevated)] ring-1 ring-[var(--border-hairline)] animate-pop-in">
        <span className="icon-tile h-11 w-11 rounded-[14px]">
          <Signpost className="h-5 w-5" />
        </span>
        <h2 className="mt-3.5 font-editorial text-[20px] leading-tight font-semibold text-[var(--ink-primary)]">
          {c.introTitle}
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-muted)]">{c.introBody}</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button type="button" onClick={g.introLater} className="btn-secondary h-11 rounded-2xl text-sm cursor-pointer">
            {c.introLater}
          </button>
          <button type="button" onClick={g.introOpen} className="btn-primary h-11 rounded-2xl text-sm cursor-pointer">
            {c.introOpen}
          </button>
        </div>
      </div>
    );
  }

  const { tour, steps } = g.active;
  const step = steps[currentStep];
  if (!step) return null;
  const isFirst = currentStep === 0;
  const isLast = currentStep === steps.length - 1;
  const Icon = tour.icon;

  return (
    <div
      role="dialog"
      aria-live="polite"
      className="rounded-[22px] bg-white shadow-[var(--shadow-elevated)] ring-1 ring-[var(--border-hairline)] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pl-4 pr-2 pt-3">
        <span className="inline-flex min-w-0 items-center gap-2">
          <span className={`icon-tile h-7 w-7 rounded-lg ${tour.id === "sos" ? "icon-tile-coral" : ""}`}>
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span className="truncate text-[12px] font-semibold text-[var(--ink-muted)]">
            {tour.title[g.lang]}
          </span>
          <span className="shrink-0 text-[12px] text-[var(--ink-subtle)] tabular">
            · {c.stepOf(currentStep + 1, steps.length)}
          </span>
        </span>
        <button
          type="button"
          onClick={g.requestClose}
          aria-label="Close tour"
          className="h-8 w-8 shrink-0 inline-flex items-center justify-center rounded-full text-[var(--ink-subtle)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Body (keyed so each step animates in) */}
      <div key={currentStep} className="px-4 pt-2 pb-4 animate-fade-in">
        <h2 className="font-editorial text-[19px] leading-snug font-semibold text-[var(--ink-primary)]">
          {step.title[g.lang]}
        </h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-muted)]">{step.body[g.lang]}</p>
      </div>

      {/* Progress */}
      <div className="flex gap-1 px-4" aria-hidden>
        {steps.map((_, i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              i < currentStep
                ? "bg-[var(--teal-300)]"
                : i === currentStep
                ? "bg-[var(--teal-600)]"
                : "bg-[var(--bg-subtle)]"
            }`}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 p-3 pt-3.5">
        <button
          type="button"
          onClick={() => g.goTo(currentStep - 1)}
          disabled={isFirst}
          className={`btn-ghost h-10 rounded-xl px-3 text-[13px] inline-flex items-center gap-1.5 cursor-pointer ${
            isFirst ? "invisible" : ""
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
          {c.back}
        </button>
        {isLast ? (
          <button
            type="button"
            onClick={() => g.finish(null)}
            className="btn-primary h-10 rounded-xl px-4 text-[13px] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="h-4 w-4" />
            {c.done}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => g.goTo(currentStep + 1)}
            className="btn-primary h-10 rounded-xl px-4 text-[13px] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {c.next}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {isLast && g.nextTour && (
        <button
          type="button"
          onClick={() => g.finish(g.nextTour)}
          className="w-full flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-muted)] px-4 py-3 text-left text-[13px] font-semibold text-[var(--teal-700)] hover:bg-[var(--teal-25)] cursor-pointer"
        >
          <span>{c.nextTour(g.nextTour.title[g.lang])}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Bridge: exposes reactour's controls to the provider above it                */
/* -------------------------------------------------------------------------- */

/** Mirrors reactour's current step for the keyboard handler. */
function StepTracker({ stepRef }: { stepRef: React.RefObject<number> }) {
  const { currentStep } = useTour();
  useEffect(() => {
    stepRef.current = currentStep;
  }, [stepRef, currentStep]);
  return null;
}

function TourBridge({ apiRef }: { apiRef: React.RefObject<TourApi | null> }) {
  const { setIsOpen, setSteps, setCurrentStep } = useTour();
  useEffect(() => {
    apiRef.current = {
      setIsOpen,
      setSteps: setSteps as TourApi["setSteps"],
      setCurrentStep: setCurrentStep as TourApi["setCurrentStep"],
    };
  }, [apiRef, setIsOpen, setSteps, setCurrentStep]);
  return null;
}

/* -------------------------------------------------------------------------- */
/* Hub                                                                         */
/* -------------------------------------------------------------------------- */

function GuideHub({
  open,
  onClose,
  tours,
  completed,
  lang,
  hasProfile,
  onStart,
  onReset,
}: {
  open: boolean;
  onClose: () => void;
  tours: GuideTour[];
  completed: string[];
  lang: "en" | "ru";
  hasProfile: boolean;
  onStart: (id: string) => void;
  onReset: () => void;
}) {
  const c = GUIDE_COPY[lang];
  const done = tours.filter((t) => completed.includes(t.id)).length;
  const pct = tours.length ? Math.round((done / tours.length) * 100) : 0;

  return (
    <BottomSheet open={open} onClose={onClose} title={c.hubTitle} subtitle={c.hubSubtitle}>
      <div className="space-y-4">
        {/* Progress */}
        <div className="rounded-2xl bg-[var(--bg-muted)] ring-1 ring-inset ring-[var(--border-hairline)] p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-semibold text-[var(--ink-primary)]">
              {c.progress(done, tours.length)}
            </span>
            <span className="text-[13px] font-semibold text-[var(--teal-700)] tabular">{pct}%</span>
          </div>
          <div className="mt-2.5 h-1.5 rounded-full bg-[var(--border-hairline)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--teal-500)] transition-[width] duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {!hasProfile && (
          <p className="rounded-2xl bg-[var(--teal-25)] ring-1 ring-inset ring-[var(--teal-100)] px-4 py-3 text-[13px] leading-relaxed text-[var(--teal-800)]">
            {c.sampleNote}
          </p>
        )}

        {/* Tours */}
        <div className="list-group">
          {tours.map((tour) => {
            const Icon = tour.icon;
            const isDone = completed.includes(tour.id);
            return (
              <button
                key={tour.id}
                type="button"
                onClick={() => onStart(tour.id)}
                className="list-row cursor-pointer group"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className={`icon-tile ${tour.id === "sos" ? "icon-tile-coral" : ""}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-[var(--ink-primary)]">
                      {tour.title[lang]}
                    </span>
                    <span className="block text-[13px] leading-snug text-[var(--ink-muted)]">
                      {tour.summary[lang]}
                    </span>
                    <span className="mt-1 block text-[12px] text-[var(--ink-subtle)]">
                      {c.steps(tour.steps.length)}
                    </span>
                  </span>
                </span>
                {isDone ? (
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="badge badge-success">
                      <Check className="h-3 w-3" strokeWidth={3} />
                      {c.completed}
                    </span>
                    <span className="text-[12px] font-semibold text-[var(--teal-700)] opacity-0 group-hover:opacity-100 transition-opacity">
                      {c.replay}
                    </span>
                  </span>
                ) : (
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[var(--teal-50)] px-3 py-1.5 text-[12px] font-semibold text-[var(--teal-700)] group-hover:bg-[var(--teal-100)] transition-colors">
                    {c.start}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {done > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="mx-auto flex items-center gap-1.5 h-9 px-3 rounded-full text-[13px] font-medium text-[var(--ink-subtle)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {c.resetProgress}
          </button>
        )}
      </div>
    </BottomSheet>
  );
}

/* -------------------------------------------------------------------------- */
/* Provider                                                                    */
/* -------------------------------------------------------------------------- */

export function GuideProvider({
  children,
  onNavigate,
}: {
  children: React.ReactNode;
  onNavigate: (tab: TabId) => void;
}) {
  const { store, loadDemoData } = useKidId();
  const { showToast, showConfirm } = useToast();
  const lang = store.lang;
  const c = GUIDE_COPY[lang];
  const hasProfile = Boolean(store.profile);

  const apiRef = useRef<TourApi | null>(null);
  const [progress, setProgress] = useState<GuideProgress>(readProgress);
  const [active, setActive] = useState<ActiveGuide>(null);
  const [hubOpen, setHubOpen] = useState(false);
  const runId = useRef(0);
  const currentStepRef = useRef(0);

  const saveProgress = useCallback((update: (p: GuideProgress) => GuideProgress) => {
    setProgress((prev) => {
      const next = update(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable: progress lives for this session only */
      }
      return next;
    });
  }, []);

  /** Tours that make sense right now: onboarding before a profile exists, features after. */
  const tours = useMemo(
    () => GUIDE_TOURS.filter((t) => (t.tab === null ? !hasProfile : true)),
    [hasProfile]
  );

  const closeTour = useCallback(() => {
    runId.current++;
    apiRef.current?.setIsOpen(false);
    setActive(null);
  }, []);

  const openSteps = useCallback((steps: StepType[]) => {
    const api = apiRef.current;
    if (!api) return;
    api.setSteps?.(steps);
    api.setCurrentStep(0);
    api.setIsOpen(true);
  }, []);

  const startTour = useCallback(
    async (id: string) => {
      const tour = GUIDE_TOURS.find((t) => t.id === id);
      if (!tour) return;
      const run = ++runId.current;
      apiRef.current?.setIsOpen(false);
      setActive(null);
      setHubOpen(false);

      let delay = 450;
      if (tour.tab && !store.profile) {
        loadDemoData(false);
        showToast(c.sampleToast, "info");
        delay = 750;
      }
      if (tour.tab) onNavigate(tour.tab);
      else window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

      // Let the screen render and its entrance animation settle before measuring targets.
      await wait(delay);
      if (run !== runId.current) return;

      const steps = tour.steps.filter((s) => exists(s.target));
      if (steps.length === 0) return;

      setActive({ kind: "tour", tour, steps });
      openSteps(
        steps.map((s) => ({
          selector: sel(s.target),
          content: "",
          position: placer(s.position),
        }))
      );
    },
    [store.profile, loadDemoData, showToast, c.sampleToast, onNavigate, openSteps]
  );

  const nextTour = useMemo(() => {
    if (!active || active.kind !== "tour" || active.tour.tab === null) return null;
    const order = GUIDE_TOURS.filter((t) => t.tab !== null);
    const idx = order.findIndex((t) => t.id === active.tour.id);
    const after = [...order.slice(idx + 1), ...order.slice(0, idx)];
    return after.find((t) => !progress.completed.includes(t.id)) ?? null;
  }, [active, progress.completed]);

  const finish = useCallback(
    (chainTo?: GuideTour | null) => {
      if (!active || active.kind !== "tour") return;
      const finished = active.tour;
      saveProgress((p) => ({
        ...p,
        completed: p.completed.includes(finished.id) ? p.completed : [...p.completed, finished.id],
      }));
      closeTour();
      if (chainTo) {
        startTour(chainTo.id);
      } else {
        showToast(c.completeToast(finished.title[lang]), "success");
      }
    },
    [active, saveProgress, closeTour, startTour, showToast, c, lang]
  );

  const markIntroSeen = useCallback(
    () => saveProgress((p) => ({ ...p, introSeen: true })),
    [saveProgress]
  );

  const introOpen = useCallback(() => {
    markIntroSeen();
    closeTour();
    setHubOpen(true);
  }, [markIntroSeen, closeTour]);

  const introLater = useCallback(() => {
    markIntroSeen();
    closeTour();
    showToast(c.laterToast, "info");
  }, [markIntroSeen, closeTour, showToast, c.laterToast]);

  const requestClose = useCallback(async () => {
    if (!active) return;
    if (active.kind === "intro") {
      introLater();
      return;
    }
    const ok = await showConfirm({
      title: c.exitTitle,
      description: c.exitBody,
      confirmLabel: c.exitConfirm,
      cancelLabel: c.exitCancel,
    });
    if (ok) closeTour();
  }, [active, introLater, showConfirm, c, closeTour]);

  const goTo = useCallback(
    (n: number) => {
      if (!active || active.kind !== "tour") return;
      if (n < 0 || n >= active.steps.length) return;
      apiRef.current?.setCurrentStep(n);
    },
    [active]
  );

  // First visit: point at the Guide button once, and let the parent decide.
  useEffect(() => {
    if (progress.introSeen) return;
    const t = setTimeout(() => {
      if (readProgress().introSeen) return;
      if (!exists("nav.guide") || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      setActive({ kind: "intro" });
      openSteps([{ selector: sel("nav.guide"), content: "", position: placer("bottom") }]);
    }, 1100);
    return () => clearTimeout(t);
    // Run once on mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const publicValue = useMemo<GuideContextValue>(
    () => ({
      openHub: () => setHubOpen(true),
      startTour,
      completedCount: tours.filter((t) => progress.completed.includes(t.id)).length,
      totalCount: tours.length,
      presenterReset: () => {
        closeTour();
        setHubOpen(false);
        saveProgress(() => ({ introSeen: true, completed: [] }));
      },
    }),
    [startTour, tours, progress.completed, closeTour, saveProgress]
  );

  const internalValue = useMemo<GuideInternal>(
    () => ({ active, lang, nextTour, goTo, finish, requestClose, introOpen, introLater }),
    [active, lang, nextTour, goTo, finish, requestClose, introOpen, introLater]
  );

  return (
    <GuideContext.Provider value={publicValue}>
      <GuideInternalContext.Provider value={internalValue}>
        <TourProvider
          steps={[]}
          ContentComponent={GuideCard}
          disableInteraction
          disableFocusLock
          disableDotsNavigation
          scrollSmooth
          inViewThreshold={{ y: 80 }}
          padding={{ mask: 6, popover: [14, 12] }}
          onClickMask={() => {
            /* intentional: the tour only closes from its own controls */
          }}
          keyboardHandler={(e) => {
            if (!active) return;
            if (e.key === "Escape") {
              e.preventDefault();
              requestClose();
            } else if (active.kind === "tour" && e.key === "ArrowRight") {
              e.preventDefault();
              const api = apiRef.current;
              if (api) api.setCurrentStep(Math.min(active.steps.length - 1, currentStepRef.current + 1));
            } else if (active.kind === "tour" && e.key === "ArrowLeft") {
              e.preventDefault();
              apiRef.current?.setCurrentStep(Math.max(0, currentStepRef.current - 1));
            }
          }}
          styles={{
            maskWrapper: (base) => ({ ...base, color: "#062221", opacity: 0.62, zIndex: 90 }),
            maskArea: (base) => ({ ...base, rx: 16 }),
            popover: (base) => ({
              ...base,
              padding: 0,
              background: "transparent",
              boxShadow: "none",
              borderRadius: 22,
              width: `min(${CARD_MAX}px, calc(100vw - ${EDGE * 2}px))`,
              maxWidth: `min(${CARD_MAX}px, calc(100vw - ${EDGE * 2}px))`,
              zIndex: 95,
              color: "inherit",
            }),
          }}
        >
          <TourBridge apiRef={apiRef} />
          <StepTracker stepRef={currentStepRef} />
          {children}
        </TourProvider>

        <GuideHub
          open={hubOpen}
          onClose={() => setHubOpen(false)}
          tours={tours}
          completed={progress.completed}
          lang={lang}
          hasProfile={hasProfile}
          onStart={startTour}
          onReset={() => saveProgress((p) => ({ ...p, completed: [] }))}
        />
      </GuideInternalContext.Provider>
    </GuideContext.Provider>
  );
}

