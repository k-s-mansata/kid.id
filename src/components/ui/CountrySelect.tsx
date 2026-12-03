"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import {
  ALL_COUNTRIES,
  PINNED_COUNTRIES,
  OTHER_COUNTRIES,
  FlagIcon,
  countryName,
  getCountryByCode,
  type CountryItem,
} from "@/lib/countries";
import { useAppLang } from "@/context/KidIdContext";

const COPY = {
  en: { search: "Search country or code…", clear: "Clear search", none: "No countries found", select: "Select country..." },
  ru: { search: "Страна или код…", clear: "Очистить поиск", none: "Страна не найдена", select: "Выберите страну..." },
} as const;
import { FloatingPanel } from "./FloatingPanel";

function CountryRow({
  c,
  value,
  onSelect,
  showDialCode,
}: {
  c: CountryItem;
  value?: string;
  onSelect: (code: string) => void;
  showDialCode: boolean;
}) {
  const lang = useAppLang();
  const active = value?.toUpperCase() === c.code;
  return (
    <button
      type="button"
      onClick={() => onSelect(c.code)}
      className={`w-full min-h-11 flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl text-left text-sm transition-colors cursor-pointer ${
        active
          ? "bg-[var(--teal-50)] font-semibold text-[var(--teal-700)]"
          : "text-[var(--ink-body)] hover:bg-[var(--bg-muted)]"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <FlagIcon
          code={c.code}
          className="w-[22px] h-[15px] rounded-[3px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)] shrink-0"
        />
        <span className="truncate">{countryName(c.code, lang)}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="text-[12px] font-medium text-[var(--ink-subtle)] tabular">
          {showDialCode ? c.dialCode : c.code}
        </span>
        {active && <Check className="h-4 w-4 text-[var(--teal-600)]" />}
      </span>
    </button>
  );
}

/** Searchable country list (pinned countries first). Shared by CountrySelect and PhoneInput. */
export function CountryList({
  value,
  onSelect,
  showDialCode = false,
  filter,
}: {
  value?: string;
  onSelect: (code: string) => void;
  showDialCode?: boolean;
  filter?: (c: CountryItem) => boolean;
}) {
  const lang = useAppLang();
  const copy = COPY[lang];
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Only auto-focus on pointer devices: on phones it would pop the keyboard.
    if (window.matchMedia("(pointer: fine)").matches) {
      const id = setTimeout(() => searchRef.current?.focus(), 30);
      return () => clearTimeout(id);
    }
  }, []);

  const keep = filter ?? (() => true);
  const results = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/^\+/, "");
    if (!q) return null;
    return ALL_COUNTRIES.filter(
      (c) =>
        keep(c) &&
        (c.name.toLowerCase().includes(q) ||
          countryName(c.code, lang).toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.dialCode.replace("+", "").startsWith(q))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, lang]);

  const others = useMemo(() => {
    const list = OTHER_COUNTRIES.filter(keep);
    return lang === "ru"
      ? [...list].sort((a, b) => countryName(a.code, "ru").localeCompare(countryName(b.code, "ru"), "ru"))
      : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  return (
    <div className="flex max-h-[inherit] flex-col">
      <div className="shrink-0 p-2 border-b border-[var(--border-hairline)] bg-[var(--bg-muted)]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-subtle)]" />
          <input
            ref={searchRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={copy.search}
            className="w-full h-10 rounded-xl border border-[var(--border-input)] bg-white pl-9 pr-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[var(--teal-500)] focus:shadow-[var(--ring-focus)]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 inline-flex items-center justify-center rounded-full text-[var(--ink-subtle)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              aria-label={copy.clear}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
        {results ? (
          results.length === 0 ? (
            <div className="px-3 py-6 text-center text-sm text-[var(--ink-subtle)]">
              {copy.none}
            </div>
          ) : (
            results.map((c) => <CountryRow key={c.code} c={c} value={value} onSelect={onSelect} showDialCode={showDialCode} />)
          )
        ) : (
          <>
            {PINNED_COUNTRIES.filter(keep).map((c) => (
              <CountryRow key={`p-${c.code}`} c={c} value={value} onSelect={onSelect} showDialCode={showDialCode} />
            ))}
            <div className="my-1.5 mx-2 border-t border-[var(--border-hairline)]" />
            {others.map((c) => (
              <CountryRow key={`o-${c.code}`} c={c} value={value} onSelect={onSelect} showDialCode={showDialCode} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}

interface CountrySelectProps {
  value: string;
  onChange: (code: string) => void;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
  label?: string;
}

export function CountrySelect({
  value,
  onChange,
  placeholder,
  className = "",
  buttonClassName = "",
  label,
}: CountrySelectProps) {
  const lang = useAppLang();
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selectedCountry = useMemo(
    () => (value ? getCountryByCode(value) : null),
    [value]
  );

  return (
    <div className={`relative w-full ${className}`}>
      {label && <label className="field-label">{label}</label>}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`field field-trigger ${
          isOpen ? "border-[var(--teal-500)] shadow-[var(--ring-focus)]" : ""
        } ${buttonClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {selectedCountry ? (
            <>
              <FlagIcon
                code={selectedCountry.code}
                className="w-[22px] h-[15px] rounded-[3px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)] shrink-0"
              />
              <span className="font-medium truncate">{countryName(selectedCountry.code, lang)}</span>
              <span className="shrink-0 text-xs font-medium text-[var(--ink-subtle)]">
                {selectedCountry.code}
              </span>
            </>
          ) : (
            <span className="text-[var(--ink-faint)]">{placeholder ?? COPY[lang].select}</span>
          )}
        </span>
        <ChevronDown
          className={`h-[18px] w-[18px] text-[var(--ink-subtle)] shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <FloatingPanel
        anchorRef={triggerRef}
        open={isOpen}
        onClose={() => setIsOpen(false)}
        minWidth={280}
        maxHeight={380}
      >
        <CountryList
          value={value}
          onSelect={(code) => {
            onChange(code);
            setIsOpen(false);
          }}
        />
      </FloatingPanel>
    </div>
  );
}
