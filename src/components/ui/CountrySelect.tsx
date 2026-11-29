"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import {
  ALL_COUNTRIES,
  PINNED_COUNTRIES,
  OTHER_COUNTRIES,
  FlagIcon,
  getCountryByCode,
} from "@/lib/countries";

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
  placeholder = "Select country...",
  className = "",
  buttonClassName = "",
  label,
}: CountrySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedCountry = useMemo(() => {
    return value ? getCountryByCode(value) : null;
  }, [value]);

  const toggleOpen = () => {
    if (!isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < 280 && rect.top > 250);
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    return ALL_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dialCode.includes(q)
    );
  }, [search]);

  const handleSelect = (code: string) => {
    onChange(code);
    setIsOpen(false);
    setSearch("");
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-block w-full ${isOpen ? "z-40" : ""} ${className}`}
    >
      {label && (
        <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
          {label}
        </label>
      )}
      {/* Trigger Button */}
      <button
        type="button"
        onClick={toggleOpen}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 transition-all cursor-pointer ${buttonClassName}`}
      >
        <div className="flex items-center gap-2.5 truncate">
          {selectedCountry ? (
            <>
              <FlagIcon code={selectedCountry.code} className="w-5 h-3.5 rounded-[2px] shadow-xs" />
              <span className="font-medium truncate">{selectedCountry.name}</span>
              <span className="text-xs font-mono text-[var(--ink-subtle)]">
                ({selectedCountry.code})
              </span>
            </>
          ) : (
            <span className="text-[var(--ink-subtle)]">{placeholder}</span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 text-[var(--ink-subtle)] shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div
          className={`absolute left-0 z-[100] w-full min-w-[260px] max-w-sm rounded-2xl bg-white border border-[var(--border-hairline)] shadow-2xl animate-fade-in overflow-hidden ${
            openUpward ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]"
          }`}
        >
          {/* Search Input */}
          <div className="p-2 border-b border-[var(--border-hairline)] bg-[var(--bg-paper)]">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--ink-subtle)]" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search country..."
                className="w-full rounded-lg border border-[var(--border-input)] bg-white pl-8 pr-7 py-1.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          {/* Country List Options */}
          <div className="max-h-60 overflow-y-auto p-1 text-xs">
            {filteredCountries ? (
              // Search results view
              filteredCountries.length === 0 ? (
                <div className="px-3 py-4 text-center text-gray-400">
                  No countries found
                </div>
              ) : (
                filteredCountries.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelect(c.code)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[var(--accent-soft)] transition-colors cursor-pointer ${
                      value?.toUpperCase() === c.code ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]" : "text-[var(--ink-body)]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <FlagIcon code={c.code} />
                      <span className="truncate">{c.name}</span>
                    </div>
                    <span className="font-mono text-[10px] text-gray-400">
                      {c.code}
                    </span>
                  </button>
                ))
              )
            ) : (
              // Default view with 5 pinned countries at top, divider, then all others
              <>
                <div className="space-y-0.5">
                  {PINNED_COUNTRIES.map((c) => (
                    <button
                      key={`pinned-${c.code}`}
                      type="button"
                      onClick={() => handleSelect(c.code)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[var(--accent-soft)] transition-colors cursor-pointer ${
                        value?.toUpperCase() === c.code
                          ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]"
                          : "text-[var(--ink-body)]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <FlagIcon code={c.code} />
                        <span className="truncate font-medium">{c.name}</span>
                      </div>
                      <span className="font-mono text-[10px] text-gray-400">
                        {c.code}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="my-1 border-t border-[var(--border-hairline)]" />

                <div className="space-y-0.5">
                  {OTHER_COUNTRIES.map((c) => (
                    <button
                      key={`all-${c.code}`}
                      type="button"
                      onClick={() => handleSelect(c.code)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left hover:bg-[var(--bg-paper)] transition-colors cursor-pointer ${
                        value?.toUpperCase() === c.code
                          ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]"
                          : "text-[var(--ink-body)]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <FlagIcon code={c.code} />
                        <span className="truncate">{c.name}</span>
                      </div>
                      <span className="font-mono text-[10px] text-gray-400">
                        {c.code}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
