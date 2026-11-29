"use client";

import React, { useState } from "react";
import { ArrowRight, FolderHeart, ShieldCheck } from "lucide-react";
import { useKidId } from "@/context/KidIdContext";
import { UI_COPY } from "@/lib/i18n";
import { CountryCode } from "@/lib/types";
import { CountrySelect } from "@/components/ui/CountrySelect";
import { DatePicker } from "@/components/ui/DatePicker";
import { useToast } from "@/components/ui/ToastAndConfirm";
import { PrivacyModal } from "./PrivacyModal";

export function WelcomeScreen({
  onComplete,
  onDone,
}: {
  onComplete?: () => void;
  onDone?: () => void;
}) {
  const { store, setLang, createProfile, loadDemoData } = useKidId();
  const { showToast } = useToast();
  const finish = onComplete || onDone;
  const t = UI_COPY[store.lang].welcome;

  const [name, setName] = useState("");
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [pob, setPob] = useState("");
  const [fromCountry, setFromCountry] = useState<CountryCode>("RU");
  const [currentCountry, setCurrentCountry] = useState<CountryCode>("AE");
  const [consent1, setConsent1] = useState(false);
  const [consent2, setConsent2] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Please enter your child's name", "warning");
      return;
    }
    if (!dob.trim()) {
      showToast("Please enter a date of birth (YYYY-MM-DD)", "warning");
      return;
    }
    if (!consent1 || !consent2) {
      showToast("Please confirm both parental consent statements", "warning");
      return;
    }

    createProfile({
      name: name.trim(),
      fullName: fullName.trim() || name.trim(),
      dob: dob.trim(),
      placeOfBirth: pob.trim(),
      nurserySchool: "",
      fromCountry,
      currentCountry,
    });
    finish?.();
    showToast(`Profile created for ${name.trim()}`, "success");
  };

  const handleLoadDemo = () => {
    loadDemoData(false);
    finish?.();
    showToast("Demo data loaded for Alisa Ivanova", "success");
  };

  return (
    <div className="animate-screen-enter space-y-6 pb-10">
      {/* Header + Language Toggle */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white font-editorial text-lg font-medium shadow-xs">
            K
          </span>
          <span className="font-semibold tracking-tight text-[var(--ink-primary)]">
            KID.ID
          </span>
        </div>

        <div className="inline-flex rounded-full bg-[var(--bg-subtle)] p-1 border border-[var(--border-hairline)]">
          {(["en", "ru"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={`rounded-full px-3 py-1 text-xs font-medium uppercase transition-all cursor-pointer ${
                store.lang === code
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Title */}
      <div className="space-y-2">
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[var(--ink-primary)] leading-tight">
          {t.title}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
          {t.subtitle}
        </p>
      </div>

      {/* Quick Demo Banner */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--accent-soft)] p-4 border border-[var(--accent-primary)]/20">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white shadow-xs">
            <FolderHeart className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              Explore with sample records
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              Loads Alisa Ivanova (21 vaccines, SOS, docs &amp; meds)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLoadDemo}
          className="shrink-0 btn-primary rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
        >
          {t.loadDemo}
        </button>
      </div>

      {/* Onboarding Form */}
      <form
        onSubmit={handleStart}
        className="space-y-5 rounded-3xl bg-[var(--bg-surface)] p-5 sm:p-6 border border-[var(--border-hairline)] shadow-[var(--shadow-card)]"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              {t.childName}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alisa"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              {t.fullName}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Alisa Ivanova"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <DatePicker
                label={t.dob}
                value={dob}
                onChange={setDob}
                placeholder="YYYY-MM-DD"
              />
              <p className="mt-1 text-[11px] text-[var(--ink-subtle)]">
                {t.dobHint}
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                {t.pob}
              </label>
              <input
                type="text"
                value={pob}
                onChange={(e) => setPob(e.target.value)}
                placeholder="Moscow, Russia"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Country Selectors with Flags & Pinned Countries */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CountrySelect
              label={t.from}
              value={fromCountry}
              onChange={(code) => setFromCountry(code as CountryCode)}
            />
            <CountrySelect
              label={t.nowIn}
              value={currentCountry}
              onChange={(code) => setCurrentCountry(code as CountryCode)}
            />
          </div>
        </div>

        {/* Consent Section */}
        <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
              {t.beforeStart}
            </span>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.privacyLink}
            </button>
          </div>

          <label className="flex items-start gap-3 rounded-xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)] cursor-pointer">
            <input
              type="checkbox"
              checked={consent1}
              onChange={(e) => setConsent1(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[var(--border-input)] accent-[var(--accent-primary)]"
            />
            <span className="text-xs leading-relaxed text-[var(--ink-body)]">
              {t.consent1}
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)] cursor-pointer">
            <input
              type="checkbox"
              checked={consent2}
              onChange={(e) => setConsent2(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[var(--border-input)] accent-[var(--accent-primary)]"
            />
            <span className="text-xs leading-relaxed text-[var(--ink-body)]">
              {t.consent2}
            </span>
          </label>
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            type="submit"
            className="w-full btn-primary rounded-2xl py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t.start}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleLoadDemo}
            className="w-full btn-secondary rounded-2xl py-3 text-xs font-semibold cursor-pointer"
          >
            {t.loadDemo}
          </button>
        </div>
      </form>

      <p className="text-center text-xs leading-relaxed text-[var(--ink-muted)] px-2">
        {t.footerNotice}
      </p>

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}
