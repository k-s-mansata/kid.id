"use client";

import React from "react";
import {
  AlertTriangle,
  CalendarPlus,
  EyeOff,
  Lock,
  WifiOff,
  ChevronRight,
  FileText,
  HardDriveDownload,
  HeartPulse,
  Pill,
  QrCode,
  ShieldAlert,
  Syringe,
} from "lucide-react";
import { useKidId } from "@/context/KidIdContext";
import {
  formatAge,
  formatDisplayDate,
  isEmergencyCardStarted,
  translateDose,
  translateNone,
  translateVaccineName,
} from "@/lib/data";

const COPY = {
  en: {
    notProvided: "Allergies not provided",
    cardNotSet: "Not set up yet · tap to complete",
    noVaccines: "No vaccinations recorded yet. Add them or fill from the national schedule.",
    noDocs: "No documents yet",
    book: (v: string, d: string) => `Book vaccination: ${v} (${d})`,
    vaccination: (v: string, d: string) => `Vaccination: ${v} (${d})`,
    noReminders: "No pending reminders to export",
    downloaded: (n: number) => `Downloaded KIDID_reminders.ics (${n} ${n === 1 ? "event" : "events"})`,
    trustEncrypted: "Encrypted on this device",
    trustOffline: "Works offline",
    trustNoAds: "No ads or tracking",
  },
  ru: {
    notProvided: "Аллергии не указаны",
    cardNotSet: "Ещё не заполнена · заполнить",
    noVaccines: "Прививок пока нет. Добавьте их или заполните по национальному календарю.",
    noDocs: "Документов пока нет",
    book: (v: string, d: string) => `Записаться на прививку: ${v} (${d})`,
    vaccination: (v: string, d: string) => `Прививка: ${v} (${d})`,
    noReminders: "Нет напоминаний для экспорта",
    downloaded: (n: number) => `Скачан KIDID_reminders.ics (событий: ${n})`,
    trustEncrypted: "Зашифровано на устройстве",
    trustOffline: "Работает офлайн",
    trustNoAds: "Без рекламы и трекинга",
  },
};
import { UI_COPY } from "@/lib/i18n";
import { TabId } from "@/lib/types";
import { downloadFile, generateIcsCalendar } from "@/lib/crypto";
import { useToast } from "@/components/ui/ToastAndConfirm";
import { RouteFlagsBadge } from "@/components/ui/CountryBadge";
import { DateChip } from "@/components/ui/Screen";

export function HomeScreen({
  onNavigate,
}: {
  onNavigate: (tab: TabId) => void;
}) {
  const { store, logActivity } = useKidId();
  const { showToast } = useToast();
  const t = UI_COPY[store.lang].home;
  const c = COPY[store.lang];
  const lang = store.lang;
  const profile = store.profile!;

  const doneCount = store.vaccines.filter((v) => v.status === "done").length;
  const overdueVaccines = store.vaccines.filter((v) => v.status === "overdue");
  const dueVaccines = store.vaccines.filter((v) => v.status === "due");
  const pendingCount = overdueVaccines.length + dueVaccines.length;
  const totalTracked = doneCount + pendingCount;
  const progress = totalTracked > 0 ? Math.round((doneCount / totalTracked) * 100) : 0;

  const calendarEvents = [
    ...overdueVaccines.map((v) => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return {
        title: c.book(translateVaccineName(v.vaccine, lang), translateDose(v.dose, lang)),
        date: tomorrow.toISOString().slice(0, 10),
      };
    }),
    ...dueVaccines.map((v) => ({
      title: c.vaccination(translateVaccineName(v.vaccine, lang), translateDose(v.dose, lang)),
      date: v.date,
    })),
  ];

  const handleAddToCalendar = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (calendarEvents.length === 0) {
      showToast(c.noReminders, "info");
      return;
    }
    const ics = generateIcsCalendar(calendarEvents);
    downloadFile("KIDID_reminders.ics", ics, "text/calendar;charset=utf-8");
    logActivity(`Reminders added to calendar · ${calendarEvents.length}`);
    showToast(c.downloaded(calendarEvents.length), "success");
  };

  return (
    <div className="stagger space-y-4">
      {/* Child hero card */}
      <button
        type="button"
        onClick={() => onNavigate("profile")}
        data-guide="home.hero"
        className="card-deep card-sheen w-full text-left p-5 cursor-pointer group transition-transform active:scale-[0.99]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/[0.07]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-2 -top-2 h-28 w-28 rounded-full border border-white/[0.07]"
        />

        <div className="relative flex items-center gap-3.5">
          {profile.photoDataUrl ? (
            <img
              src={profile.photoDataUrl}
              alt={profile.name}
              className="h-14 w-14 rounded-2xl object-cover ring-2 ring-white/20"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-inset ring-white/20 font-editorial text-2xl font-semibold text-white">
              {profile.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="font-editorial text-[26px] leading-tight font-semibold text-white truncate">
              {profile.name}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-[var(--ink-on-deep-muted)]">
              <span className="font-medium text-white/85 tabular">
                {formatAge(profile.dob, store.lang)}
              </span>
              <RouteFlagsBadge
                tone="glass"
                fromCode={profile.fromCountry}
                toCode={profile.currentCountry}
              />
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-white/50 group-hover:translate-x-0.5 group-hover:text-white/80 transition" />
        </div>

        {/* Stats */}
        <div className="relative mt-5 grid grid-cols-3 rounded-2xl bg-white/[0.06] ring-1 ring-inset ring-white/10 divide-x divide-white/10">
          {[
            { value: doneCount, label: t.doneWord, tone: "text-[#7fe0b3]" },
            { value: pendingCount, label: t.dueWord, tone: pendingCount ? "text-[#ffc677]" : "text-white" },
            { value: store.documents.length, label: t.documents, tone: "text-white" },
          ].map((s) => (
            <div key={s.label} className="px-2 py-3 text-center">
              <p className={`text-[24px] font-semibold leading-none tracking-tight ${s.tone}`}>{s.value}</p>
              <p className="mt-1.5 text-[12px] font-medium leading-tight text-white/60 first-letter:uppercase [overflow-wrap:anywhere]">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        {totalTracked > 0 && (
          <div className="relative mt-4 flex items-center gap-3">
            <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#5fd3a0] to-[#9be8c5]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[12px] font-semibold text-white/80 tabular">{progress}%</span>
          </div>
        )}
      </button>

      {/* Emergency card */}
      <button
        type="button"
        onClick={() => onNavigate("sos")}
        data-guide="home.sos"
        className="relative overflow-hidden w-full text-left flex items-center gap-3.5 rounded-[var(--radius-xl)] p-4 text-white shadow-[var(--shadow-coral)] cursor-pointer group transition-transform active:scale-[0.99]"
        style={{ background: "var(--grad-sos)" }}
      >
        <span className="icon-tile icon-tile-glass h-11 w-11 rounded-[14px]">
          <ShieldAlert className="h-[22px] w-[22px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-tight">{t.emergencyCard}</p>
          <p className="mt-1 text-[13px] text-white/80 truncate">
            {isEmergencyCardStarted(store.emergencyCard) ? (
              <>
                <span className="font-semibold text-white">{store.emergencyCard.bloodType || "—"}</span>
                <span className="mx-1.5 text-white/50">·</span>
                {translateNone(store.emergencyCard.allergies, lang) || c.notProvided}
              </>
            ) : (
              c.cardNotSet
            )}
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[var(--coral-600)] shadow-sm group-hover:scale-105 transition-transform">
          <QrCode className="h-5 w-5" />
        </span>
      </button>

      {/* Backup reminder */}
      <button
        type="button"
        onClick={() => onNavigate("profile")}
        data-guide="home.backup"
        className="card card-interactive w-full text-left flex items-start gap-3.5 p-4 cursor-pointer"
      >
        <span className="icon-tile icon-tile-warning">
          <HardDriveDownload className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-[var(--ink-primary)]">
            {t.saveBackup}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-muted)]">
            {t.saveBackupDesc}
          </p>
        </div>
        <ChevronRight className="mt-2.5 h-4 w-4 shrink-0 text-[var(--ink-faint)]" />
      </button>

      {/* Overdue */}
      {overdueVaccines.length > 0 && (
        <button
          type="button"
          data-guide="home.overdue"
          onClick={() => onNavigate("health")}
          className="w-full text-left rounded-[var(--radius-xl)] bg-[var(--status-danger-bg)] p-4 ring-1 ring-inset ring-[var(--status-danger)]/15 hover:ring-[var(--status-danger)]/30 transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="icon-tile icon-tile-sm bg-white text-[var(--status-danger)] shadow-[var(--shadow-xs)]">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <span className="text-[15px] font-semibold text-[var(--status-danger)]">
                {t.overdue}
              </span>
              <span className="badge bg-[var(--status-danger)] text-white">
                {overdueVaccines.length}
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--status-danger)]/70" />
          </div>
          <div className="mt-3 space-y-1.5">
            {overdueVaccines.slice(0, 3).map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-white/70 px-3 py-2.5"
              >
                <span className="min-w-0 truncate text-[13px] font-semibold text-[var(--ink-primary)]">
                  {translateVaccineName(v.vaccine, store.lang)}
                  <span className="ml-1.5 font-normal text-[var(--ink-muted)]">{translateDose(v.dose, lang)}</span>
                </span>
                <span className="shrink-0 text-[12px] font-semibold text-[var(--status-danger)] tabular">
                  {formatDisplayDate(v.date, store.lang)}
                </span>
              </div>
            ))}
          </div>
        </button>
      )}

      {/* Next vaccinations */}
      <section data-guide="home.next" className="card p-4">
        <button
          type="button"
          onClick={() => onNavigate("health")}
          className="w-full text-left flex items-center justify-between gap-3 cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <span className="icon-tile">
              <HeartPulse className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                {t.nextVaccinations}
              </h3>
              <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">
                {store.vaccines.length === 0
                  ? c.noVaccines
                  : dueVaccines.length > 0
                  ? t.pendingNote
                  : t.allDone}
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-faint)] group-hover:translate-x-0.5 transition-transform" />
        </button>

        {dueVaccines.length > 0 && (
          <div className="mt-4 space-y-2">
            {dueVaccines.slice(0, 3).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onNavigate("health")}
                className="w-full text-left flex items-center gap-3 rounded-2xl bg-[var(--bg-muted)] p-2.5 pr-3 ring-1 ring-inset ring-[var(--border-hairline)] hover:ring-[var(--border-strong)] transition cursor-pointer"
              >
                <DateChip date={v.date} lang={store.lang} tone="warning" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                    {translateVaccineName(v.vaccine, store.lang)}
                  </p>
                  <p className="text-[12px] text-[var(--ink-muted)] tabular">
                    {translateDose(v.dose, lang)} · {formatDisplayDate(v.date, store.lang)}
                  </p>
                </div>
                <span className="badge badge-warning">{t.dueWord}</span>
              </button>
            ))}
          </div>
        )}

        {calendarEvents.length > 0 && (
        <>
        <button
          type="button"
          onClick={handleAddToCalendar}
          data-guide="home.calendar"
          className="mt-4 w-full btn-tonal rounded-2xl h-12 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <CalendarPlus className="h-[18px] w-[18px]" />
          <span>{t.addToCalendar}</span>
          <span className="badge bg-white text-[var(--teal-700)] ring-1 ring-inset ring-[var(--teal-100)]">
            {calendarEvents.length}
          </span>
        </button>

        <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-subtle)]">
          {t.calendarHint}
        </p>
        </>
        )}
      </section>

      {/* Sections */}
      <section data-guide="home.sections" className="space-y-2.5">
        <h3 className="section-label">{t.sections}</h3>
        <div className="list-group">
          {[
            {
              tab: "health" as TabId,
              icon: Syringe,
              title: t.vaccinations,
              sub: `${doneCount} ${t.doneWord} · ${pendingCount} ${t.dueWord}`,
            },
            { tab: "meds" as TabId, icon: Pill, title: t.medicines, sub: t.medicinesDesc },
            {
              tab: "docs" as TabId,
              icon: FileText,
              title: t.documents,
              sub: store.documents.length > 0 ? String(store.documents.length) : c.noDocs,
            },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.tab}
                type="button"
                onClick={() => onNavigate(row.tab)}
                className="list-row cursor-pointer group"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="icon-tile">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[var(--ink-primary)]">
                      {row.title}
                    </p>
                    <p className="text-[13px] text-[var(--ink-muted)] truncate">{row.sub}</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-faint)] group-hover:translate-x-0.5 transition-transform" />
              </button>
            );
          })}
        </div>
      </section>

      <div className="space-y-2.5 pt-1">
        <ul className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 text-[12px] font-medium text-[var(--teal-700)]">
          {[
            { icon: Lock, label: c.trustEncrypted },
            { icon: WifiOff, label: c.trustOffline },
            { icon: EyeOff, label: c.trustNoAds },
          ].map(({ icon: Icon, label }) => (
            <li key={label} className="inline-flex items-center gap-1.5">
              <Icon className="h-3.5 w-3.5" />
              {label}
            </li>
          ))}
        </ul>
        <p className="px-4 text-center text-[12px] leading-relaxed text-[var(--ink-subtle)]">
          {t.disclaimer}
        </p>
      </div>
    </div>
  );
}
