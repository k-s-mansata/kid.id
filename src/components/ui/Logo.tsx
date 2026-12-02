import React from "react";

/**
 * KID.ID brand mark: a soft shield (protection) holding a medical cross,
 * with a coral "pulse" dot (emergency readiness).
 */
export function LogoMark({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={`kg-${id}`} x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#15827C" />
          <stop offset="1" stopColor="#0A4F4B" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#kg-${id})`} />
      <rect x="0.5" y="0.5" width="39" height="39" rx="10.5" stroke="white" strokeOpacity="0.12" />
      <path
        d="M20 8.5c-2.6 1.6-5.6 2.4-8.5 2.5v8.2c0 5.4 3.6 9.5 8.5 11.8 4.9-2.3 8.5-6.4 8.5-11.8V11c-2.9-.1-5.9-.9-8.5-2.5Z"
        fill="white"
        fillOpacity="0.14"
        stroke="white"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M20 15.2v8.6M15.7 19.5h8.6" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="30.5" cy="9.5" r="3.6" fill="#E5533A" stroke="#0E605B" strokeWidth="1.6" />
    </svg>
  );
}

export function Wordmark({
  className = "",
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <span
      className={`font-sans font-bold tracking-[-0.02em] ${
        tone === "dark" ? "text-[var(--ink-primary)]" : "text-white"
      } ${className}`}
    >
      KID<span className="text-[var(--coral-500)]">.</span>ID
    </span>
  );
}

export function Logo({
  size = 32,
  tone = "dark",
  className = "",
  wordmarkClassName = "text-[17px]",
}: {
  size?: number;
  tone?: "dark" | "light";
  className?: string;
  wordmarkClassName?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <Wordmark tone={tone} className={wordmarkClassName} />
    </span>
  );
}
