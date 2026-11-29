"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarPlus,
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
  translateVaccineName,
} from "@/lib/data";
import { UI_COPY } from "@/lib/i18n";
import { TabId } from "@/lib/types";
import { downloadFile, generateIcsCalendar } from "@/lib/crypto";
import { useToast } from "@/components/ui/ToastAndConfirm";
import { RouteFlagsBadge } from "@/components/ui/CountryBadge";

export function HomeScreen({
  onNavigate,
}: {
  onNavigate: (tab: TabId) => void;
}) {
  const { store, logActivity } = useKidId();
  const { showToast } = useToast();
  const t = UI_COPY[store.lang].home;
  const profile = store.profile!;

  const doneCount = store.vaccines.filter((v) => v.status === "done").length;
  const overdueVaccines = store.vaccines.filter((v) => v.status === "overdue");
  const dueVaccines = store.vaccines.filter((v) => v.status === "due");
  const pendingCount = overdueVaccines.length + dueVaccines.length;

  const calendarEvents = [
    ...overdueVaccines.map((v) => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return {
        title: `Book vaccination: ${v.vaccine} (${v.dose})`,
        date: tomorrow.toISOString().slice(0, 10),
      };
    }),
    ...dueVaccines.map((v) => ({
      title: `Vaccination: ${v.vaccine} (${v.dose})`,
      date: v.date,
    })),
  ];

  const handleAddToCalendar = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (calendarEvents.length === 0) {
      showToast("No pending reminders to export", "info");
      return;
    }
    const ics = generateIcsCalendar(calendarEvents);
    downloadFile("KIDID_reminders.ics", ics, "text/calendar;charset=utf-8");
    logActivity(`Reminders added to calendar · ${calendarEvents.length}`);
    showToast(
      `Downloaded KIDID_reminders.ics (${calendarEvents.length} events)`,
      "success"
    );
  };

  return (
    <div className="animate-screen-enter space-y-4 pb-6">
      {/* Brand Header */}
      <div className="flex items-center justify-between pt-1">
        <span className="font-editorial text-2xl font-medium text-[var(--ink-primary)]">
          KID.ID
        </span>
        <RouteFlagsBadge
          fromCode={profile.fromCountry}
          toCode={profile.currentCountry}
        />
      </div>

      {/* Child Summary Card */}
      <button
        type="button"
        onClick={() => onNavigate("profile")}
        className="w-full text-left flex items-center justify-between gap-4 rounded-3xl bg-[var(--bg-surface)] p-4 border border-[var(--border-hairline)] shadow-[var(--shadow-card)] hover:border-[var(--border-input)] transition-all cursor-pointer group"
      >
        <div className="flex items-center gap-3.5">
          {profile.photoDataUrl ? (
            <img
              src={profile.photoDataUrl}
              alt={profile.name}
              className="h-12 w-12 rounded-2xl object-cover border border-[var(--border-hairline)]"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl avatar-soft font-editorial text-xl font-medium">
              {profile.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              {profile.name}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)] mt-0.5">
              <span>{formatAge(profile.dob, store.lang)}</span>
              <span>·</span>
              <RouteFlagsBadge
                fromCode={profile.fromCountry}
                toCode={profile.currentCountry}
              />
            </div>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-[var(--ink-subtle)] group-hover:translate-x-0.5 transition-transform" />
      </button>

      {/* Emergency Card Banner */}
      <button
        type="button"
        onClick={() => onNavigate("sos")}
        className="w-full text-left flex items-center justify-between gap-4 rounded-3xl bg-[var(--bg-deep)] p-4 text-white shadow-[var(--shadow-card)] hover:bg-[var(--bg-deep-elevated)] transition-colors cursor-pointer group"
      >
        <div className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent-coral)] text-white">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">{t.emergencyCard}</p>
            <p className="text-xs text-[var(--ink-on-deep-muted)]">
              {store.emergencyCard.bloodType || "—"} ·{" "}
              {store.emergencyCard.allergies || "None known"}
            </p>
          </div>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white group-hover:bg-white/20 transition-colors">
          <QrCode className="h-4 w-4" />
        </span>
      </button>

      {/* Save a Backup Banner */}
      <button
        type="button"
        onClick={() => onNavigate("profile")}
        className="w-full text-left flex items-start gap-3.5 rounded-3xl bg-[var(--status-warning-bg)] p-4 border border-[var(--status-warning)]/20 hover:border-[var(--status-warning)]/40 transition-colors cursor-pointer"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--status-warning)]/15 text-[var(--status-warning)]">
          <HardDriveDownload className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            {t.saveBackup}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-muted)]">
            {t.saveBackupDesc}
          </p>
        </div>
      </button>

      {/* Overdue Warning Card (when overdue doses exist) */}
      {overdueVaccines.length > 0 && (
        <button
          type="button"
          onClick={() => onNavigate("health")}
          className="w-full text-left rounded-3xl bg-[var(--status-danger-bg)] p-4 border border-[var(--status-danger)]/20 hover:border-[var(--status-danger)]/40 transition-colors cursor-pointer space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--status-danger)]">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm font-semibold">
                {t.overdue} · {overdueVaccines.length}
              </span>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--status-danger)]" />
          </div>
          <div className="space-y-1.5">
            {overdueVaccines.slice(0, 3).map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between text-xs text-[var(--ink-primary)]"
              >
                <span className="font-medium truncate pr-2">
                  {translateVaccineName(v.vaccine, store.lang)} ({v.dose})
                </span>
                <span className="font-mono text-[11px] text-[var(--status-danger)] shrink-0">
                  {formatDisplayDate(v.date, store.lang)}
                </span>
              </div>
            ))}
          </div>
        </button>
      )}

      {/* Next Vaccinations Card */}
      <div className="rounded-3xl bg-[var(--bg-surface)] p-5 border border-[var(--border-hairline)] shadow-[var(--shadow-card)]">
        <button
          type="button"
          onClick={() => onNavigate("health")}
          className="w-full text-left flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <HeartPulse className="h-4 w-4 text-[var(--accent-primary)]" />
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {t.nextVaccinations}
            </h3>
          </div>
          <ArrowRight className="h-4 w-4 text-[var(--ink-subtle)]" />
        </button>

        <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
          {dueVaccines.length > 0 ? t.pendingNote : t.allDone}
        </p>

        {dueVaccines.length > 0 && (
          <div className="mt-3 space-y-2">
            {dueVaccines.slice(0, 3).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onNavigate("health")}
                className="w-full text-left flex items-center justify-between rounded-2xl bg-[var(--bg-paper)] px-3.5 py-2.5 border border-[var(--border-hairline)] hover:border-[var(--border-input)] cursor-pointer"
              >
                <div>
                  <p className="text-xs font-semibold text-[var(--ink-primary)]">
                    {translateVaccineName(v.vaccine, store.lang)}
                  </p>
                  <p className="text-[11px] font-mono text-[var(--ink-muted)]">
                    {v.dose} · {formatDisplayDate(v.date, store.lang)} · schedule
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={handleAddToCalendar}
          className="mt-3.5 w-full btn-secondary rounded-2xl py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <CalendarPlus className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>
            {t.addToCalendar} ({calendarEvents.length})
          </span>
        </button>

        <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--ink-subtle)]">
          {t.calendarHint}
        </p>
      </div>

      {/* Sections Shortcuts */}
      <div className="space-y-2.5">
        <h3 className="px-1 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          {t.sections}
        </h3>
        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("health")}
            className="flex items-center justify-between rounded-2xl bg-[var(--bg-surface)] p-4 border border-[var(--border-hairline)] shadow-xs hover:border-[var(--accent-primary)]/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                <Syringe className="h-4 w-4" />
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  {t.vaccinations}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {doneCount} {t.doneWord} · {pendingCount} {t.dueWord}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--ink-subtle)]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate("meds")}
            className="flex items-center justify-between rounded-2xl bg-[var(--bg-surface)] p-4 border border-[var(--border-hairline)] shadow-xs hover:border-[var(--accent-primary)]/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                <Pill className="h-4 w-4" />
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  {t.medicines}
                </p>
                <p className="text-xs text-[var(--ink-muted)] line-clamp-1">
                  {t.medicinesDesc}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--ink-subtle)]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate("docs")}
            className="flex items-center justify-between rounded-2xl bg-[var(--bg-surface)] p-4 border border-[var(--border-hairline)] shadow-xs hover:border-[var(--accent-primary)]/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                <FileText className="h-4 w-4" />
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  {t.documents}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {store.documents.length}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--ink-subtle)]" />
          </button>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="pt-2 text-center text-[11px] leading-relaxed text-[var(--ink-subtle)]">
        {t.disclaimer}
      </p>
    </div>
  );
}
