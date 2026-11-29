import React from "react";
import { FlagIcon, getCountryShortName } from "@/lib/countries";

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
  const short = getCountryShortName(code);
  const displayText = showFullName ? short : code.toUpperCase();

  const content = (
    <>
      <FlagIcon code={code} className="w-4 h-3 rounded-[2px] shadow-2xs shrink-0" />
      <span className="font-medium">{displayText}</span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 cursor-pointer border ${
          selected
            ? "bg-[var(--accent-primary)] text-white border-[var(--accent-primary)] shadow-xs"
            : "bg-[var(--bg-surface)] text-[var(--ink-body)] border-[var(--border-hairline)] hover:border-[var(--border-input)] hover:bg-[var(--bg-subtle)]"
        } ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium bg-[var(--bg-surface)] text-[var(--ink-body)] border border-[var(--border-hairline)] shadow-2xs ${className}`}
    >
      {content}
    </span>
  );
}

export function RouteFlagsBadge({
  fromCode,
  toCode,
  className = "",
}: {
  fromCode: string;
  toCode: string;
  className?: string;
}) {
  const fromName = getCountryShortName(fromCode);
  const toName = getCountryShortName(toCode);

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-xs px-3 py-1 text-xs font-medium text-[var(--ink-body)] border border-[var(--border-hairline)] shadow-2xs ${className}`}
    >
      <div className="flex items-center gap-1.5">
        <FlagIcon code={fromCode} className="w-4 h-3 rounded-[2px] shadow-2xs" />
        <span>{fromName}</span>
      </div>
      <span className="text-[var(--accent-primary)] font-bold text-xs">➔</span>
      <div className="flex items-center gap-1.5">
        <FlagIcon code={toCode} className="w-4 h-3 rounded-[2px] shadow-2xs" />
        <span>{toName}</span>
      </div>
    </div>
  );
}

// Backwards compatibility alias for CountryCodePill
export const CountryCodePill = CountryBadge;
