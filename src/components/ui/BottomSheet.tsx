"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useAppLang } from "@/context/KidIdContext";

const emptySubscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: BottomSheetProps) {
  const isClient = useIsClient();
  const lang = useAppLang();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open || !isClient) return null;

  return createPortal(
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[rgba(6,34,33,0.45)] backdrop-blur-[2px] animate-fade-in sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full sm:max-w-[520px] max-h-[92dvh] sm:max-h-[86dvh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[var(--bg-surface)] shadow-[var(--shadow-elevated)] animate-sheet-enter overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grabber (touch) */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-[5px] w-10 rounded-full bg-[var(--border-strong)]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-3 sm:pt-5 pb-4 border-b border-[var(--border-hairline)]">
          <div className="min-w-0">
            <h2 className="font-editorial text-[22px] font-semibold text-[var(--ink-primary)] leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-[13px] leading-snug text-[var(--ink-muted)]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--border-hairline)] transition-colors cursor-pointer"
            aria-label={lang === "ru" ? "Закрыть" : "Close"}
          >
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 pt-5 pb-[calc(env(safe-area-inset-bottom)+1.75rem)]">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
