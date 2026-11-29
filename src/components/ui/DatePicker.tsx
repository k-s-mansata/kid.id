"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  format,
  parse,
  isValid,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  setMonth,
  setYear,
} from "date-fns";

interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (dateStr: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  label?: string;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function DatePicker({
  value,
  onChange,
  placeholder = "YYYY-MM-DD",
  className = "",
  disabled = false,
  label,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = useMemo(() => {
    if (!value) return null;
    const parsed = parse(value, "yyyy-MM-dd", new Date());
    return isValid(parsed) ? parsed : null;
  }, [value]);

  const [currentMonth, setCurrentMonth] = useState<Date>(
    () => selectedDate || new Date()
  );

  const handleToggle = () => {
    if (!isOpen && selectedDate) {
      setCurrentMonth(selectedDate);
    }
    setIsOpen((prev) => !prev);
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

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Monday start
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: startDate, end: endDate });
  }, [currentMonth]);

  const handleDayClick = (day: Date) => {
    const formatted = format(day, "yyyy-MM-dd");
    onChange(formatted);
    setIsOpen(false);
  };

  const handleToday = () => {
    const today = new Date();
    onChange(format(today, "yyyy-MM-dd"));
    setCurrentMonth(today);
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setIsOpen(false);
  };

  const currentYear = currentMonth.getFullYear();
  // Years range from 2010 to currentYear + 10
  const yearOptions = useMemo(() => {
    const years: number[] = [];
    const minYear = 2010;
    const maxYear = new Date().getFullYear() + 5;
    for (let y = maxYear; y >= minYear; y--) {
      years.push(y);
    }
    return years;
  }, []);

  return (
    <div ref={containerRef} className={`relative inline-block w-full ${className}`}>
      {label && (
        <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
          {label}
        </label>
      )}
      {/* Trigger Button */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => !disabled && handleToggle()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            handleToggle();
          }
        }}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 transition-all cursor-pointer ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <div className="flex items-center gap-2.5 truncate">
          <CalendarIcon className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
          {selectedDate ? (
            <span className="font-mono font-medium text-[var(--ink-primary)]">
              {format(selectedDate, "d MMM yyyy")}
              <span className="ml-2 text-xs text-[var(--ink-subtle)] font-normal">
                ({value})
              </span>
            </span>
          ) : (
            <span className="text-[var(--ink-subtle)]">{placeholder}</span>
          )}
        </div>

        {value && !disabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-full"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Floating Modern Calendar Popover */}
      {isOpen && (
        <div className="absolute left-0 top-[calc(100%+6px)] z-50 w-72 rounded-2xl bg-white border border-[var(--border-hairline)] shadow-2xl p-3.5 animate-fade-in select-none">
          {/* Header Controls */}
          <div className="flex items-center justify-between gap-1 mb-3">
            <button
              type="button"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {/* Month & Year pickers */}
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
              <select
                value={currentMonth.getMonth()}
                onChange={(e) =>
                  setCurrentMonth(setMonth(currentMonth, parseInt(e.target.value, 10)))
                }
                className="bg-transparent font-medium text-xs cursor-pointer focus:outline-none rounded px-1 py-0.5 hover:bg-gray-100"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={currentYear}
                onChange={(e) =>
                  setCurrentMonth(setYear(currentMonth, parseInt(e.target.value, 10)))
                }
                className="bg-transparent font-medium text-xs cursor-pointer focus:outline-none rounded px-1 py-0.5 hover:bg-gray-100"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] font-medium text-gray-400 mb-1">
            <span>Mo</span>
            <span>Tu</span>
            <span>We</span>
            <span>Th</span>
            <span>Fr</span>
            <span>Sa</span>
            <span>Su</span>
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {days.map((day) => {
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const inCurrentMonth = isSameMonth(day, currentMonth);
              const isToday = isSameDay(day, new Date());

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => handleDayClick(day)}
                  className={`h-8 w-8 mx-auto flex items-center justify-center rounded-xl font-mono text-xs transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[var(--accent-primary)] text-white font-bold shadow-sm"
                      : inCurrentMonth
                      ? isToday
                        ? "border border-[var(--accent-primary)] text-[var(--accent-primary)] font-semibold"
                        : "text-gray-700 hover:bg-gray-100"
                      : "text-gray-300"
                  }`}
                >
                  {format(day, "d")}
                </button>
              );
            })}
          </div>

          {/* Quick Actions Footer */}
          <div className="mt-3 pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={handleToday}
              className="text-[var(--accent-primary)] font-medium hover:underline px-1 py-0.5"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="text-gray-400 hover:text-gray-600 px-1 py-0.5"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
