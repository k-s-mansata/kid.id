"use client";

import React, { useState } from "react";
import { ArrowRight, FolderHeart, Lock, ShieldCheck, CirclePlay } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { useKidId } from "@/context/KidIdContext";
import { UI_COPY } from "@/lib/i18n";
import { CountryCode } from "@/lib/types";
import { CountrySelect } from "@/components/ui/CountrySelect";
import { DatePicker } from "@/components/ui/DatePicker";
import { useToast } from "@/components/ui/ToastAndConfirm";
import { PrivacyModal } from "./PrivacyModal";

const COPY = {
  en: {
    enterName: "Please enter your child's name",
    enterDob: "Please enter a date of birth (YYYY-MM-DD)",
    confirmConsent: "Please confirm both parental consent statements",
    created: (n: string) => `Profile created for ${n}`,
    demoLoaded: "Demo data loaded for Alisa Ivanova",
    language: "Language",
    sampleTitle: "Explore with sample records",
    sampleBody: "Loads Alisa Ivanova (21 vaccines, SOS, docs & meds)",
    namePlaceholder: "Alisa",
    fullNamePlaceholder: "Alisa Ivanova",
    pobPlaceholder: "Moscow, Russia",
  },
  ru: {
    enterName: "Введите имя ребёнка",
    enterDob: "Введите дату рождения (ГГГГ-ММ-ДД)",
    confirmConsent: "Подтвердите оба согласия родителя",
    created: (n: string) => `Профиль создан: ${n}`,
    demoLoaded: "Загружены демо-данные: Алиса Иванова",
    language: "Язык",
    sampleTitle: "Посмотреть на примере",
    sampleBody: "Загрузит Алису Иванову (21 прививка, SOS, документы и лекарства)",
    namePlaceholder: "Алиса",
    fullNamePlaceholder: "Алиса Иванова",
    pobPlaceholder: "Москва, Россия",
  },
};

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
  const c = COPY[store.lang];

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
      showToast(c.enterName, "warning");
      return;
    }
    if (!dob.trim()) {
      showToast(c.enterDob, "warning");
      return;
    }
    if (!consent1 || !consent2) {
      showToast(c.confirmConsent, "warning");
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
    showToast(c.created(name.trim()), "success");
  };

  const handleLoadDemo = () => {
    loadDemoData(false);
    finish?.();
    showToast(c.demoLoaded, "success");
  };

  return (
    <div className="stagger space-y-6 pb-4">
      {/* App icon + language */}
      <div className="flex items-center justify-between pt-1">
        <LogoMark size={52} className="drop-shadow-[0_8px_16px_rgba(10,89,85,0.25)]" />
        <div data-guide="welcome.lang" className="segmented w-[112px]" role="group" aria-label={c.language}>
          {(["en", "ru"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              data-active={store.lang === code}
              className="uppercase"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Hero */}
      <div className="space-y-3">
        <h1 className="font-editorial text-[34px] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--ink-primary)] text-balance">
          {t.title}
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--ink-muted)] max-w-[38ch]">
          {t.subtitle}
        </p>
      </div>

      {/* Quick demo */}
      <div data-guide="welcome.demo" className="card-deep card-sheen p-4">
        <div className="relative flex items-center gap-3.5">
          <span className="icon-tile icon-tile-glass h-11 w-11 rounded-[14px]">
            <FolderHeart className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold text-white">
              {c.sampleTitle}
            </p>
            <p className="mt-0.5 text-[13px] leading-snug text-[var(--ink-on-deep-muted)]">
              {c.sampleBody}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLoadDemo}
          className="relative mt-4 w-full h-12 rounded-2xl bg-white text-[var(--teal-800)] text-[15px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)] hover:bg-[var(--teal-25)] active:scale-[0.98] transition cursor-pointer"
        >
          <CirclePlay className="h-[18px] w-[18px] text-[var(--teal-600)]" />
          {t.loadDemo}
        </button>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-3 px-1" aria-hidden>
        <span className="h-px flex-1 bg-[var(--border-hairline)]" />
        <span className="eyebrow">{store.lang === "ru" ? "или" : "or"}</span>
        <span className="h-px flex-1 bg-[var(--border-hairline)]" />
      </div>

      {/* Onboarding form */}
      <form onSubmit={handleStart} className="card p-5 sm:p-6 space-y-6">
        <div className="space-y-4">
          <div data-guide="welcome.name" className="space-y-4">
          <div>
            <label className="field-label">{t.childName}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={c.namePlaceholder}
              autoComplete="given-name"
              className="field"
            />
          </div>

          <div>
            <label className="field-label">{t.fullName}</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={c.fullNamePlaceholder}
              autoComplete="name"
              className="field"
            />
          </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <DatePicker
                label={t.dob}
                value={dob}
                onChange={setDob}
              />
              <p className="field-hint">{t.dobHint}</p>
            </div>

            <div>
              <label className="field-label">{t.pob}</label>
              <input
                type="text"
                value={pob}
                onChange={(e) => setPob(e.target.value)}
                placeholder={c.pobPlaceholder}
                className="field"
              />
            </div>
          </div>

          <div data-guide="welcome.countries" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

        {/* Consent */}
        <div data-guide="welcome.consent" className="pt-5 border-t border-[var(--border-hairline)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="eyebrow text-[var(--ink-primary)]">{t.beforeStart}</span>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 -mr-2 px-2 rounded-full text-[13px] font-semibold text-[var(--teal-700)] hover:bg-[var(--teal-50)] cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              {t.privacyLink}
            </button>
          </div>

          {[
            { checked: consent1, set: setConsent1, text: t.consent1 },
            { checked: consent2, set: setConsent2, text: t.consent2 },
          ].map((c, i) => (
            <label
              key={i}
              className={`flex items-start gap-3 rounded-2xl p-3.5 ring-1 ring-inset cursor-pointer transition-colors ${
                c.checked
                  ? "bg-[var(--teal-25)] ring-[var(--teal-200)]"
                  : "bg-[var(--bg-muted)] ring-[var(--border-hairline)] hover:ring-[var(--border-strong)]"
              }`}
            >
              <input
                type="checkbox"
                checked={c.checked}
                onChange={(e) => c.set(e.target.checked)}
                className="checkbox mt-px"
              />
              <span className="text-[13px] leading-relaxed text-[var(--ink-body)]">
                {c.text}
              </span>
            </label>
          ))}
        </div>

        <div className="space-y-2.5">
          <button
            type="submit"
            data-guide="welcome.start"
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t.start}</span>
            <ArrowRight className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={handleLoadDemo}
            className="w-full btn-ghost rounded-2xl h-11 text-sm cursor-pointer"
          >
            {t.loadDemo}
          </button>
        </div>
      </form>

      <p className="flex items-start justify-center gap-2 text-center text-[12px] leading-relaxed text-[var(--ink-subtle)] px-3">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>{t.footerNotice}</span>
      </p>

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}
