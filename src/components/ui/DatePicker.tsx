"use client";

import React, { useState, useRef, useMemo } from "react";
import { FloatingPanel } from "./FloatingPanel";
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
import { ru } from "date-fns/locale";
import { useAppLang } from "@/context/KidIdContext";

interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (dateStr: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  label?: string;
}

const COPY = {
  en: {
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    days: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
    today: "Today",
    clear: "Clear",
    clearDate: "Clear date",
    placeholder: "YYYY-MM-DD",
  },
  ru: {
    months: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"],
    days: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
    today: "Сегодня",
    clear: "Очистить",
    clearDate: "Очистить дату",
    placeholder: "ГГГГ-ММ-ДД",
  },
};

export function DatePicker({
  value,
  onChange,
  placeholder,
  className = "",
  disabled = false,
  label,
}: DatePickerProps) {
  const lang = useAppLang();
  const copy = COPY[lang];
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);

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
    <div className={`relative w-full ${className}`}>
      {label && (
        <label className="field-label">
          {label}
        </label>
      )}
      {/* Trigger Button */}
      <div
        ref={triggerRef}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => !disabled && handleToggle()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            handleToggle();
          }
        }}
        className={`field field-trigger ${isOpen ? "border-[var(--teal-500)] shadow-[var(--ring-focus)]" : ""} ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <CalendarIcon className="h-[18px] w-[18px] text-[var(--teal-600)] shrink-0" />
          {selectedDate ? (
            <span className="font-medium text-[var(--ink-primary)] tabular truncate">
              {lang === "ru" ? format(selectedDate, "d MMM yyyy", { locale: ru }) : format(selectedDate, "d MMM yyyy")}
            </span>
          ) : (
            <span className="text-[var(--ink-faint)]">{placeholder ?? copy.placeholder}</span>
          )}
        </div>

        {value && !disabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
            className="-mr-1 h-7 w-7 inline-flex items-center justify-center text-[var(--ink-subtle)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] rounded-full"
            aria-label={copy.clearDate}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Floating Modern Calendar Popover */}
      <FloatingPanel
        anchorRef={triggerRef}
        open={isOpen}
        onClose={() => setIsOpen(false)}
        width={308}
        maxHeight={420}
        className="p-3.5 select-none"
      >
        <div>
          {/* Header Controls */}
          <div className="flex items-center justify-between gap-1 mb-3">
            <button
              type="button"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="h-9 w-9 inline-flex items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] transition-colors"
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
                className="bg-transparent font-semibold text-sm text-[var(--ink-primary)] cursor-pointer focus:outline-none rounded-lg px-1.5 py-1 hover:bg-[var(--bg-subtle)]"
              >
                {copy.months.map((name, idx) => (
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
                className="bg-transparent font-semibold text-sm text-[var(--ink-primary)] cursor-pointer focus:outline-none rounded-lg px-1.5 py-1 hover:bg-[var(--bg-subtle)]"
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
              className="h-9 w-9 inline-flex items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)] mb-1.5">
            {copy.days.map((d) => (
              <span key={d}>{d}</span>
            ))}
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
                  className={`h-9 w-9 mx-auto flex items-center justify-center rounded-full text-[13px] tabular transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[var(--teal-600)] text-white font-semibold shadow-[var(--shadow-teal)]"
                      : inCurrentMonth
                      ? isToday
                        ? "ring-1 ring-inset ring-[var(--teal-500)] text-[var(--teal-700)] font-semibold"
                        : "text-[var(--ink-body)] hover:bg-[var(--bg-subtle)]"
                      : "text-[var(--ink-faint)]/60"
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
              className="h-9 px-3 rounded-full text-[13px] font-semibold text-[var(--teal-700)] hover:bg-[var(--teal-50)]"
            >
              {copy.today}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="h-9 px-3 rounded-full text-[13px] font-medium text-[var(--ink-subtle)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {copy.clear}
            </button>
          </div>
        </div>
      </FloatingPanel>
    </div>
  );
}
