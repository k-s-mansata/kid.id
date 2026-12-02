import React from "react";

/** Consistent screen title row used by every tab. */
export function ScreenHeader({
  title,
  subtitle,
  icon,
  action,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 pt-1">
      <div className="min-w-0 flex items-start gap-3">
        {icon}
        <div className="min-w-0">
          <h1 className="screen-title">{title}</h1>
          {subtitle && (
            <p className="mt-1 text-[13px] leading-snug text-[var(--ink-muted)] max-w-[34ch]">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {action && <div className="no-print shrink-0 pt-0.5">{action}</div>}
    </div>
  );
}

/** Calendar-style date tile: short month over day number. */
export function DateChip({
  date,
  lang = "en",
  tone: tone_ = "neutral",
}: {
  date: string;
  lang?: string;
  tone?: "neutral" | "warning" | "danger" | "teal";
}) {
  const d = new Date(`${date}T00:00:00`);
  const valid = !Number.isNaN(d.getTime());
  // Always a 3-letter month ("Sep", "Дек") so it fits the tile precisely.
  const month = valid
    ? d
        .toLocaleDateString(lang === "ru" ? "ru-RU" : "en-GB", { month: "short" })
        .replace(".", "")
        .slice(0, 3)
    : "—";
  const day = valid ? d.getDate() : "";

  const tones: Record<string, { box: string; month: string }> = {
    neutral: {
      box: "bg-white text-[var(--ink-primary)] ring-[var(--border-hairline)]",
      month: "bg-[var(--bg-subtle)] text-[var(--ink-muted)]",
    },
    warning: {
      box: "bg-white text-[var(--status-warning)] ring-[var(--status-warning)]/25",
      month: "bg-[var(--status-warning-bg)] text-[var(--status-warning)]",
    },
    danger: {
      box: "bg-white text-[var(--status-danger)] ring-[var(--status-danger)]/25",
      month: "bg-[var(--status-danger-bg)] text-[var(--status-danger)]",
    },
    teal: {
      box: "bg-white text-[var(--teal-700)] ring-[var(--teal-200)]",
      month: "bg-[var(--teal-50)] text-[var(--teal-700)]",
    },
  };
  const tone = tones[tone_] ?? tones.neutral;

  // Calendar-page tile: month band on top, day centred in the remaining space.
  return (
    <span
      className={`grid h-12 w-11 shrink-0 grid-rows-[16px_1fr] overflow-hidden rounded-[11px] ring-1 ring-inset shadow-[var(--shadow-xs)] ${tone.box}`}
    >
      <span
        className={`flex items-center justify-center text-[9.5px] font-bold uppercase leading-none tracking-[0.06em] ${tone.month}`}
      >
        {month}
      </span>
      <span className="flex items-center justify-center text-[17px] font-semibold leading-none tracking-tight">
        {day}
      </span>
    </span>
  );
}
