"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const GAP = 6;
const EDGE = 8;

interface FloatingPanelProps {
  anchorRef: React.RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  /** Fixed panel width in px. Defaults to the anchor's width. */
  width?: number;
  /** Minimum width in px (used when width follows the anchor). */
  minWidth?: number;
  /** Preferred max height in px; shrinks to the space actually available. */
  maxHeight?: number;
  align?: "start" | "end";
  className?: string;
  children: React.ReactNode;
}

/**
 * A popover rendered in a portal and positioned against the viewport, so it is
 * never clipped by scrolling sheets or overflow-hidden cards. It flips above
 * the anchor when there is more room there, and is clamped inside the screen.
 */
export function FloatingPanel({
  anchorRef,
  open,
  onClose,
  width,
  minWidth = 0,
  maxHeight = 360,
  align = "start",
  className = "",
  children,
}: FloatingPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({ visibility: "hidden" });

  const place = useCallback(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!anchor || !panel) return;

    const rect = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;

    const w = Math.min(Math.max(width ?? rect.width, minWidth), vw - EDGE * 2);
    let left = align === "end" ? rect.right - w : rect.left;
    left = Math.min(Math.max(left, EDGE), vw - w - EDGE);

    const spaceBelow = vh - rect.bottom - GAP - EDGE;
    const spaceAbove = rect.top - GAP - EDGE;
    const natural = Math.min(panel.scrollHeight, maxHeight);
    const below = spaceBelow >= natural || spaceBelow >= spaceAbove;
    const available = Math.max(120, below ? spaceBelow : spaceAbove);
    const h = Math.min(natural, available);

    setStyle({
      position: "fixed",
      left,
      width: w,
      top: below ? rect.bottom + GAP : rect.top - GAP - h,
      maxHeight: available < maxHeight ? available : maxHeight,
      visibility: "visible",
    });
  }, [anchorRef, width, minWidth, maxHeight, align]);

  useLayoutEffect(() => {
    if (!open) return;
    place();
  }, [open, place, children]);

  useEffect(() => {
    if (!open) return;
    const onMove = () => place();
    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || anchorRef.current?.contains(t)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    window.visualViewport?.addEventListener("resize", onMove);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    document.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
      window.visualViewport?.removeEventListener("resize", onMove);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, place, onClose, anchorRef]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={panelRef}
      style={style}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className={`no-print z-[130] overflow-y-auto overscroll-contain rounded-2xl bg-white ring-1 ring-[var(--border-hairline)] shadow-[var(--shadow-elevated)] animate-pop-in ${className}`}
    >
      {children}
    </div>,
    document.body
  );
}
