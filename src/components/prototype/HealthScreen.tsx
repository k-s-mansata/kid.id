"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  FileDown,
  FileUp,
  Plus,
  FileCheck,
  Trash2,
} from "lucide-react";
import { useKidId } from "@/context/KidIdContext";
import {
  COUNTRIES,
  NATIONAL_SCHEDULES,
  VACCINE_OPTIONS,
  formatDisplayDate,
  getAgeMonths,
  normalizeVaccineKey,
  parseCertificateText,
  translateVaccineName,
} from "@/lib/data";
import { UI_COPY } from "@/lib/i18n";
import { CountryCode, VaccineRecord, VaccineStatus } from "@/lib/types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CountrySelect } from "@/components/ui/CountrySelect";
import { DatePicker } from "@/components/ui/DatePicker";
import { getCountryShortName } from "@/lib/countries";
import { useToast } from "@/components/ui/ToastAndConfirm";

export function HealthScreen() {
  const {
    store,
    addVaccine,
    addVaccinesBatch,
    updateVaccine,
    deleteVaccine,
    fillFromSchedule,
    logActivity,
  } = useKidId();
  const { showToast, showConfirm } = useToast();
  const t = UI_COPY[store.lang].health;
  const profile = store.profile!;

  const [compareCountry, setCompareCountry] = useState<CountryCode>(
    profile.currentCountry || "AE"
  );

  // Modals
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importStep, setImportStep] = useState<1 | 2>(1);
  const [parsedRows, setParsedRows] = useState<
    Array<{ id: string; vaccine: string; dose: string; date: string; excluded?: boolean }>
  >([]);

  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<VaccineRecord | null>(null);

  // Record Form State
  const [formVaccine, setFormVaccine] = useState(VACCINE_OPTIONS[0]);
  const [formDose, setFormDose] = useState("1st");
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formStatus, setFormStatus] = useState<VaccineStatus>("done");
  const [formClinic, setFormClinic] = useState("");
  const [formBatch, setFormBatch] = useState("");
  const [formCountry, setFormCountry] = useState("");

  const doneVaccines = useMemo(
    () => store.vaccines.filter((v) => v.status === "done"),
    [store.vaccines]
  );
  const nextVaccines = useMemo(
    () =>
      store.vaccines.filter((v) => v.status === "due" || v.status === "overdue"),
    [store.vaccines]
  );

  const dueCount = store.vaccines.filter((v) => v.status === "due").length;
  const overdueCount = store.vaccines.filter((v) => v.status === "overdue").length;

  // Gap analysis against selected country up to child's current age
  const gaps = useMemo(() => {
    const ageMonths = getAgeMonths(profile.dob);
    const schedule = NATIONAL_SCHEDULES[compareCountry] || [];
    return schedule.filter((s) => {
      if (s.dueMonths > ageMonths) return false;
      const sKey = normalizeVaccineKey(s.vaccine);
      return !doneVaccines.some(
        (v) =>
          normalizeVaccineKey(v.vaccine) === sKey &&
          v.dose.toLowerCase() === s.dose.toLowerCase()
      );
    });
  }, [compareCountry, doneVaccines, profile.dob]);

  const openAddModal = () => {
    setEditingRecord(null);
    setFormVaccine(VACCINE_OPTIONS[0]);
    setFormDose("1st");
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormStatus("done");
    setFormClinic("");
    setFormBatch("");
    setFormCountry("");
    setRecordModalOpen(true);
  };

  const openEditModal = (rec: VaccineRecord) => {
    setEditingRecord(rec);
    // Match canonical VACCINE_OPTIONS pill if possible
    const matched =
      VACCINE_OPTIONS.find(
        (opt) => normalizeVaccineKey(opt) === normalizeVaccineKey(rec.vaccine)
      ) || rec.vaccine;
    setFormVaccine(matched);
    setFormDose(rec.dose);
    setFormDate(rec.date);
    setFormStatus(rec.status);
    setFormClinic(rec.clinic);
    setFormBatch(rec.batch);
    setFormCountry(rec.country);
    setRecordModalOpen(true);
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRecord) {
      updateVaccine(editingRecord.id, {
        vaccine: formVaccine,
        dose: formDose.trim() || "1st",
        date: formDate,
        status: formStatus,
        clinic: formClinic.trim(),
        batch: formBatch.trim(),
        country: formCountry.trim(),
      });
      showToast("Vaccination record updated", "success");
    } else {
      addVaccine({
        vaccine: formVaccine,
        dose: formDose.trim() || "1st",
        date: formDate,
        status: formStatus,
        clinic: formClinic.trim(),
        batch: formBatch.trim(),
        country: formCountry.trim(),
      });
      showToast("Vaccination record added", "success");
    }
    setRecordModalOpen(false);
  };

  const handleDeleteRecord = async () => {
    if (!editingRecord) return;
    const confirmed = await showConfirm({
      title: `Delete ${editingRecord.vaccine}?`,
      description: `Are you sure you want to delete this ${editingRecord.dose} dose record? This action cannot be undone.`,
      confirmLabel: "Delete",
      destructive: true,
    });
    if (confirmed) {
      deleteVaccine(editingRecord.id);
      setRecordModalOpen(false);
      showToast("Vaccination record deleted", "info");
    }
  };

  const handleRecognise = () => {
    const parsed = parseCertificateText(importText);
    if (parsed.length === 0) {
      showToast(
        "No vaccines recognised. Try e.g. 'Pentaxim 12.05.2025' or 'MMR 2025-09-18'",
        "warning"
      );
      return;
    }
    setParsedRows(parsed);
    setImportStep(2);
  };

  const handleAddImported = () => {
    const toAdd = parsedRows.filter((r) => !r.excluded);
    if (toAdd.length === 0) {
      showToast("Select at least one record to add", "warning");
      return;
    }
    addVaccinesBatch(
      toAdd.map((r) => ({
        vaccine: r.vaccine,
        dose: r.dose,
        date: r.date,
        status: "done",
        clinic: "Imported certificate",
        batch: "",
        country: "",
      }))
    );
    setImportOpen(false);
    setImportStep(1);
    setImportText("");
    showToast(`Added ${toAdd.length} vaccination records`, "success");
  };

  const handleFillSchedule = () => {
    const added = fillFromSchedule(compareCountry);
    const countryName =
      COUNTRIES.find((c) => c.code === compareCountry)?.short || compareCountry;
    if (added > 0) {
      showToast(`Filled ${added} doses from ${countryName} schedule`, "success");
    } else {
      showToast(`All ${countryName} schedule doses are already listed`, "info");
    }
  };

  const handleSharePdf = () => {
    logActivity("Vaccination card PDF created");
    showToast("Vaccination card PDF prepared", "success");
    setTimeout(() => window.print(), 250);
  };

  const activeCountryMeta =
    COUNTRIES.find((c) => c.code === compareCountry) || COUNTRIES[0];
  const activeCountryShort = activeCountryMeta.short;
  const activeCountryName =
    store.lang === "ru" ? activeCountryMeta.nameRu : activeCountryMeta.name;

  return (
    <div className="animate-screen-enter space-y-5 pb-8">
      <div className="flex items-center justify-between pt-1">
        <h1 className="font-editorial text-2xl font-medium text-[var(--ink-primary)]">
          {t.heading}
        </h1>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.addRecord}</span>
        </button>
      </div>

      {/* Light Elegant Vaccination Card */}
      <div className="rounded-3xl bg-gradient-to-br from-white via-[var(--bg-paper)] to-[var(--accent-soft)]/40 p-5 text-[var(--ink-primary)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-primary)] border border-[var(--accent-primary)]/20">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
            {t.cardLabel}
          </span>
          <span className="text-xs font-mono text-[var(--ink-subtle)]">
            ID: {profile.name.slice(0, 3).toUpperCase()}-{(profile.dob || "").replace(/-/g, "").slice(2)}
          </span>
        </div>

        <h2 className="mt-2.5 font-editorial text-2xl font-medium text-[var(--ink-primary)]">
          {profile.fullName || profile.name}
        </h2>
        <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
          {formatDisplayDate(profile.dob, store.lang)}
          {profile.placeOfBirth ? ` · ${profile.placeOfBirth}` : ""}
        </p>

        {/* Counters */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white p-3 border border-[var(--border-hairline)] shadow-xs">
            <p className="font-mono text-xl font-semibold text-[var(--status-success)]">{doneVaccines.length}</p>
            <p className="text-[11px] font-medium text-[var(--ink-muted)]">{t.done}</p>
          </div>
          <div className="rounded-2xl bg-white p-3 border border-[var(--border-hairline)] shadow-xs">
            <p className="font-mono text-xl font-semibold text-[var(--status-warning)]">{dueCount}</p>
            <p className="text-[11px] font-medium text-[var(--ink-muted)]">{t.due}</p>
          </div>
          <div className="rounded-2xl bg-white p-3 border border-[var(--border-hairline)] shadow-xs">
            <p className="font-mono text-xl font-semibold text-[var(--status-danger)]">{overdueCount}</p>
            <p className="text-[11px] font-medium text-[var(--ink-muted)]">
              {t.overdue}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={() => {
              setImportStep(1);
              setImportOpen(true);
            }}
            className="flex-1 btn-secondary rounded-xl py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FileUp className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{t.importBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleSharePdf}
            className="flex-1 btn-primary rounded-xl py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>{t.sharePdf}</span>
          </button>
        </div>
      </div>

      {/* Compare with national schedule */}
      <div className="rounded-3xl bg-[var(--bg-surface)] p-5 border border-[var(--border-hairline)] shadow-[var(--shadow-card)] space-y-3.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            {t.compareWith}
          </p>
          <span className="text-[11px] font-medium text-[var(--ink-subtle)]">
            Active: <span className="font-semibold text-[var(--ink-primary)]">{getCountryShortName(compareCountry)}</span>
          </span>
        </div>

        <CountrySelect
          placeholder="Choose national schedule..."
          value={compareCountry}
          onChange={(code) => setCompareCountry(code as CountryCode)}
        />

        {gaps.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-2xl bg-[var(--status-success-bg)] p-3.5 text-xs font-medium text-[var(--status-success)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{t.noGaps(activeCountryName)}</span>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--ink-body)]">
              {t.expectsHeader(activeCountryName)}
            </p>
            {gaps.map((g, i) => (
              <div
                key={`${g.vaccine}-${g.dose}-${i}`}
                className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--status-warning-bg)] px-3.5 py-2.5 border border-[var(--status-warning)]/15"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <AlertTriangle className="h-3.5 w-3.5 text-[var(--status-warning)] shrink-0" />
                  <span className="text-xs font-medium text-[var(--ink-primary)] truncate">
                    {translateVaccineName(g.vaccine, store.lang)} {g.dose}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[var(--status-warning)] shrink-0">
                  {g.ageLabel} · {t.missingLabel}
                </span>
              </div>
            ))}
          </div>
        )}

        <p className="text-[11px] text-[var(--ink-subtle)]">
          {t.pediatricianNote}
        </p>

        <button
          type="button"
          onClick={handleFillSchedule}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--border-hairline)] transition-colors cursor-pointer"
        >
          <FileCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span>
            {t.fillFromSchedule} · {activeCountryShort}
          </span>
        </button>
      </div>

      {/* Next / Due / Overdue Vaccinations */}
      {nextVaccines.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="px-1 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            {t.nextVaccinations} ({nextVaccines.length})
          </h3>
          <div className="space-y-2">
            {nextVaccines.map((v) => {
              const isOverdue = v.status === "overdue";
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => openEditModal(v)}
                  className="w-full text-left flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface)] p-3.5 border border-[var(--border-hairline)] hover:border-[var(--border-input)] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        isOverdue
                          ? "bg-[var(--status-danger-bg)] text-[var(--status-danger)]"
                          : "bg-[var(--status-warning-bg)] text-[var(--status-warning)]"
                      }`}
                    >
                      <CalendarClock className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        {translateVaccineName(v.vaccine, store.lang)}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {v.dose} · {formatDisplayDate(v.date, store.lang)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      isOverdue
                        ? "bg-[var(--status-danger-bg)] text-[var(--status-danger)]"
                        : "bg-[var(--status-warning-bg)] text-[var(--status-warning)]"
                    }`}
                  >
                    {isOverdue ? t.overdue : t.due}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Recorded Doses */}
      <div className="space-y-2.5">
        <h3 className="px-1 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          {t.recordedDoses} ({doneVaccines.length})
        </h3>
        <div className="space-y-2">
          {doneVaccines.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => openEditModal(v)}
              className="w-full text-left flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface)] p-3.5 border border-[var(--border-hairline)] hover:border-[var(--accent-primary)]/40 transition-colors cursor-pointer"
            >
              <div>
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  {translateVaccineName(v.vaccine, store.lang)}{" "}
                  <span className="font-mono text-xs font-normal text-[var(--ink-muted)]">
                    · {v.dose}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                  {formatDisplayDate(v.date, store.lang)}
                  {v.clinic ? ` · ${v.clinic}` : ""}
                </p>
              </div>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--status-success-bg)] text-[var(--status-success)]">
                <Check className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Add Record Button */}
      <button
        type="button"
        onClick={openAddModal}
        className="w-full btn-primary rounded-2xl py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>{t.addRecord}</span>
      </button>

      {/* Modal 2: Import Certificate */}
      <BottomSheet
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import certificate"
        subtitle="Paste certificate text or vaccine codes"
      >
        {importStep === 1 ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[var(--bg-paper)] p-3.5 border border-[var(--border-hairline)] space-y-1">
              <p className="text-xs font-semibold text-[var(--ink-primary)]">
                Two ways
              </p>
              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                Paste text from a paper or clinic certificate (e.g.,{" "}
                <span className="font-mono text-[var(--ink-primary)]">
                  Pentaxim 12.05.2025
                </span>
                ) or enter vaccine names and dates line by line.
              </p>
            </div>
            <textarea
              rows={5}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste certificate text or code…"
              className="w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-paper)] p-3.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={handleRecognise}
              className="w-full rounded-2xl bg-[var(--accent-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
            >
              Recognise
            </button>
            <p className="text-center text-[11px] text-[var(--ink-subtle)]">
              Parsed locally in your browser. Nothing is uploaded.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              Check the list. Tap a row to exclude it.
            </p>
            <div className="space-y-2">
              {parsedRows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() =>
                    setParsedRows((prev) =>
                      prev.map((r) =>
                        r.id === row.id ? { ...r, excluded: !r.excluded } : r
                      )
                    )
                  }
                  className={`w-full text-left flex items-center justify-between rounded-2xl p-3.5 border transition-all cursor-pointer ${
                    row.excluded
                      ? "bg-[var(--bg-paper)] border-[var(--border-hairline)] opacity-50 line-through"
                      : "bg-[var(--accent-soft)] border-[var(--accent-primary)]/30"
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      {translateVaccineName(row.vaccine, store.lang)}
                    </p>
                    <p className="text-xs font-mono text-[var(--ink-muted)]">
                      {formatDisplayDate(row.date, store.lang)}
                    </p>
                  </div>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full ${
                      row.excluded
                        ? "bg-[var(--bg-subtle)] text-[var(--ink-subtle)]"
                        : "bg-[var(--accent-primary)] text-white"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setImportStep(1)}
                className="flex-1 rounded-2xl bg-[var(--bg-subtle)] px-4 py-3 text-sm font-medium text-[var(--ink-body)] hover:bg-[var(--border-hairline)] cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleAddImported}
                className="flex-[2] rounded-2xl bg-[var(--accent-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] cursor-pointer"
              >
                Add {parsedRows.filter((r) => !r.excluded).length} records
              </button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Modal 3 & 4: Add / Edit Vaccination Record */}
      <BottomSheet
        open={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        title={editingRecord ? "Edit" : "Vaccinations"}
      >
        <form onSubmit={handleSaveRecord} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-2">
              Vaccinations
            </label>
            <div className="flex flex-wrap gap-1.5">
              {VACCINE_OPTIONS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setFormVaccine(v)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer border ${
                    formVaccine === v
                      ? "bg-[var(--bg-deep)] text-white border-[var(--bg-deep)]"
                      : "bg-[var(--bg-paper)] text-[var(--ink-body)] border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Dose
              </label>
              <input
                type="text"
                value={formDose}
                onChange={(e) => setFormDose(e.target.value)}
                placeholder="1st / 2nd / booster"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <DatePicker
                label="Date"
                value={formDate}
                onChange={setFormDate}
                placeholder="YYYY-MM-DD"
              />
              <p className="mt-1 text-[10px] text-[var(--ink-subtle)]">
                Year-month-day, e.g. 2024-09-14
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "done", label: "Done" },
                  { id: "due", label: "Due" },
                  { id: "skipped", label: "Skipped" },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setFormStatus(st.id)}
                  className={`rounded-xl py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                    formStatus === st.id
                      ? "bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]"
                      : "bg-[var(--bg-paper)] text-[var(--ink-body)] border-[var(--border-hairline)]"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Clinic
            </label>
            <input
              type="text"
              value={formClinic}
              onChange={(e) => setFormClinic(e.target.value)}
              placeholder="Clinic or hospital name"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Batch / lot
              </label>
              <input
                type="text"
                value={formBatch}
                onChange={(e) => setFormBatch(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm font-mono focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <CountrySelect
                label="Country"
                placeholder="Where dose was given"
                value={formCountry}
                onChange={setFormCountry}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full btn-primary rounded-2xl py-3 text-sm font-semibold cursor-pointer"
          >
            Save
          </button>

          {editingRecord && (
            <button
              type="button"
              onClick={handleDeleteRecord}
              className="w-full btn-coral rounded-2xl py-3 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete</span>
            </button>
          )}
        </form>
      </BottomSheet>
    </div>
  );
}
