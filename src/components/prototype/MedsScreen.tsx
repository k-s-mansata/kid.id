"use client";

import React, { useMemo, useState } from "react";
import { FlaskConical, Info, Pill, Plus, Search } from "lucide-react";
import { useKidId } from "@/context/KidIdContext";
import { COUNTRIES, localizeMedicine } from "@/lib/data";
import { UI_COPY } from "@/lib/i18n";
import { CountryCode } from "@/lib/types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CountrySelect } from "@/components/ui/CountrySelect";
import { FlagIcon, getCountryShortName } from "@/lib/countries";
import { useToast } from "@/components/ui/ToastAndConfirm";
import { ScreenHeader } from "@/components/ui/Screen";

const COPY = {
  en: {
    compareIn: "Compare equivalents in",
    selectCountry: "Select country for equivalents...",
    noMatches: (q: string) => `No matches for “${q}”`,
    category: { OTC: "OTC", Rx: "Rx", formula: "Formula" },
    enterName: "Please enter a medicine name",
    general: "General",
    added: "Medicine added",
    addTitle: "Add medicine",
    atHome: "Name at home",
    homePlaceholder: "Нурофен детский",
    purpose: "Purpose",
    purposePlaceholder: "Fever & pain",
    ingredient: "Active ingredient",
    ingredientPlaceholder: "ibuprofen 100 mg/5 ml",
    namesPlaceholder: "Names, comma-separated",
    save: "Save",
  },
  ru: {
    compareIn: "Аналоги в стране",
    selectCountry: "Выберите страну для аналогов...",
    noMatches: (q: string) => `Ничего не найдено по запросу «${q}»`,
    category: { OTC: "Без рецепта", Rx: "По рецепту", formula: "Смесь" },
    enterName: "Введите название лекарства",
    general: "Общее",
    added: "Лекарство добавлено",
    addTitle: "Новое лекарство",
    atHome: "Название дома",
    homePlaceholder: "Нурофен детский",
    purpose: "Назначение",
    purposePlaceholder: "Жар и боль",
    ingredient: "Действующее вещество",
    ingredientPlaceholder: "ибупрофен 100 мг/5 мл",
    namesPlaceholder: "Названия через запятую",
    save: "Сохранить",
  },
};

const EQ_COUNTRIES = ["AE", "RU", "GB", "US", "DE"] as const;

export function MedsScreen() {
  const { store, addMedicine } = useKidId();
  const { showToast } = useToast();
  const t = UI_COPY[store.lang].meds;
  const c = COPY[store.lang];
  const lang = store.lang;

  const [country, setCountry] = useState<CountryCode>(
    store.profile?.currentCountry || "AE"
  );
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const [homeName, setHomeName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [ingredient, setIngredient] = useState("");
  const [eqAE, setEqAE] = useState("");
  const [eqRU, setEqRU] = useState("");
  const [eqGB, setEqGB] = useState("");
  const [eqUS, setEqUS] = useState("");
  const [eqDE, setEqDE] = useState("");

  const medicines = useMemo(
    () => store.medicines.map((m) => localizeMedicine(m, lang)),
    [store.medicines, lang]
  );

  const filteredMeds = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter((m) => {
      const inHome = m.homeName.toLowerCase().includes(q);
      const inIng = m.ingredient.toLowerCase().includes(q);
      const inPurpose = m.purpose.toLowerCase().includes(q);
      const inEq = Object.values(m.equivalents)
        .flat()
        .some((e) => e.toLowerCase().includes(q));
      return inHome || inIng || inPurpose || inEq;
    });
  }, [query, medicines]);

  const splitComma = (val: string) =>
    val
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeName.trim()) {
      showToast(c.enterName, "warning");
      return;
    }
    addMedicine({
      homeName: homeName.trim(),
      purpose: purpose.trim() || c.general,
      ingredient: ingredient.trim() || "—",
      category: "OTC",
      equivalents: {
        AE: splitComma(eqAE),
        RU: splitComma(eqRU),
        GB: splitComma(eqGB),
        US: splitComma(eqUS),
        DE: splitComma(eqDE),
      },
    });
    setHomeName("");
    setPurpose("");
    setIngredient("");
    setEqAE("");
    setEqRU("");
    setEqGB("");
    setEqUS("");
    setEqDE("");
    setAddOpen(false);
    showToast(c.added, "success");
  };

  const countryMeta = COUNTRIES.find((c) => c.code === country);
  const countryLabel =
    store.lang === "ru"
      ? countryMeta?.nameRu || country
      : countryMeta?.name || country;

  return (
    <div className="stagger space-y-4">
      <ScreenHeader
        title={t.heading}
        subtitle={t.subtitle}
        action={
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            data-guide="meds.add"
            className="btn-primary inline-flex items-center gap-1.5 rounded-full h-10 pl-3 pr-4 text-[13px] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addMedicine}</span>
          </button>
        }
      />

      {/* Country + search */}
      <div data-guide="meds.country" className="card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="eyebrow">{c.compareIn}</span>
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--teal-700)]">
            <FlagIcon code={country} className="w-[18px] h-[13px] rounded-[3px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)]" />
            {getCountryShortName(country, lang)}
          </span>
        </div>
        <CountrySelect
          placeholder={c.selectCountry}
          value={country}
          onChange={(code) => setCountry(code as CountryCode)}
        />
        <div data-guide="meds.search" className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[var(--ink-subtle)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="field pl-11"
          />
        </div>
      </div>

      {/* Medicine cards */}
      <div className="space-y-3">
        {filteredMeds.length === 0 && (
          <div className="rounded-[var(--radius-xl)] border border-dashed border-[var(--border-strong)] p-6 text-center text-[13px] text-[var(--ink-muted)]">
            <Search className="mx-auto mb-2 h-5 w-5 text-[var(--ink-faint)]" />
            {c.noMatches(query)}
          </div>
        )}
        {filteredMeds.map((med, i) => {
          const localNames = med.equivalents[country] || [];
          return (
            <article key={med.id} data-guide={i === 0 ? "meds.card" : undefined} className="card p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="icon-tile">
                    <Pill className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-semibold leading-snug text-[var(--ink-primary)]">
                      {med.homeName}
                    </h3>
                    <p className="text-[13px] text-[var(--ink-muted)]">{med.purpose}</p>
                  </div>
                </div>
                <span className="badge badge-neutral shrink-0">{c.category[med.category] ?? med.category}</span>
              </div>

              <p className="flex items-start gap-2 text-[13px] text-[var(--ink-muted)]">
                <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-faint)]" />
                <span>
                  <span className="font-semibold text-[var(--ink-body)]">{t.activeIngredient}</span>{" "}
                  {med.ingredient}
                </span>
              </p>

              <div data-guide={i === 0 ? "meds.equivalent" : undefined} className="flex items-center gap-3 rounded-2xl bg-[var(--teal-25)] ring-1 ring-inset ring-[var(--teal-100)] px-3.5 py-3">
                <FlagIcon code={country} className="w-6 h-[17px] rounded-[3px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)] shrink-0" />
                <div className="min-w-0">
                  <span className="eyebrow block">{countryLabel}</span>
                  <span className="text-sm font-semibold text-[var(--teal-700)]">
                    {localNames.length > 0 ? localNames.join(" · ") : "—"}
                  </span>
                </div>
              </div>

              {med.safetyNote && (
                <p className="flex items-start gap-2 text-[12px] leading-relaxed text-[var(--ink-subtle)]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{med.safetyNote}</span>
                </p>
              )}
            </article>
          );
        })}
      </div>

      <p className="px-4 pt-1 text-center text-[12px] leading-relaxed text-[var(--ink-subtle)]">
        {t.disclaimer}
      </p>

      {/* Modal 9: Add Medicine */}
      <BottomSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={c.addTitle}
      >
        <form onSubmit={handleAddMedicine} className="space-y-4">
          <div>
            <label className="field-label">{c.atHome}</label>
            <input
              type="text"
              value={homeName}
              onChange={(e) => setHomeName(e.target.value)}
              placeholder={c.homePlaceholder}
              className="field"
            />
          </div>
          <div>
            <label className="field-label">{c.purpose}</label>
            <input
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder={c.purposePlaceholder}
              className="field"
            />
          </div>
          <div>
            <label className="field-label">{c.ingredient}</label>
            <input
              type="text"
              value={ingredient}
              onChange={(e) => setIngredient(e.target.value)}
              placeholder={c.ingredientPlaceholder}
              className="field"
            />
          </div>

          {(
            [
              [eqAE, setEqAE],
              [eqRU, setEqRU],
              [eqGB, setEqGB],
              [eqUS, setEqUS],
              [eqDE, setEqDE],
            ] as const
          ).map(([val, setter], idx) => (
            <div key={EQ_COUNTRIES[idx]}>
              <label className="field-label">
                {EQ_COUNTRIES[idx]} · {getCountryShortName(EQ_COUNTRIES[idx], lang)}
              </label>
              <input
                type="text"
                value={val}
                onChange={(e) => setter(e.target.value)}
                placeholder={c.namesPlaceholder}
                className="field"
              />
            </div>
          ))}

          <button
            type="submit"
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
          >
            {c.save}
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
