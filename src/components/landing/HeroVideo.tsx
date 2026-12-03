"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";

/**
 * Hero product video: a silent, looping feature reel (autoplays muted, pauses
 * off-screen, respects reduced motion) plus a button that opens the full tour
 * with music. Videos are rendered by /video (see video/README.md).
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [tourOpen, setTourOpen] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // Set as a property: React does not reliably render the `muted` attribute,
    // and browsers only autoplay muted video.
    v.muted = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !reduce.matches && !tourOpen) void v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: 0.15 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [tourOpen]);

  return (
    <div className="relative mx-auto max-w-5xl">
      <div
        aria-hidden
        className="absolute -inset-x-10 -inset-y-8 -z-10 rounded-[48px] opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 40%, rgba(22,133,126,0.22) 0%, rgba(22,133,126,0) 70%)",
        }}
      />
      <div className="relative aspect-video overflow-hidden rounded-[18px] sm:rounded-[28px] bg-[var(--bg-paper)] ring-1 ring-[var(--border-hairline)] shadow-[0_40px_90px_-30px_rgba(6,34,33,0.4),0_12px_30px_-18px_rgba(6,34,33,0.25)]">
        <video
          ref={ref}
          className="h-full w-full object-cover"
          muted
          loop
          playsInline
          preload="metadata"
          poster="/video/kidid-hero-poster.jpg"
          aria-label="KID.ID feature tour: vaccinations, emergency card, offline QR code, medicines, documents and privacy"
        >
          <source src="/video/kidid-hero.webm" type="video/webm" />
          <source src="/video/kidid-hero.mp4" type="video/mp4" />
        </video>

      </div>

      <div className="mt-4 flex justify-center sm:mt-0 sm:block">
        <button
          type="button"
          onClick={() => setTourOpen(true)}
          className="group sm:absolute sm:bottom-5 sm:right-5 inline-flex items-center gap-2.5 rounded-full bg-white/92 backdrop-blur-md pl-1.5 pr-3 sm:pr-4 py-1.5 text-[14px] font-semibold text-[var(--ink-primary)] shadow-[var(--shadow-raised)] ring-1 ring-[var(--border-hairline)] transition hover:bg-white hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--teal-600)] text-white transition group-hover:bg-[var(--teal-700)]">
            <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" />
          </span>
          <span>Watch the tour</span>
          <span className="font-medium text-[var(--ink-muted)]">1:18 · sound on</span>
        </button>
      </div>

      {tourOpen && <TourDialog onClose={() => setTourOpen(false)} />}
    </div>
  );
}

function TourDialog({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [close]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="KID.ID product tour"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(6,20,19,0.82)] backdrop-blur-sm p-3 sm:p-8 animate-fade-in"
      onClick={close}
    >
      <div className="relative w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close video"
          className="absolute -top-12 right-0 sm:-right-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/12 text-white ring-1 ring-white/20 hover:bg-white/20 transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
        <video
          className="aspect-video w-full rounded-[14px] sm:rounded-[22px] bg-black shadow-2xl"
          poster="/video/kidid-tour-poster.jpg"
          controls
          autoPlay
          playsInline
        >
          <source src="/video/kidid-tour.webm" type="video/webm" />
          <source src="/video/kidid-tour.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
