"use client";

import React, { useState } from "react";
import QRCode from "qrcode";
import {
  Ambulance,
  Copy,
  Download,
  Edit3,
  FileCode2,
  FileDown,
  Flame,
  Lock,
  PhoneCall,
  QrCode,
  Share2,
  ShieldAlert,
  Siren,
  UserPlus,
  Users,
} from "lucide-react";
import { useKidId } from "@/context/KidIdContext";
import { COUNTRIES, formatAge, formatDisplayDate } from "@/lib/data";
import { SOS_CARD_LABELS, UI_COPY } from "@/lib/i18n";
import { EmergencyCard, SosCardLang } from "@/lib/types";
import {
  downloadFile,
  generateFhirBundle,
  generateLockscreenPng,
} from "@/lib/crypto";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { useToast } from "@/components/ui/ToastAndConfirm";

export function SosScreen() {
  const {
    store,
    updateEmergencyCard,
    addTrustedPerson,
    removeTrustedPerson,
    logActivity,
  } = useKidId();
  const { showToast, showConfirm } = useToast();
  const t = UI_COPY[store.lang].sos;
  const profile = store.profile!;
  const card = store.emergencyCard;

  const [cardLang, setCardLang] = useState<SosCardLang>("en");
  const labels = SOS_CARD_LABELS[cardLang];
  const countryMeta =
    COUNTRIES.find((c) => c.code === profile.currentCountry) || COUNTRIES[0];

  const handleRemovePerson = async (id: string, name: string) => {
    const confirmed = await showConfirm({
      title: `Remove ${name}?`,
      description: `Are you sure you want to remove ${name} from ${profile.name}'s trusted circle?`,
      confirmLabel: "Remove",
      destructive: true,
    });
    if (confirmed) {
      removeTrustedPerson(id);
      showToast(`Removed ${name} from trusted circle`, "info");
    }
  };

  // Modals
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<EmergencyCard>(card);

  const [qrOpen, setQrOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");

  const [lockOpen, setLockOpen] = useState(false);
  const [circleOpen, setCircleOpen] = useState(false);
  const [personName, setPersonName] = useState("");
  const [personRole, setPersonRole] = useState("");
  const [personAccess, setPersonAccess] = useState<"emergency" | "full">(
    "emergency"
  );

  const openEditModal = () => {
    setEditForm(card);
    setEditOpen(true);
  };

  const handleOpenQr = async () => {
    const payload = [
      `KID.ID EMERGENCY CARD`,
      `Name: ${profile.fullName || profile.name}`,
      `DOB: ${profile.dob}`,
      `Blood: ${card.bloodType || "—"}`,
      `Allergies: ${card.allergies || "None known"}`,
      `Conditions: ${card.conditions || "None"}`,
      card.medications ? `Medications: ${card.medications}` : "",
      `Parent: ${card.parent} (${card.parentPhone})`,
      card.secondContact
        ? `Second contact: ${card.secondContact} (${card.secondContactPhone})`
        : "",
      `Doctor: ${card.pediatrician} (${card.doctorPhone})`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const url = await QRCode.toDataURL(payload, {
        width: 320,
        margin: 2,
        color: { dark: "#0B2E2D", light: "#FFFFFF" },
      });
      setQrDataUrl(url);
      setQrOpen(true);
      logActivity(`Emergency card shown as QR · ${cardLang.toUpperCase()}`);
    } catch {
      showToast("Could not generate QR code", "error");
    }
  };

  const handleDownloadLockscreen = async () => {
    try {
      const blob = await generateLockscreenPng(store);
      downloadFile(`KIDID_lockscreen_${profile.name}.png`, blob, "image/png");
      logActivity("Lock-screen card / Medical ID text made");
      showToast(`Downloaded KIDID_lockscreen_${profile.name}.png`, "success");
    } catch {
      showToast("Could not generate lock-screen image", "error");
    }
  };

  const medicalIdText = [
    `My child ${profile.name} (born ${profile.dob}) may be with me.`,
    `Blood type: ${card.bloodType || "—"}`,
    `Allergies: ${card.allergies || "None known"}`,
    `Medical conditions: ${card.conditions || "None"}`,
    card.medications ? `Regular medications: ${card.medications}` : "",
    card.parentPhone
      ? `Call ${card.parent || "Parent"}: ${card.parentPhone}`
      : "",
    card.secondContact && card.secondContactPhone
      ? `Call ${card.secondContact}: ${card.secondContactPhone}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const handleCopyMedicalId = async () => {
    try {
      await navigator.clipboard.writeText(medicalIdText);
      showToast("Medical ID text copied to clipboard", "success");
    } catch {
      showToast("Copy failed — select and copy manually", "warning");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `KID.ID Emergency Card — ${profile.name}`,
          text: medicalIdText,
        });
        logActivity("Emergency card shared");
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyMedicalId();
  };

  const handlePdfTrilingual = () => {
    logActivity("Emergency card PDF created");
    showToast("Trilingual emergency PDF prepared", "success");
    setTimeout(() => window.print(), 250);
  };

  const handleFhirExport = () => {
    const json = generateFhirBundle(store);
    downloadFile(
      `KIDID_IPS_FHIR_${profile.name}.json`,
      json,
      "application/fhir+json"
    );
    logActivity("FHIR summary exported");
    showToast("FHIR IPS bundle downloaded", "success");
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateEmergencyCard(editForm);
    setEditOpen(false);
    showToast("Emergency card updated", "success");
  };

  const handleAddPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim()) {
      showToast("Please enter a name", "warning");
      return;
    }
    addTrustedPerson({
      name: personName.trim(),
      role: personRole.trim() || "Family",
      access: personAccess,
    });
    setPersonName("");
    setPersonRole("");
    setPersonAccess("emergency");
    setCircleOpen(false);
    showToast("Added to trusted circle", "success");
  };

  const cardLocale = cardLang === "ru" ? "ru" : "en";

  return (
    <div className="animate-screen-enter space-y-5 pb-8">
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-coral-soft)] text-[var(--accent-coral)]">
            <ShieldAlert className="h-4 w-4" />
          </span>
          <h1 className="font-editorial text-2xl font-medium text-[var(--ink-primary)]">
            {t.heading}
          </h1>
        </div>
      </div>

      {/* Extensible Emergency Card Language Selector */}
      <div className="flex items-center justify-between gap-3 bg-[var(--bg-surface)] p-3 rounded-2xl border border-[var(--border-hairline)] shadow-xs">
        <div>
          <p className="text-xs font-semibold text-[var(--ink-primary)]">
            Card Language
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Select language for emergency translation
          </p>
        </div>
        <div className="w-44">
          <CustomSelect
            value={cardLang}
            onChange={(val) => setCardLang(val as SosCardLang)}
            options={[
              { value: "en", label: "English (EN)", subtext: "International" },
              { value: "ar", label: "العربية (AR)", subtext: "Arabic translation" },
              { value: "ru", label: "Русский (RU)", subtext: "Russian translation" },
            ]}
          />
        </div>
      </div>

      {/* Emergency Card Surface */}
      <div
        dir={labels.dir}
        className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] overflow-hidden"
      >
        <div className="h-1.5 bg-[var(--accent-coral)]" />
        <div className="p-5 space-y-4">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-[var(--ink-primary)]">
              {profile.fullName || profile.name}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              {labels.dob}: {formatDisplayDate(profile.dob, cardLocale)} ·{" "}
              {formatAge(profile.dob, cardLocale)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                {labels.bloodType}
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--accent-coral)]">
                {card.bloodType || "—"}
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                {labels.allergies}
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
                {card.allergies || "None known"}
              </p>
            </div>

            <div className="col-span-2 rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                {labels.conditions}
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                {card.conditions || "None"}
              </p>
            </div>

            {card.medications && (
              <div className="col-span-2 rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
                <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  {labels.medications}
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                  {card.medications}
                </p>
              </div>
            )}

            <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                {labels.pediatrician}
              </p>
              <p className="mt-1 text-xs font-semibold text-[var(--ink-primary)]">
                {card.pediatrician || "—"}
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                {labels.doctorPhone}
              </p>
              <p className="mt-1 font-mono text-xs font-medium text-[var(--accent-primary)]">
                {card.doctorPhone || "—"}
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                {labels.parent}
              </p>
              <p className="mt-1 text-xs font-semibold text-[var(--ink-primary)]">
                {card.parent || "—"}
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                {labels.parentPhone}
              </p>
              <p className="mt-1 font-mono text-xs font-medium text-[var(--accent-primary)]">
                {card.parentPhone || "—"}
              </p>
            </div>

            {(card.secondContact || card.secondContactPhone) && (
              <>
                <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                    {labels.secondContact}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[var(--ink-primary)]">
                    {card.secondContact || "—"}
                  </p>
                </div>

                <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                    {labels.secondContactPhone}
                  </p>
                  <p className="mt-1 font-mono text-xs font-medium text-[var(--accent-primary)]">
                    {card.secondContactPhone || "—"}
                  </p>
                </div>
              </>
            )}

            <div
              className={`${
                card.policyNumber ? "col-span-1" : "col-span-2"
              } rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]`}
            >
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                {labels.insurance}
              </p>
              <p className="mt-1 text-xs font-semibold text-[var(--ink-primary)]">
                {card.insurance || "—"}
              </p>
            </div>

            {card.policyNumber && (
              <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
                <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  {labels.policyNumber}
                </p>
                <p className="mt-1 font-mono text-xs font-semibold text-[var(--ink-primary)]">
                  {card.policyNumber}
                </p>
              </div>
            )}

            {card.notes && (
              <div className="col-span-2 rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
                <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  {labels.notes}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-primary)]">
                  {card.notes}
                </p>
              </div>
            )}
          </div>

          {/* Country-Specific Emergency Services */}
          <div className="pt-2 border-t border-[var(--border-hairline)]">
            <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)] mb-2">
              {labels.emergencyServices} ({countryMeta.short})
            </p>
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${countryMeta.emergencyButtons.length}, minmax(0, 1fr))`,
              }}
            >
              {countryMeta.emergencyButtons.map((btn, idx) => {
                const isFirst = idx === 0;
                const labelText =
                  store.lang === "ru" && cardLang === "en"
                    ? t[btn.kind]
                    : labels[btn.kind];
                
                const IconComponent =
                  btn.kind === "ambulance"
                    ? Ambulance
                    : btn.kind === "police"
                    ? Siren
                    : btn.kind === "fire"
                    ? Flame
                    : PhoneCall;

                return (
                  <a
                    key={`${btn.kind}-${btn.number}`}
                    href={`tel:${btn.number}`}
                    className={`flex flex-col items-center justify-center rounded-2xl py-2.5 px-2 text-center transition-colors ${
                      isFirst
                        ? "bg-[var(--accent-coral-soft)] hover:opacity-90"
                        : "bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)]"
                    }`}
                  >
                    <IconComponent
                      className={`h-4 w-4 mb-1 ${
                        isFirst
                          ? "text-[var(--accent-coral)]"
                          : "text-[var(--ink-primary)]"
                      }`}
                    />
                    <span className="text-[11px] font-medium text-[var(--ink-primary)]">
                      {labelText}
                    </span>
                    <span
                      className={`font-mono text-xs font-bold ${
                        isFirst
                          ? "text-[var(--accent-coral)]"
                          : "text-[var(--ink-primary)]"
                      }`}
                    >
                      {btn.number}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 6 Action Buttons - Uniform identical width and height */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={openEditModal}
          className="btn-secondary h-[72px] w-full rounded-2xl p-2 flex flex-col items-center justify-center text-center cursor-pointer shadow-xs"
        >
          <Edit3 className="h-4 w-4 mb-1 text-[var(--accent-primary)] shrink-0" />
          <span className="text-[11px] font-semibold leading-tight line-clamp-2 px-0.5">{t.edit}</span>
        </button>

        <button
          type="button"
          onClick={handleOpenQr}
          className="btn-primary h-[72px] w-full rounded-2xl p-2 flex flex-col items-center justify-center text-center cursor-pointer shadow-xs"
        >
          <QrCode className="h-4 w-4 mb-1 shrink-0" />
          <span className="text-[11px] font-semibold leading-tight line-clamp-2 px-0.5">{t.showQr}</span>
        </button>

        <button
          type="button"
          onClick={() => setLockOpen(true)}
          className="btn-secondary h-[72px] w-full rounded-2xl p-2 flex flex-col items-center justify-center text-center cursor-pointer shadow-xs"
        >
          <Lock className="h-4 w-4 mb-1 text-[var(--ink-body)] shrink-0" />
          <span className="text-[11px] font-semibold leading-tight line-clamp-2 px-0.5">{t.lockScreen}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="btn-secondary h-[72px] w-full rounded-2xl p-2 flex flex-col items-center justify-center text-center cursor-pointer shadow-xs"
        >
          <Share2 className="h-4 w-4 mb-1 text-[var(--ink-body)] shrink-0" />
          <span className="text-[11px] font-semibold leading-tight line-clamp-2 px-0.5">{t.share}</span>
        </button>

        <button
          type="button"
          onClick={handlePdfTrilingual}
          className="btn-secondary h-[72px] w-full rounded-2xl p-2 flex flex-col items-center justify-center text-center cursor-pointer shadow-xs"
        >
          <FileDown className="h-4 w-4 mb-1 text-[var(--ink-body)] shrink-0" />
          <span className="text-[11px] font-semibold leading-tight line-clamp-2 px-0.5">{t.pdfTrilingual}</span>
        </button>

        <button
          type="button"
          onClick={handleFhirExport}
          className="btn-secondary h-[72px] w-full rounded-2xl p-2 flex flex-col items-center justify-center text-center text-[var(--accent-primary)] border-[var(--accent-primary)]/30 cursor-pointer shadow-xs"
        >
          <FileCode2 className="h-4 w-4 mb-1 text-[var(--accent-primary)] shrink-0" />
          <span className="text-[11px] font-semibold leading-tight line-clamp-2 px-0.5">{t.fhir}</span>
        </button>
      </div>

      <p className="text-center text-xs text-[var(--ink-muted)]">{t.helper}</p>

      {/* Trusted Circle */}
      <div className="rounded-3xl bg-[var(--bg-surface)] p-5 border border-[var(--border-hairline)] shadow-[var(--shadow-card)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--accent-primary)]" />
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {t.trustedCircle}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setCircleOpen(true)}
            className="btn-secondary rounded-full px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{t.addPerson}</span>
          </button>
        </div>

        {store.trustedCircle.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)]">{t.emptyCircle}</p>
        ) : (
          <div className="space-y-2">
            {store.trustedCircle.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleRemovePerson(p.id, p.name)}
                className="w-full text-left flex items-center justify-between rounded-2xl bg-[var(--bg-paper)] px-3.5 py-2.5 border border-[var(--border-hairline)] hover:border-[var(--status-danger)]/40 transition-colors cursor-pointer group"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    {p.name}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {p.role} ·{" "}
                    {p.access === "full" ? "Full access" : "Emergency card only"}
                  </p>
                </div>
                <span className="text-[11px] text-[var(--ink-subtle)] group-hover:text-[var(--status-danger)] transition-colors">
                  {t.tapToRemove}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-1.5 px-2 text-center text-[11px] leading-relaxed text-[var(--ink-subtle)]">
        <p>{t.footer1}</p>
        <p>{t.footer2}</p>
      </div>

      {/* Modal 5: Edit Emergency Card */}
      <BottomSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Emergency card"
      >
        <form onSubmit={handleSaveEdit} className="space-y-3.5">
          <CustomSelect
            label="Blood type"
            value={editForm.bloodType || "Unknown"}
            onChange={(val) =>
              setEditForm((prev) => ({ ...prev, bloodType: val }))
            }
            options={[
              { value: "A (II) Rh+", label: "A (II) Rh+" },
              { value: "A (II) Rh-", label: "A (II) Rh-" },
              { value: "B (III) Rh+", label: "B (III) Rh+" },
              { value: "B (III) Rh-", label: "B (III) Rh-" },
              { value: "AB (IV) Rh+", label: "AB (IV) Rh+" },
              { value: "AB (IV) Rh-", label: "AB (IV) Rh-" },
              { value: "O (I) Rh+", label: "O (I) Rh+" },
              { value: "O (I) Rh-", label: "O (I) Rh-" },
              { value: "Unknown", label: "Unknown / Not tested" },
            ]}
          />

          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Allergies
            </label>
            <input
              type="text"
              value={editForm.allergies}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, allergies: e.target.value }))
              }
              placeholder="e.g. Penicillin, Peanuts (or None known)"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Medical Conditions
            </label>
            <input
              type="text"
              value={editForm.conditions}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, conditions: e.target.value }))
              }
              placeholder="e.g. Asthma, G6PD deficiency, or None"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Regular Medications
            </label>
            <input
              type="text"
              value={editForm.medications}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, medications: e.target.value }))
              }
              placeholder="e.g. Ventolin inhaler 100mcg as needed"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Pediatrician
              </label>
              <input
                type="text"
                value={editForm.pediatrician}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, pediatrician: e.target.value }))
                }
                placeholder="Doctor or Clinic Name"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Doctor Phone
              </label>
              <input
                type="tel"
                value={editForm.doctorPhone}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, doctorPhone: e.target.value }))
                }
                placeholder="+971 4 000 0000"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm font-mono focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Parent / Primary Contact
              </label>
              <input
                type="text"
                value={editForm.parent}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, parent: e.target.value }))
                }
                placeholder="Parent full name"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Parent Phone
              </label>
              <input
                type="tel"
                value={editForm.parentPhone}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, parentPhone: e.target.value }))
                }
                placeholder="+971 50 000 0000"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm font-mono focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Second Contact
              </label>
              <input
                type="text"
                value={editForm.secondContact}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, secondContact: e.target.value }))
                }
                placeholder="Dad / Relative / Nanny"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Second Contact Phone
              </label>
              <input
                type="tel"
                value={editForm.secondContactPhone}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, secondContactPhone: e.target.value }))
                }
                placeholder="+971 50 111 2222"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm font-mono focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Insurance Provider
              </label>
              <input
                type="text"
                value={editForm.insurance}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, insurance: e.target.value }))
                }
                placeholder="e.g. Daman / Bupa / AXA"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Policy Number
              </label>
              <input
                type="text"
                value={editForm.policyNumber}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, policyNumber: e.target.value }))
                }
                placeholder="e.g. POL-987654321"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm font-mono focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Special Notes / Instructions
            </label>
            <textarea
              rows={2}
              value={editForm.notes}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="Instructions for paramedics, e.g. carries EpiPen in backpack"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="mt-2 w-full btn-primary rounded-2xl py-3 text-sm font-semibold cursor-pointer"
          >
            Save
          </button>
        </form>
      </BottomSheet>

      {/* Modal 6: Show QR */}
      <BottomSheet
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title="Emergency card"
      >
        <div className="flex flex-col items-center text-center space-y-4">
          {qrDataUrl && (
            <div className="rounded-3xl bg-white p-4 border border-[var(--border-hairline)] shadow-xs">
              <img
                src={qrDataUrl}
                alt="Emergency Card QR Code"
                className="h-56 w-56"
              />
            </div>
          )}
          <p className="text-xs leading-relaxed text-[var(--ink-muted)] max-w-xs">
            Any phone camera reads it without internet or an app. The QR holds
            only emergency facts — blood type, allergies, medicines, contacts —
            no insurance or notes.
          </p>
        </div>
      </BottomSheet>

      {/* Modal 7: Card without unlocking */}
      <BottomSheet
        open={lockOpen}
        onClose={() => setLockOpen(false)}
        title="Card without unlocking"
      >
        <div className="space-y-5">
          <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
            Two ways a rescuer or doctor can see vital facts if your phone is
            locked.
          </p>

          <div className="rounded-2xl bg-[var(--bg-paper)] p-4 border border-[var(--border-hairline)] space-y-3">
            <h4 className="text-sm font-semibold text-[var(--ink-primary)]">
              1. Lock-screen wallpaper
            </h4>
            <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
              Save the picture and set it as your lock screen: blood type,
              allergies and your phone number will be visible without unlocking.
            </p>
            <button
              type="button"
              onClick={handleDownloadLockscreen}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--bg-deep)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--bg-deep-elevated)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download picture</span>
            </button>
            <p className="text-[11px] text-[var(--ink-subtle)]">
              Contains only blood type, allergies, conditions and emergency
              phone numbers — no passport or insurance details.
            </p>
          </div>

          <div className="rounded-2xl bg-[var(--bg-paper)] p-4 border border-[var(--border-hairline)] space-y-3">
            <h4 className="text-sm font-semibold text-[var(--ink-primary)]">
              2. Your Medical ID
            </h4>
            <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
              Add these lines to your phone&apos;s built-in emergency card so
              anyone can open it from the lock screen.
            </p>
            <div className="text-xs leading-relaxed text-[var(--ink-muted)] space-y-1">
              <p>
                <strong>iPhone:</strong> Health → profile picture → Medical ID →
                Edit → Medical Notes. Turn on Show When Locked.
              </p>
              <p>
                <strong>Android:</strong> Settings → Safety &amp; emergency →
                Medical information.
              </p>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl bg-white p-3 font-mono text-[11px] text-[var(--ink-primary)] border border-[var(--border-hairline)]">
              {medicalIdText}
            </pre>
            <button
              type="button"
              onClick={handleCopyMedicalId}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy text</span>
            </button>
            <p className="text-[11px] text-[var(--ink-subtle)]">
              The text is in English so a doctor anywhere can read it.
            </p>
          </div>
        </div>
      </BottomSheet>

      {/* Modal 8: Trusted Circle */}
      <BottomSheet
        open={circleOpen}
        onClose={() => setCircleOpen(false)}
        title="Trusted circle"
      >
        <form onSubmit={handleAddPerson} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Name
            </label>
            <input
              type="text"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder="Name"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Role
            </label>
            <input
              type="text"
              value={personRole}
              onChange={(e) => setPersonRole(e.target.value)}
              placeholder="Dad / nanny / grandma"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Access level
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPersonAccess("emergency")}
                className={`rounded-xl py-2.5 text-xs font-semibold border cursor-pointer ${
                  personAccess === "emergency"
                    ? "bg-[var(--bg-deep)] text-white border-[var(--bg-deep)]"
                    : "bg-[var(--bg-paper)] text-[var(--ink-body)] border-[var(--border-hairline)]"
                }`}
              >
                Emergency card only
              </button>
              <button
                type="button"
                onClick={() => setPersonAccess("full")}
                className={`rounded-xl py-2.5 text-xs font-semibold border cursor-pointer ${
                  personAccess === "full"
                    ? "bg-[var(--bg-deep)] text-white border-[var(--bg-deep)]"
                    : "bg-[var(--bg-paper)] text-[var(--ink-body)] border-[var(--border-hairline)]"
                }`}
              >
                Full access
              </button>
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-2xl bg-[var(--accent-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] cursor-pointer"
          >
            Save
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
