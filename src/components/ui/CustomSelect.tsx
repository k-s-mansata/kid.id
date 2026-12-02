"use client";

import React, { useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { FloatingPanel } from "./FloatingPanel";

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
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className={`relative w-full ${className}`}>
      {label && <label className="field-label">{label}</label>}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`field field-trigger ${
          isOpen ? "border-[var(--teal-500)] shadow-[var(--ring-focus)]" : ""
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selectedOption?.icon && <span className="shrink-0">{selectedOption.icon}</span>}
          {selectedOption ? (
            <span className="font-medium truncate">{selectedOption.label}</span>
          ) : (
            <span className="text-[var(--ink-faint)]">{placeholder}</span>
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
        minWidth={220}
        align="end"
        maxHeight={320}
        className="p-1.5"
      >
        <div role="listbox">
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full min-h-11 flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left text-sm transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[var(--teal-50)] text-[var(--teal-700)] font-semibold"
                    : "text-[var(--ink-body)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {option.icon && <span className="shrink-0">{option.icon}</span>}
                  <span className="min-w-0">
                    <span className="block truncate">{option.label}</span>
                    {option.subtext && (
                      <span className="block text-[12px] font-normal text-[var(--ink-subtle)]">
                        {option.subtext}
                      </span>
                    )}
                  </span>
                </span>
                {isSelected && <Check className="h-4 w-4 shrink-0 text-[var(--teal-600)]" />}
              </button>
            );
          })}
        </div>
      </FloatingPanel>
    </div>
  );
}
