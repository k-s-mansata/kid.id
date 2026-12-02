"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Globe2,
  Syringe,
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
import { DateChip, ScreenHeader } from "@/components/ui/Screen";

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

  const totalTracked = doneVaccines.length + dueCount + overdueCount;
  const pct = (n: number) => (totalTracked ? (n / totalTracked) * 100 : 0);

  return (
    <div className="stagger space-y-5">
      <ScreenHeader
        title={t.heading}
        action={
          <button
            type="button"
            onClick={openAddModal}
            data-guide="health.add"
            className="btn-primary inline-flex items-center gap-1.5 rounded-full h-10 pl-3 pr-4 text-[13px] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addRecord}</span>
          </button>
        }
      />

      {/* Vaccination card */}
      <div data-guide="health.card" className="card-deep card-sheen p-5">
        <div className="relative flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 ring-1 ring-inset ring-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-white/90">
            <Syringe className="h-3.5 w-3.5" />
            {t.cardLabel}
          </span>
          <span className="font-mono text-[12px] text-white/55 tracking-wide">
            {profile.name.slice(0, 3).toUpperCase()}-{(profile.dob || "").replace(/-/g, "").slice(2)}
          </span>
        </div>

        <h2 className="relative mt-4 font-editorial text-[26px] leading-tight font-semibold text-white">
          {profile.fullName || profile.name}
        </h2>
        <p className="relative mt-1 text-[13px] text-[var(--ink-on-deep-muted)]">
          {formatDisplayDate(profile.dob, store.lang)}
          {profile.placeOfBirth ? ` · ${profile.placeOfBirth}` : ""}
        </p>

        {/* Stacked progress */}
        {totalTracked > 0 && (
          <div className="relative mt-5 flex h-2 w-full overflow-hidden rounded-full bg-white/10 gap-0.5">
            <div className="h-full bg-[#5fd3a0]" style={{ width: `${pct(doneVaccines.length)}%` }} />
            <div className="h-full bg-[#ffc677]" style={{ width: `${pct(dueCount)}%` }} />
            <div className="h-full bg-[#ff8a75]" style={{ width: `${pct(overdueCount)}%` }} />
          </div>
        )}

        <div className="relative mt-4 grid grid-cols-3 gap-2">
          {[
            { n: doneVaccines.length, label: t.done, dot: "bg-[#5fd3a0]" },
            { n: dueCount, label: t.due, dot: "bg-[#ffc677]" },
            { n: overdueCount, label: t.overdue, dot: "bg-[#ff8a75]" },
          ].map((c) => (
            <div key={c.label} className="rounded-2xl bg-white/[0.06] ring-1 ring-inset ring-white/10 px-3 py-2.5">
              <p className="text-[24px] font-semibold leading-none text-white">{c.n}</p>
              <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-white/65">
                <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
                {c.label}
              </p>
            </div>
          ))}
        </div>

        <div className="no-print relative mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setImportStep(1);
              setImportOpen(true);
            }}
            data-guide="health.import"
            className="h-11 rounded-xl bg-white/10 ring-1 ring-inset ring-white/15 text-[13px] font-semibold text-white inline-flex items-center justify-center gap-2 hover:bg-white/15 active:scale-[0.98] transition cursor-pointer"
          >
            <FileUp className="h-4 w-4" />
            <span>{t.importBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleSharePdf}
            data-guide="health.pdf"
            className="h-11 rounded-xl bg-white text-[13px] font-semibold text-[var(--teal-800)] inline-flex items-center justify-center gap-2 hover:bg-[var(--teal-25)] active:scale-[0.98] transition cursor-pointer"
          >
            <FileDown className="h-4 w-4" />
            <span>{t.sharePdf}</span>
          </button>
        </div>
      </div>

      {/* Compare with national schedule */}
      <section data-guide="health.compare" className="card p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="icon-tile">
            <Globe2 className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[15px] font-semibold text-[var(--ink-primary)]">{t.compareWith}</p>
            <p className="text-[13px] text-[var(--ink-muted)]">
              {getCountryShortName(compareCountry)}
            </p>
          </div>
        </div>

        <CountrySelect
          placeholder="Choose national schedule..."
          value={compareCountry}
          onChange={(code) => setCompareCountry(code as CountryCode)}
        />

        {gaps.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl bg-[var(--status-success-bg)] p-3.5 text-[13px] font-semibold text-[var(--status-success)]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{t.noGaps(activeCountryName)}</span>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-[13px] leading-snug font-medium text-[var(--ink-body)]">
              {t.expectsHeader(activeCountryName)}
            </p>
            <div className="rounded-2xl ring-1 ring-inset ring-[var(--status-warning)]/15 bg-[var(--status-warning-bg)] divide-y divide-[var(--status-warning)]/10 overflow-hidden">
              {gaps.map((g, i) => (
                <div
                  key={`${g.vaccine}-${g.dose}-${i}`}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AlertTriangle className="h-4 w-4 text-[var(--status-warning)] shrink-0" />
                    <span className="text-[13px] font-semibold text-[var(--ink-primary)] truncate">
                      {translateVaccineName(g.vaccine, store.lang)}
                      <span className="ml-1.5 font-normal text-[var(--ink-muted)]">{g.dose}</span>
                    </span>
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-[var(--status-warning)]">
                    {g.ageLabel} · {t.missingLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-[12px] leading-relaxed text-[var(--ink-subtle)]">{t.pediatricianNote}</p>

        <button
          type="button"
          onClick={handleFillSchedule}
          data-guide="health.fill"
          className="no-print w-full btn-tonal rounded-2xl h-12 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <FileCheck className="h-[18px] w-[18px]" />
          <span>
            {t.fillFromSchedule} · {activeCountryShort}
          </span>
        </button>
      </section>

      {/* Next / due / overdue */}
      {nextVaccines.length > 0 && (
        <section data-guide="health.next" className="space-y-2.5">
          <h3 className="section-label flex items-center gap-2">
            {t.nextVaccinations}
            <span className="badge badge-warning">{nextVaccines.length}</span>
          </h3>
          <div className="list-group">
            {nextVaccines.map((v) => {
              const isOverdue = v.status === "overdue";
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => openEditModal(v)}
                  className="list-row cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <DateChip date={v.date} lang={store.lang} tone={isOverdue ? "danger" : "warning"} />
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-[var(--ink-primary)]">
                        {translateVaccineName(v.vaccine, store.lang)}
                      </p>
                      <p className="text-[13px] text-[var(--ink-muted)]">
                        {v.dose} · {formatDisplayDate(v.date, store.lang)}
                      </p>
                    </div>
                  </div>
                  <span className={`badge ${isOverdue ? "badge-danger" : "badge-warning"}`}>
                    {isOverdue ? t.overdue : t.due}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Recorded doses */}
      <section data-guide="health.recorded" className="space-y-2.5">
        <h3 className="section-label flex items-center gap-2">
          {t.recordedDoses}
          <span className="badge badge-success">{doneVaccines.length}</span>
        </h3>
        <div className="list-group">
          {doneVaccines.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => openEditModal(v)}
              className="list-row cursor-pointer"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="icon-tile icon-tile-success icon-tile-sm rounded-full">
                  <Check className="h-4 w-4" strokeWidth={2.75} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-[var(--ink-primary)]">
                    {translateVaccineName(v.vaccine, store.lang)}
                    <span className="ml-1.5 text-[13px] font-medium text-[var(--ink-subtle)]">
                      {v.dose}
                    </span>
                  </p>
                  <p className="truncate text-[13px] text-[var(--ink-muted)]">
                    {formatDisplayDate(v.date, store.lang)}
                    {v.clinic ? ` · ${v.clinic}` : ""}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-faint)]" />
            </button>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={openAddModal}
        className="no-print w-full btn-primary rounded-2xl h-[52px] text-[15px] inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Plus className="h-[18px] w-[18px]" />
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
            <div className="rounded-2xl bg-[var(--bg-muted)] p-3.5 border border-[var(--border-hairline)] space-y-1">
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
              className="field"
            />
            <button
              type="button"
              onClick={handleRecognise}
              className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
            >
              Recognise
            </button>
            <p className="text-center text-[12px] text-[var(--ink-subtle)]">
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
                className="flex-1 btn-secondary rounded-2xl h-[52px] text-[15px] cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleAddImported}
                className="flex-[2] btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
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
        <form onSubmit={handleSaveRecord} className="space-y-5">
          <div>
            <label className="field-label">
              Vaccinations
            </label>
            <div className="flex flex-wrap gap-2">
              {VACCINE_OPTIONS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setFormVaccine(v)}
                  data-active={formVaccine === v}
                  className="chip"
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="field-label">
                Dose
              </label>
              <input
                type="text"
                value={formDose}
                onChange={(e) => setFormDose(e.target.value)}
                placeholder="1st / 2nd / booster"
                className="field"
              />
            </div>
            <div>
              <DatePicker
                label="Date"
                value={formDate}
                onChange={setFormDate}
                placeholder="YYYY-MM-DD"
              />
              <p className="field-hint">
                Year-month-day, e.g. 2024-09-14
              </p>
            </div>
          </div>

          <div>
            <label className="field-label">
              Status
            </label>
            <div className="segmented">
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
                  data-active={formStatus === st.id}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="field-label">
              Clinic
            </label>
            <input
              type="text"
              value={formClinic}
              onChange={(e) => setFormClinic(e.target.value)}
              placeholder="Clinic or hospital name"
              className="field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="field-label">
                Batch / lot
              </label>
              <input
                type="text"
                value={formBatch}
                onChange={(e) => setFormBatch(e.target.value)}
                placeholder="Optional"
                className="field tabular"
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
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
          >
            Save
          </button>

          {editingRecord && (
            <button
              type="button"
              onClick={handleDeleteRecord}
              className="w-full btn-danger-ghost rounded-2xl h-[52px] text-[15px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
