"use client";

import React, { useState, useRef, useEffect } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  subtext?: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  label?: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  className = "",
  disabled = false,
  label,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const toggleOpen = () => {
    if (!isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < 240 && rect.top > 200);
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
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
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
        disabled={disabled}
        onClick={toggleOpen}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 transition-all cursor-pointer ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          {selectedOption?.icon && <span>{selectedOption.icon}</span>}
          {selectedOption ? (
            <span className="font-medium truncate">{selectedOption.label}</span>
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

      {/* Popover Dropdown */}
      {isOpen && (
        <div
          className={`absolute left-0 z-[100] w-full rounded-2xl bg-white border border-[var(--border-hairline)] shadow-2xl p-1.5 animate-fade-in max-h-60 overflow-y-auto ${
            openUpward ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]"
          }`}
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleSelect(option.value)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold"
                    : "text-[var(--ink-body)] hover:bg-[var(--bg-paper)]"
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  {option.icon && <span>{option.icon}</span>}
                  <div className="truncate">
                    <p className="truncate">{option.label}</p>
                    {option.subtext && (
                      <p className="text-[10px] text-gray-400">{option.subtext}</p>
                    )}
                  </div>
                </div>
                {isSelected && (
                  <Check className="h-4 w-4 text-[var(--accent-primary)] shrink-0 ml-2" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
