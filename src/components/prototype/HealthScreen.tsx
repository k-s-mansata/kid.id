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
  translateAgeLabel,
  translateDose,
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

const COPY = {
  en: {
    updated: "Vaccination record updated",
    added: "Vaccination record added",
    deleteTitle: (v: string) => `Delete ${v}?`,
    deleteBody: (d: string) => `Delete this ${d} dose record? This can't be undone.`,
    delete: "Delete",
    deleted: "Vaccination record deleted",
    notRecognised: "No vaccines recognised. Try e.g. 'Pentaxim 12.05.2025' or 'MMR 2025-09-18'",
    selectOne: "Select at least one record to add",
    importedClinic: "Imported certificate",
    addedN: (n: number) => `Added ${n} vaccination ${n === 1 ? "record" : "records"}`,
    filled: (n: number, c: string) => `Filled ${n} doses from the ${c} schedule`,
    allListed: (c: string) => `All ${c} schedule doses are already listed`,
    pdfReady: "Vaccination card PDF prepared",
    choosePlaceholder: "Choose national schedule...",
    importTitle: "Import certificate",
    importSubtitle: "Paste certificate text or vaccine codes",
    twoWays: "Two ways",
    pasteA: "Paste text from a paper or clinic certificate (e.g.,",
    pasteB: ") or enter vaccine names and dates line by line.",
    pastePlaceholder: "Paste certificate text or code…",
    recognise: "Recognise",
    local: "Parsed locally on this device. Nothing is uploaded.",
    checkList: "Check the list. Tap a row to exclude it.",
    back: "Back",
    addN: (n: number) => `Add ${n} ${n === 1 ? "record" : "records"}`,
    edit: "Edit vaccination",
    add: "Add vaccination",
    vaccine: "Vaccine",
    dose: "Dose",
    date: "Date",
    dateHint: "Year-month-day, e.g. 2024-09-14",
    status: "Status",
    statuses: { done: "Done", due: "Due", skipped: "Skipped" },
    clinic: "Clinic",
    clinicPlaceholder: "Clinic or hospital name",
    batch: "Batch / lot",
    optional: "Optional",
    country: "Country",
    countryPlaceholder: "Where dose was given",
    save: "Save",
    showAllGaps: (n: number) => `Show all ${n} missing doses`,
    showFewer: "Show fewer",
    emptyTitle: "No doses recorded yet",
    emptyBody: "Import the clinic certificate, or add doses one by one. You can also fill planned doses from the national schedule above.",
  },
  ru: {
    updated: "Запись о прививке обновлена",
    added: "Запись о прививке добавлена",
    deleteTitle: (v: string) => `Удалить «${v}»?`,
    deleteBody: (d: string) => `Удалить запись (${d})? Это действие нельзя отменить.`,
    delete: "Удалить",
    deleted: "Запись о прививке удалена",
    notRecognised: "Прививки не распознаны. Например: «Пентаксим 12.05.2025» или «MMR 2025-09-18»",
    selectOne: "Выберите хотя бы одну запись",
    importedClinic: "Импорт из сертификата",
    addedN: (n: number) => `Добавлено записей: ${n}`,
    filled: (n: number, c: string) => `Добавлено доз из календаря (${c}): ${n}`,
    allListed: (c: string) => `Все дозы календаря (${c}) уже в списке`,
    pdfReady: "PDF прививочной карты готов",
    choosePlaceholder: "Выберите национальный календарь...",
    importTitle: "Импорт сертификата",
    importSubtitle: "Вставьте текст сертификата или коды вакцин",
    twoWays: "Два способа",
    pasteA: "Вставьте текст с бумажного или клинического сертификата (например,",
    pasteB: ") или введите названия вакцин и даты построчно.",
    pastePlaceholder: "Вставьте текст сертификата или код…",
    recognise: "Распознать",
    local: "Распознаётся на этом устройстве. Ничего не загружается.",
    checkList: "Проверьте список. Нажмите на строку, чтобы исключить её.",
    back: "Назад",
    addN: (n: number) => `Добавить (${n})`,
    edit: "Редактировать прививку",
    add: "Новая прививка",
    vaccine: "Вакцина",
    dose: "Доза",
    date: "Дата",
    dateHint: "Год-месяц-день, например 2024-09-14",
    status: "Статус",
    statuses: { done: "Сделано", due: "Предстоит", skipped: "Пропущено" },
    clinic: "Клиника",
    clinicPlaceholder: "Название клиники или больницы",
    batch: "Серия / партия",
    optional: "Необязательно",
    country: "Страна",
    countryPlaceholder: "Где сделана прививка",
    save: "Сохранить",
    showAllGaps: (n: number) => `Показать все пропущенные (${n})`,
    showFewer: "Свернуть",
    emptyTitle: "Пока нет ни одной записи",
    emptyBody: "Импортируйте сертификат из клиники или добавьте прививки по одной. Плановые дозы можно заполнить из национального календаря выше.",
  },
};

const GAPS_PREVIEW = 5;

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
  const c = COPY[store.lang];
  const lang = store.lang;
  const profile = store.profile!;

  const [showAllGaps, setShowAllGaps] = useState(false);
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
      showToast(c.updated, "success");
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
      showToast(c.added, "success");
    }
    setRecordModalOpen(false);
  };

  const handleDeleteRecord = async () => {
    if (!editingRecord) return;
    const confirmed = await showConfirm({
      title: c.deleteTitle(translateVaccineName(editingRecord.vaccine, lang)),
      description: c.deleteBody(translateDose(editingRecord.dose, lang)),
      confirmLabel: c.delete,
      destructive: true,
    });
    if (confirmed) {
      deleteVaccine(editingRecord.id);
      setRecordModalOpen(false);
      showToast(c.deleted, "info");
    }
  };

  const handleRecognise = () => {
    const parsed = parseCertificateText(importText);
    if (parsed.length === 0) {
      showToast(c.notRecognised, "warning");
      return;
    }
    setParsedRows(parsed);
    setImportStep(2);
  };

  const handleAddImported = () => {
    const toAdd = parsedRows.filter((r) => !r.excluded);
    if (toAdd.length === 0) {
      showToast(c.selectOne, "warning");
      return;
    }
    addVaccinesBatch(
      toAdd.map((r) => ({
        vaccine: r.vaccine,
        dose: r.dose,
        date: r.date,
        status: "done",
        clinic: c.importedClinic,
        batch: "",
        country: "",
      }))
    );
    setImportOpen(false);
    setImportStep(1);
    setImportText("");
    showToast(c.addedN(toAdd.length), "success");
  };

  const handleFillSchedule = () => {
    const added = fillFromSchedule(compareCountry);
    const countryName = getCountryShortName(compareCountry, lang);
    if (added > 0) {
      showToast(c.filled(added, countryName), "success");
    } else {
      showToast(c.allListed(countryName), "info");
    }
  };

  const handleSharePdf = () => {
    logActivity("Vaccination card PDF created");
    showToast(c.pdfReady, "success");
    setShowAllGaps(true); // the PDF lists every missing dose
    setTimeout(() => window.print(), 250);
  };

  const activeCountryMeta =
    COUNTRIES.find((c) => c.code === compareCountry) || COUNTRIES[0];
  const activeCountryShort = getCountryShortName(activeCountryMeta.code, lang);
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
          ].map((st) => (
            <div key={st.label} className="rounded-2xl bg-white/[0.06] ring-1 ring-inset ring-white/10 px-3 py-2.5">
              <p className="text-[24px] font-semibold leading-none text-white">{st.n}</p>
              <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-white/65">
                <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                {st.label}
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
              {getCountryShortName(compareCountry, lang)}
            </p>
          </div>
        </div>

        <CountrySelect
          placeholder={c.choosePlaceholder}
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
              {(showAllGaps ? gaps : gaps.slice(0, GAPS_PREVIEW)).map((g, i) => (
                <div
                  key={`${g.vaccine}-${g.dose}-${i}`}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AlertTriangle className="h-4 w-4 text-[var(--status-warning)] shrink-0" />
                    <span className="text-[13px] font-semibold text-[var(--ink-primary)] truncate">
                      {translateVaccineName(g.vaccine, store.lang)}
                      <span className="ml-1.5 font-normal text-[var(--ink-muted)]">{translateDose(g.dose, lang)}</span>
                    </span>
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-[var(--status-warning)]">
                    {translateAgeLabel(g.ageLabel, lang)} · {t.missingLabel}
                  </span>
                </div>
              ))}
            </div>
            {gaps.length > GAPS_PREVIEW && (
              <button
                type="button"
                onClick={() => setShowAllGaps((v) => !v)}
                className="no-print w-full btn-ghost rounded-xl h-10 text-[13px] font-semibold text-[var(--status-warning)] cursor-pointer"
              >
                {showAllGaps ? c.showFewer : c.showAllGaps(gaps.length)}
              </button>
            )}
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
                        {translateDose(v.dose, lang)} · {formatDisplayDate(v.date, store.lang)}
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
        {doneVaccines.length === 0 ? (
          <div className="no-print rounded-[var(--radius-xl)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-7 text-center space-y-4">
            <span className="icon-tile mx-auto h-12 w-12 rounded-2xl">
              <Syringe className="h-6 w-6" />
            </span>
            <div className="space-y-1.5">
              <p className="text-[15px] font-semibold text-[var(--ink-primary)]">{c.emptyTitle}</p>
              <p className="mx-auto max-w-xs text-[13px] leading-relaxed text-[var(--ink-muted)]">{c.emptyBody}</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setImportStep(1);
                  setImportOpen(true);
                }}
                className="btn-secondary rounded-2xl h-11 text-[13px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileUp className="h-4 w-4 text-[var(--teal-600)]" />
                <span>{t.importBtn}</span>
              </button>
              <button
                type="button"
                onClick={openAddModal}
                className="btn-primary rounded-2xl h-11 text-[13px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{t.addRecord}</span>
              </button>
            </div>
          </div>
        ) : (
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
                      {translateDose(v.dose, lang)}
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
        )}
      </section>

      {doneVaccines.length > 0 && (
        <button
          type="button"
          onClick={openAddModal}
          className="no-print w-full btn-primary rounded-2xl h-[52px] text-[15px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="h-[18px] w-[18px]" />
          <span>{t.addRecord}</span>
        </button>
      )}

      {/* Modal 2: Import Certificate */}
      <BottomSheet
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={c.importTitle}
        subtitle={c.importSubtitle}
      >
        {importStep === 1 ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[var(--bg-muted)] p-3.5 border border-[var(--border-hairline)] space-y-1">
              <p className="text-xs font-semibold text-[var(--ink-primary)]">
                {c.twoWays}
              </p>
              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                {c.pasteA}{" "}
                <span className="font-mono text-[var(--ink-primary)]">
                  Pentaxim 12.05.2025
                </span>
                {c.pasteB}
              </p>
            </div>
            <textarea
              rows={5}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={c.pastePlaceholder}
              className="field"
            />
            <button
              type="button"
              onClick={handleRecognise}
              className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
            >
              {c.recognise}
            </button>
            <p className="text-center text-[12px] text-[var(--ink-subtle)]">
              {c.local}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              {c.checkList}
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
                {c.back}
              </button>
              <button
                type="button"
                onClick={handleAddImported}
                className="flex-[2] btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
              >
                {c.addN(parsedRows.filter((r) => !r.excluded).length)}
              </button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Modal 3 & 4: Add / Edit Vaccination Record */}
      <BottomSheet
        open={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        title={editingRecord ? c.edit : c.add}
      >
        <form onSubmit={handleSaveRecord} className="space-y-5">
          <div>
            <label className="field-label">{c.vaccine}</label>
            <div className="flex flex-wrap gap-2">
              {VACCINE_OPTIONS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setFormVaccine(v)}
                  data-active={formVaccine === v}
                  className="chip"
                >
                  {translateVaccineName(v, lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="field-label">{c.dose}</label>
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
                label={c.date}
                value={formDate}
                onChange={setFormDate}
              />
              <p className="field-hint">
                {c.dateHint}
              </p>
            </div>
          </div>

          <div>
            <label className="field-label">{c.status}</label>
            <div className="segmented">
              {(
                [
                  { id: "done", label: c.statuses.done },
                  { id: "due", label: c.statuses.due },
                  { id: "skipped", label: c.statuses.skipped },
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
            <label className="field-label">{c.clinic}</label>
            <input
              type="text"
              value={formClinic}
              onChange={(e) => setFormClinic(e.target.value)}
              placeholder={c.clinicPlaceholder}
              className="field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="field-label">{c.batch}</label>
              <input
                type="text"
                value={formBatch}
                onChange={(e) => setFormBatch(e.target.value)}
                placeholder={c.optional}
                className="field tabular"
              />
            </div>
            <div>
              <CountrySelect
                label={c.country}
                placeholder={c.countryPlaceholder}
                value={formCountry}
                onChange={setFormCountry}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
          >
            {c.save}
          </button>

          {editingRecord && (
            <button
              type="button"
              onClick={handleDeleteRecord}
              className="w-full btn-danger-ghost rounded-2xl h-[52px] text-[15px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>{c.delete}</span>
            </button>
          )}
        </form>
      </BottomSheet>
    </div>
  );
}
