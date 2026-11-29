"use client";

import React, { useMemo, useState } from "react";
import { Pill, Plus, Search } from "lucide-react";
import { useKidId } from "@/context/KidIdContext";
import { COUNTRIES } from "@/lib/data";
import { UI_COPY } from "@/lib/i18n";
import { CountryCode } from "@/lib/types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CountrySelect } from "@/components/ui/CountrySelect";
import { FlagIcon, PINNED_COUNTRIES, getCountryShortName } from "@/lib/countries";
import { useToast } from "@/components/ui/ToastAndConfirm";

export function MedsScreen() {
  const { store, addMedicine } = useKidId();
  const { showToast } = useToast();
  const t = UI_COPY[store.lang].meds;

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

  const filteredMeds = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return store.medicines;
    return store.medicines.filter((m) => {
      const inHome = m.homeName.toLowerCase().includes(q);
      const inIng = m.ingredient.toLowerCase().includes(q);
      const inPurpose = m.purpose.toLowerCase().includes(q);
      const inEq = Object.values(m.equivalents)
        .flat()
        .some((e) => e.toLowerCase().includes(q));
      return inHome || inIng || inPurpose || inEq;
    });
  }, [query, store.medicines]);

  const splitComma = (val: string) =>
    val
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeName.trim()) {
      showToast("Please enter a medicine name", "warning");
      return;
    }
    addMedicine({
      homeName: homeName.trim(),
      purpose: purpose.trim() || "General",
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
    showToast("Medicine added", "success");
  };

  const countryMeta = COUNTRIES.find((c) => c.code === country);
  const countryLabel =
    store.lang === "ru"
      ? countryMeta?.nameRu || country
      : countryMeta?.name || country;

  return (
    <div className="animate-screen-enter space-y-4 pb-8">
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="font-editorial text-2xl font-medium text-[var(--ink-primary)]">
            {t.heading}
          </h1>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="shrink-0 btn-primary rounded-full px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.addMedicine}</span>
        </button>
      </div>

      {/* Extensible Country Selector */}
      <div className="space-y-2 bg-[var(--bg-surface)] p-3 rounded-2xl border border-[var(--border-hairline)] shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Compare Equivalents In
          </span>
          <span className="text-xs font-medium text-[var(--accent-primary)] flex items-center gap-1.5">
            <FlagIcon code={country} />
            <span>{getCountryShortName(country)}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {PINNED_COUNTRIES.map((c) => {
            const isSelected = country === c.code;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => setCountry(c.code as CountryCode)}
                className={`inline-flex items-center gap-1.5 shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]/40 font-semibold shadow-xs"
                    : "bg-[var(--bg-paper)] text-[var(--ink-body)] border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <FlagIcon code={c.code} />
                <span>{getCountryShortName(c.code)}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-1">
          <CountrySelect
            placeholder="Select another country..."
            value={country}
            onChange={(code) => setCountry(code as CountryCode)}
          />
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-subtle)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent-primary)] focus:outline-none"
        />
      </div>

      {/* Medicine Cards */}
      <div className="space-y-2.5">
        {filteredMeds.map((med) => {
          const localNames = med.equivalents[country] || [];
          return (
            <div
              key={med.id}
              className="rounded-2xl bg-[var(--bg-surface)] p-4 border border-[var(--border-hairline)] shadow-xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                    <Pill className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                      {med.homeName}
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {med.purpose}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--ink-muted)]">
                  {med.category}
                </span>
              </div>

              <p className="text-xs text-[var(--ink-muted)]">
                <span className="font-medium text-[var(--ink-body)]">
                  {t.activeIngredient}
                </span>{" "}
                {med.ingredient}
              </p>

              <div className="rounded-xl bg-[var(--bg-paper)] px-3 py-2 border border-[var(--border-hairline)]">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-subtle)] block">
                  {countryLabel}
                </span>
                <span className="text-xs font-semibold text-[var(--accent-primary)]">
                  {localNames.length > 0 ? localNames.join(" · ") : "—"}
                </span>
              </div>

              {med.safetyNote && (
                <p className="text-[11px] leading-relaxed text-[var(--ink-subtle)]">
                  {med.safetyNote}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-center text-[11px] text-[var(--ink-subtle)] pt-1">
        {t.disclaimer}
      </p>

      {/* Modal 9: Add Medicine */}
      <BottomSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add medicine"
      >
        <form onSubmit={handleAddMedicine} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              At home
            </label>
            <input
              type="text"
              value={homeName}
              onChange={(e) => setHomeName(e.target.value)}
              placeholder="Нурофен детский"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Purpose
            </label>
            <input
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Fever & pain"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Active ingredient
            </label>
            <input
              type="text"
              value={ingredient}
              onChange={(e) => setIngredient(e.target.value)}
              placeholder="ibuprofen 100 mg/5 ml"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>

          {(
            [
              ["AE · UAE", eqAE, setEqAE],
              ["RU · Russia", eqRU, setEqRU],
              ["GB · United Kingdom", eqGB, setEqGB],
              ["US · United States", eqUS, setEqUS],
              ["DE · Germany", eqDE, setEqDE],
            ] as const
          ).map(([label, val, setter]) => (
            <div key={label}>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                {label}
              </label>
              <input
                type="text"
                value={val}
                onChange={(e) => setter(e.target.value)}
                placeholder="names, comma-separated"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
          ))}

          <button
            type="submit"
            className="w-full btn-primary rounded-2xl py-3 text-sm font-semibold cursor-pointer"
          >
            Save
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
