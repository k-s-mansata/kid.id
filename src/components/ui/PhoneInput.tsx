"use client";

import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown } from "lucide-react";
import {
  AsYouType,
  type CountryCode,
  getCountryCallingCode,
  getExampleNumber,
  isSupportedCountry,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
} from "libphonenumber-js/max";
import examples from "libphonenumber-js/mobile/examples";
import { FlagIcon, countryName as localCountryName } from "@/lib/countries";
import { useAppLang } from "@/context/KidIdContext";
import { FloatingPanel } from "./FloatingPanel";
import { CountryList } from "./CountrySelect";

/** True when the stored value is empty or a valid international number. */
export function isPhoneValueValid(value: string): boolean {
  if (!value || !value.trim()) return true;
  try {
    return isValidPhoneNumber(value);
  } catch {
    return false;
  }
}

const COPY = {
  en: {
    valid: (c: string) => `Valid ${c} number`,
    invalid: (c: string) => `Not a valid ${c} number`,
    incomplete: (c: string) => `Keep typing — incomplete ${c} number`,
    code: (dial: string, c: string) => `Country code ${dial}, ${c}`,
  },
  ru: {
    valid: (c: string) => `Номер корректен · ${c}`,
    invalid: (c: string) => `Некорректный номер · ${c}`,
    incomplete: (c: string) => `Продолжайте ввод — номер неполный · ${c}`,
    code: (dial: string, c: string) => `Код страны ${dial}, ${c}`,
  },
};

function safeCountry(code: string | undefined, fallback: CountryCode): CountryCode {
  const upper = (code || "").toUpperCase();
  return isSupportedCountry(upper) ? (upper as CountryCode) : fallback;
}

/**
 * Accept digits one by one and stop as soon as another digit would either
 * exceed the country's maximum length or break a number that is already valid.
 */
function acceptDigits(country: CountryCode, candidate: string): string {
  let out = "";
  for (const d of candidate) {
    const next = out + d;
    if (validatePhoneNumberLength(next, country) === "TOO_LONG") break;
    if (out && isValidPhoneNumber(out, country) && !isValidPhoneNumber(next, country)) break;
    out = next;
  }
  return out;
}

/** Strip a typed trunk prefix (e.g. UAE "0", Russia "8") to the national significant number. */
function normalize(country: CountryCode, digits: string): string {
  if (!digits) return "";
  const f = new AsYouType(country);
  f.input(digits);
  // getNationalNumber() exists at runtime; it is only missing from the /max typings.
  return (f as unknown as { getNationalNumber(): string }).getNationalNumber() || "";
}

/** Group digits the way they read after the country code ("50 123 4567"). */
function formatNational(country: CountryCode, digits: string): string {
  if (!digits) return "";
  const cc = getCountryCallingCode(country);
  return new AsYouType().input(`+${cc}${digits}`).replace(`+${cc}`, "").trim();
}

function toStoredValue(country: CountryCode, digits: string): string {
  if (!digits) return "";
  const parsed = parsePhoneNumberFromString(digits, country);
  if (parsed) return parsed.formatInternational();
  return `+${getCountryCallingCode(country)} ${digits}`;
}

/** Position in `formatted` right after the n-th digit. */
function caretAfterDigits(formatted: string, n: number): number {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) {
      seen++;
      if (seen === n) return i + 1;
    }
  }
  return formatted.length;
}

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  defaultCountry?: string;
  label?: string;
  id?: string;
}

export function PhoneInput({
  value,
  onChange,
  defaultCountry = "AE",
  label,
  id,
}: PhoneInputProps) {
  const lang = useAppLang();
  const copy = COPY[lang];
  const fallback = safeCountry(defaultCountry, "AE");

  const [{ country, digits }, setState] = useState(() => {
    const parsed = value ? parsePhoneNumberFromString(value) : undefined;
    if (parsed?.country && isSupportedCountry(parsed.country)) {
      return { country: parsed.country, digits: parsed.nationalNumber as string };
    }
    return { country: fallback, digits: value ? value.replace(/\D/g, "") : "" };
  });
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);

  const display = formatNational(country, digits);
  const dialCode = `+${getCountryCallingCode(country)}`;
  const countryName = localCountryName(country, lang);

  const placeholder = useMemo(() => {
    const ex = getExampleNumber(country, examples);
    return ex ? ex.formatInternational().replace(`+${ex.countryCallingCode} `, "") : "";
  }, [country]);

  const status: "empty" | "incomplete" | "invalid" | "valid" = !digits
    ? "empty"
    : isValidPhoneNumber(digits, country)
    ? "valid"
    : validatePhoneNumberLength(digits, country) === "TOO_SHORT"
    ? "incomplete"
    : "invalid";

  useLayoutEffect(() => {
    if (pendingCaret.current !== null && inputRef.current === document.activeElement) {
      const pos = pendingCaret.current;
      inputRef.current?.setSelectionRange(pos, pos);
      pendingCaret.current = null;
    }
  });

  const commit = (nextCountry: CountryCode, nextDigits: string, digitsBeforeCaret?: number) => {
    setState({ country: nextCountry, digits: nextDigits });
    onChange(toStoredValue(nextCountry, nextDigits));
    if (digitsBeforeCaret !== undefined) {
      pendingCaret.current = caretAfterDigits(
        formatNational(nextCountry, nextDigits),
        Math.min(digitsBeforeCaret, nextDigits.length)
      );
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const caret = e.target.selectionStart ?? raw.length;

    // Pasted / typed an international number: detect the country from it.
    if (raw.includes("+")) {
      const parsed = parsePhoneNumberFromString(raw.replace(/[^\d+]/g, ""));
      if (parsed?.country && isSupportedCountry(parsed.country)) {
        const next = acceptDigits(parsed.country, parsed.nationalNumber as string);
        commit(parsed.country, next, next.length);
        return;
      }
    }

    let rawDigits = raw.replace(/\D/g, "");
    let before = raw.slice(0, caret).replace(/\D/g, "").length;

    // Backspace over a formatting character: remove the digit before it instead.
    if (rawDigits === digits && raw.length < display.length && before > 0) {
      rawDigits = digits.slice(0, before - 1) + digits.slice(before);
      before -= 1;
    }

    const normalized = normalize(country, rawDigits);
    before = Math.max(0, before - (rawDigits.length - normalized.length));
    const next = acceptDigits(country, normalized);
    commit(country, next, before);
  };

  const ring =
    status === "valid"
      ? "!border-[var(--status-success)]/60"
      : status === "invalid"
      ? "!border-[var(--status-danger)]/70"
      : "";

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      )}

      <div className={`field field-focus-within flex items-stretch !p-0 overflow-hidden ${ring}`}>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={copy.code(dialCode, countryName)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="flex shrink-0 items-center gap-1.5 pl-3 pr-2 border-r border-[var(--border-hairline)] bg-[var(--bg-muted)] hover:bg-[var(--bg-subtle)] focus-visible:!shadow-none focus-visible:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
        >
          <FlagIcon
            code={country}
            className="w-[22px] h-[15px] rounded-[3px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)] shrink-0"
          />
          <span className="text-[15px] font-medium text-[var(--ink-primary)] tabular">{dialCode}</span>
          <ChevronDown
            className={`h-4 w-4 text-[var(--ink-subtle)] transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        <input
          ref={inputRef}
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={display}
          onChange={handleChange}
          placeholder={placeholder}
          aria-invalid={status === "invalid"}
          className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[15px] text-[var(--ink-primary)] tabular placeholder:text-[var(--ink-faint)] outline-none focus-visible:!shadow-none"
        />

        {status === "valid" && (
          <CheckCircle2 className="mr-3 h-5 w-5 shrink-0 self-center text-[var(--status-success)] animate-pop-in" />
        )}
        {status === "invalid" && (
          <AlertCircle className="mr-3 h-5 w-5 shrink-0 self-center text-[var(--status-danger)] animate-pop-in" />
        )}
      </div>

      {status !== "empty" && (
        <p
          aria-live="polite"
          className={`field-hint ${
            status === "valid"
              ? "!text-[var(--status-success)]"
              : status === "invalid"
              ? "!text-[var(--status-danger)]"
              : ""
          }`}
        >
          {status === "valid"
            ? copy.valid(countryName)
            : status === "invalid"
            ? copy.invalid(countryName)
            : copy.incomplete(countryName)}
        </p>
      )}

      <FloatingPanel
        anchorRef={triggerRef}
        open={open}
        onClose={() => setOpen(false)}
        width={320}
        maxHeight={380}
      >
        <CountryList
          value={country}
          showDialCode
          filter={(c) => isSupportedCountry(c.code)}
          onSelect={(code) => {
            const nextCountry = safeCountry(code, country);
            commit(nextCountry, acceptDigits(nextCountry, digits));
            setOpen(false);
            setTimeout(() => inputRef.current?.focus(), 0);
          }}
        />
      </FloatingPanel>
    </div>
  );
}
