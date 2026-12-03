"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { FlagIcon, getCountryShortName } from "@/lib/countries";
import { useAppLang } from "@/context/KidIdContext";

export function CountryBadge({
  code,
  selected = false,
  onClick,
  showFullName = false,
  className = "",
}: {
  code: string;
  selected?: boolean;
  onClick?: () => void;
  showFullName?: boolean;
  className?: string;
}) {
  const lang = useAppLang();
  const short = getCountryShortName(code, lang);
  const displayText = showFullName ? short : code.toUpperCase();

  const content = (
    <>
      <FlagIcon code={code} className="w-4 h-3 rounded-[2px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)] shrink-0" />
      <span className="font-medium">{displayText}</span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        data-active={selected}
        className={`chip ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium bg-[var(--bg-surface)] text-[var(--ink-body)] ring-1 ring-inset ring-[var(--border-hairline)] ${className}`}
    >
      {content}
    </span>
  );
}

export function RouteFlagsBadge({
  fromCode,
  toCode,
  className = "",
  tone = "light",
}: {
  fromCode: string;
  toCode: string;
  className?: string;
  tone?: "light" | "glass";
}) {
  const lang = useAppLang();
  const fromName = getCountryShortName(fromCode, lang);
  const toName = getCountryShortName(toCode, lang);
  const glass = tone === "glass";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-2.5 py-1 text-xs font-medium whitespace-nowrap ${
        glass
          ? "bg-white/10 text-white ring-1 ring-inset ring-white/15"
          : "bg-[var(--bg-surface)] text-[var(--ink-body)] ring-1 ring-inset ring-[var(--border-hairline)]"
      } ${className}`}
    >
      <span className="inline-flex items-center gap-1.5">
        <FlagIcon code={fromCode} className="w-[18px] h-[13px] rounded-[3px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)]" />
        <span>{fromName}</span>
      </span>
      <ArrowRight
        className={`h-3 w-3 shrink-0 ${glass ? "text-white/60" : "text-[var(--teal-500)]"}`}
        strokeWidth={2.5}
      />
      <span className="inline-flex items-center gap-1.5">
        <FlagIcon code={toCode} className="w-[18px] h-[13px] rounded-[3px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)]" />
        <span>{toName}</span>
      </span>
    </span>
  );
}

// Backwards compatibility alias for CountryCodePill
export const CountryCodePill = CountryBadge;
