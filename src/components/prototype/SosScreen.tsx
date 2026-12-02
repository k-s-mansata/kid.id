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
  Droplet,
  Flame,
  Languages,
  Lock,
  PhoneCall,
  QrCode,
  Share2,
  ShieldAlert,
  Siren,
  UserPlus,
  Users,
  WifiOff,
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
import { ScreenHeader } from "@/components/ui/Screen";
import { PhoneInput, isPhoneValueValid } from "@/components/ui/PhoneInput";

function Fact({
  label,
  value,
  mono,
  accent,
  wide,
}: {
  label: string;
  value: string;
  mono?: boolean;
  accent?: boolean;
  wide?: boolean;
}) {
  return (
  <div className={`bg-white px-4 py-3 ${wide ? "col-span-2" : ""}`}>
    <p className="eyebrow">{label}</p>
    <p
      className={`mt-1 text-[14px] leading-snug font-semibold break-words ${
        mono ? "tabular tracking-wide" : ""
      } ${accent ? "text-[var(--teal-700)]" : "text-[var(--ink-primary)]"}`}
    >
      {value}
    </p>
  </div>
);
}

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
    const badPhone = (
      [
        ["Doctor phone", editForm.doctorPhone],
        ["Parent phone", editForm.parentPhone],
        ["Second contact phone", editForm.secondContactPhone],
      ] as const
    ).find(([, v]) => !isPhoneValueValid(v));
    if (badPhone) {
      showToast(`${badPhone[0]} is not a valid number`, "warning");
      return;
    }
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


  const actions = [
    { label: t.showQr, icon: QrCode, onClick: handleOpenQr, primary: true, guide: "sos.qr" },
    { label: t.edit, icon: Edit3, onClick: openEditModal, guide: "sos.edit" },
    { label: t.lockScreen, icon: Lock, onClick: () => setLockOpen(true), guide: "sos.lock" },
    { label: t.share, icon: Share2, onClick: handleShare, guide: undefined },
    { label: t.pdfTrilingual, icon: FileDown, onClick: handlePdfTrilingual, guide: undefined },
    { label: t.fhir, icon: FileCode2, onClick: handleFhirExport, guide: undefined },
  ];

  return (
    <div className="stagger space-y-5">
      <ScreenHeader
        title={t.heading}
        icon={
          <span className="icon-tile icon-tile-coral mt-0.5">
            <ShieldAlert className="h-5 w-5" />
          </span>
        }
      />

      {/* Card language */}
      <div data-guide="sos.language" className="no-print card flex items-center justify-between gap-3 p-3 pl-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Languages className="h-5 w-5 shrink-0 text-[var(--ink-subtle)]" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--ink-primary)]">Card Language</p>
            <p className="text-[12px] text-[var(--ink-muted)] truncate">
              Select language for emergency translation
            </p>
          </div>
        </div>
        <div className="w-[150px] shrink-0">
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

      {/* Emergency medical ID card */}
      <div data-guide="sos.card" dir={labels.dir} className="card overflow-hidden shadow-[var(--shadow-raised)]">
        <div className="relative overflow-hidden px-5 pt-4 pb-5 text-white" style={{ background: "var(--grad-sos)" }}>
          <div aria-hidden className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full border border-white/10" />
          <div className="relative flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white/90">
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
              Medical ID
            </span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider">
              {cardLang}
            </span>
          </div>
          <h2 className="relative mt-3 font-editorial text-[26px] leading-tight font-semibold">
            {profile.fullName || profile.name}
          </h2>
          <p className="relative mt-1 text-[13px] text-white/85">
            {labels.dob}: {formatDisplayDate(profile.dob, cardLocale)} · {formatAge(profile.dob, cardLocale)}
          </p>
        </div>

        {/* Critical facts */}
        <div data-guide="sos.critical" className="grid grid-cols-[auto_1fr] gap-3 p-4 border-b border-[var(--border-hairline)]">
          <div className="flex min-w-[96px] flex-col items-center justify-center rounded-2xl bg-[var(--coral-50)] ring-1 ring-inset ring-[var(--coral-100)] px-3 py-3">
            <Droplet className="h-4 w-4 text-[var(--coral-500)]" fill="currentColor" />
            <p className="mt-1 text-[18px] font-bold leading-tight text-[var(--coral-600)] text-center">
              {card.bloodType || "—"}
            </p>
            <p className="mt-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--coral-600)]/70 text-center">
              {labels.bloodType}
            </p>
          </div>
          <div className="grid grid-rows-2 gap-2 min-w-0">
            <div className="rounded-xl bg-[var(--bg-muted)] ring-1 ring-inset ring-[var(--border-hairline)] px-3 py-2 min-w-0">
              <p className="eyebrow">{labels.allergies}</p>
              <p className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                {card.allergies || "None known"}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--bg-muted)] ring-1 ring-inset ring-[var(--border-hairline)] px-3 py-2 min-w-0">
              <p className="eyebrow">{labels.conditions}</p>
              <p className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                {card.conditions || "None"}
              </p>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-px bg-[var(--border-hairline)]">
          {card.medications && <Fact wide label={labels.medications} value={card.medications} />}
          <Fact label={labels.pediatrician} value={card.pediatrician || "—"} />
          <Fact label={labels.doctorPhone} value={card.doctorPhone || "—"} mono accent />
          <Fact label={labels.parent} value={card.parent || "—"} />
          <Fact label={labels.parentPhone} value={card.parentPhone || "—"} mono accent />
          {(card.secondContact || card.secondContactPhone) && (
            <>
              <Fact label={labels.secondContact} value={card.secondContact || "—"} />
              <Fact label={labels.secondContactPhone} value={card.secondContactPhone || "—"} mono accent />
            </>
          )}
          <Fact wide={!card.policyNumber} label={labels.insurance} value={card.insurance || "—"} />
          {card.policyNumber && <Fact label={labels.policyNumber} value={card.policyNumber} mono />}
          {card.notes && <Fact wide label={labels.notes} value={card.notes} />}
        </div>

        {/* Emergency services */}
        <div data-guide="sos.services" className="p-4 bg-[var(--bg-muted)] border-t border-[var(--border-hairline)]">
          <p className="eyebrow mb-2.5">
            {labels.emergencyServices} · {countryMeta.short}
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
                store.lang === "ru" && cardLang === "en" ? t[btn.kind] : labels[btn.kind];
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
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-3 px-1.5 text-center transition active:scale-[0.97] ${
                    isFirst
                      ? "btn-coral"
                      : "bg-white ring-1 ring-inset ring-[var(--border-hairline)] hover:ring-[var(--border-strong)] text-[var(--ink-primary)]"
                  }`}
                >
                  <IconComponent className={`h-5 w-5 mb-0.5 ${isFirst ? "text-white" : "text-[var(--coral-500)]"}`} />
                  <span className={`text-[12px] font-medium leading-tight truncate max-w-full ${isFirst ? "text-white/90" : "text-[var(--ink-muted)]"}`}>
                    {labelText}
                  </span>
                  <span className="text-[17px] font-bold leading-tight tabular">{btn.number}</span>
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div data-guide="sos.actions" className="no-print grid grid-cols-3 gap-2.5">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <button
              key={a.label}
              type="button"
              data-guide={a.guide}
              onClick={a.onClick}
              className={`h-[88px] w-full rounded-2xl p-2 flex flex-col items-center justify-center gap-2 text-center cursor-pointer ${
                a.primary ? "btn-primary" : "btn-secondary"
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  a.primary ? "bg-white/15" : "bg-[var(--teal-50)] text-[var(--teal-600)]"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="text-[12px] font-semibold leading-tight line-clamp-2 px-0.5">
                {a.label}
              </span>
            </button>
          );
        })}
      </div>

      <p className="no-print flex items-center justify-center gap-2 text-center text-[13px] text-[var(--ink-muted)]">
        <WifiOff className="h-4 w-4 shrink-0 text-[var(--ink-subtle)]" />
        {t.helper}
      </p>

      {/* Trusted circle */}
      <section data-guide="sos.circle" className="no-print card p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="icon-tile">
              <Users className="h-5 w-5" />
            </span>
            <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
              {t.trustedCircle}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setCircleOpen(true)}
            className="btn-secondary rounded-full h-9 px-3.5 text-[13px] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="h-4 w-4 text-[var(--teal-600)]" />
            <span>{t.addPerson}</span>
          </button>
        </div>

        {store.trustedCircle.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--border-strong)] p-4 text-center text-[13px] text-[var(--ink-muted)]">
            {t.emptyCircle}
          </p>
        ) : (
          <div className="space-y-2">
            {store.trustedCircle.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleRemovePerson(p.id, p.name)}
                className="w-full text-left flex items-center gap-3 rounded-2xl bg-[var(--bg-muted)] p-2.5 pr-3.5 ring-1 ring-inset ring-[var(--border-hairline)] hover:ring-[var(--status-danger)]/30 transition cursor-pointer group"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full avatar-soft text-base">
                  {p.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">{p.name}</p>
                  <p className="truncate text-[12px] text-[var(--ink-muted)]">
                    {p.role} ·{" "}
                    <span className={p.access === "full" ? "font-semibold text-[var(--teal-700)]" : ""}>
                      {p.access === "full" ? "Full access" : "Emergency card only"}
                    </span>
                  </p>
                </div>
                <span className="shrink-0 text-[12px] font-medium text-[var(--ink-subtle)] group-hover:text-[var(--status-danger)] transition-colors">
                  {t.tapToRemove}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="no-print space-y-1.5 px-3 text-center text-[12px] leading-relaxed text-[var(--ink-subtle)]">
        <p>{t.footer1}</p>
        <p>{t.footer2}</p>
      </div>

      {/* Modal 5: Edit Emergency Card */}
      <BottomSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Emergency card"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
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
            <label className="field-label">
              Allergies
            </label>
            <input
              type="text"
              value={editForm.allergies}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, allergies: e.target.value }))
              }
              placeholder="e.g. Penicillin, Peanuts (or None known)"
              className="field"
            />
          </div>

          <div>
            <label className="field-label">
              Medical Conditions
            </label>
            <input
              type="text"
              value={editForm.conditions}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, conditions: e.target.value }))
              }
              placeholder="e.g. Asthma, G6PD deficiency, or None"
              className="field"
            />
          </div>

          <div>
            <label className="field-label">
              Regular Medications
            </label>
            <input
              type="text"
              value={editForm.medications}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, medications: e.target.value }))
              }
              placeholder="e.g. Ventolin inhaler 100mcg as needed"
              className="field"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="field-label">
                Pediatrician
              </label>
              <input
                type="text"
                value={editForm.pediatrician}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, pediatrician: e.target.value }))
                }
                placeholder="Doctor or Clinic Name"
                className="field"
              />
            </div>
            <PhoneInput
              label="Doctor Phone"
              value={editForm.doctorPhone}
              onChange={(v) => setEditForm((prev) => ({ ...prev, doctorPhone: v }))}
              defaultCountry={profile.currentCountry}
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="field-label">
                Parent / Primary Contact
              </label>
              <input
                type="text"
                value={editForm.parent}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, parent: e.target.value }))
                }
                placeholder="Parent full name"
                className="field"
              />
            </div>
            <PhoneInput
              label="Parent Phone"
              value={editForm.parentPhone}
              onChange={(v) => setEditForm((prev) => ({ ...prev, parentPhone: v }))}
              defaultCountry={profile.currentCountry}
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="field-label">
                Second Contact
              </label>
              <input
                type="text"
                value={editForm.secondContact}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, secondContact: e.target.value }))
                }
                placeholder="Dad / Relative / Nanny"
                className="field"
              />
            </div>
            <PhoneInput
              label="Second Contact Phone"
              value={editForm.secondContactPhone}
              onChange={(v) => setEditForm((prev) => ({ ...prev, secondContactPhone: v }))}
              defaultCountry={profile.currentCountry}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="field-label">
                Insurance Provider
              </label>
              <input
                type="text"
                value={editForm.insurance}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, insurance: e.target.value }))
                }
                placeholder="e.g. Daman / Bupa / AXA"
                className="field"
              />
            </div>
            <div>
              <label className="field-label">
                Policy Number
              </label>
              <input
                type="text"
                value={editForm.policyNumber}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, policyNumber: e.target.value }))
                }
                placeholder="e.g. POL-987654321"
                className="field tabular"
              />
            </div>
          </div>

          <div>
            <label className="field-label">
              Special Notes / Instructions
            </label>
            <textarea
              rows={2}
              value={editForm.notes}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="Instructions for paramedics, e.g. carries EpiPen in backpack"
              className="field"
            />
          </div>

          <button
            type="submit"
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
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
            <div className="rounded-[28px] bg-white p-4 ring-1 ring-[var(--border-hairline)] shadow-[var(--shadow-raised)]">
              <img
                src={qrDataUrl}
                alt="Emergency Card QR Code"
                className="h-60 w-60 max-w-[70vw] max-h-[70vw]"
              />
            </div>
          )}
          <p className="text-[13px] leading-relaxed text-[var(--ink-muted)] max-w-xs">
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
          <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
            Two ways a rescuer or doctor can see vital facts if your phone is
            locked.
          </p>

          <div className="rounded-2xl bg-[var(--bg-muted)] p-4 ring-1 ring-inset ring-[var(--border-hairline)] space-y-3">
            <h4 className="text-[15px] font-semibold text-[var(--ink-primary)]">
              1. Lock-screen wallpaper
            </h4>
            <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
              Save the picture and set it as your lock screen: blood type,
              allergies and your phone number will be visible without unlocking.
            </p>
            <button
              type="button"
              onClick={handleDownloadLockscreen}
              className="w-full btn-deep inline-flex items-center justify-center gap-2 rounded-xl h-12 text-sm cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Download picture</span>
            </button>
            <p className="text-[12px] text-[var(--ink-subtle)]">
              Contains only blood type, allergies, conditions and emergency
              phone numbers — no passport or insurance details.
            </p>
          </div>

          <div className="rounded-2xl bg-[var(--bg-muted)] p-4 ring-1 ring-inset ring-[var(--border-hairline)] space-y-3">
            <h4 className="text-[15px] font-semibold text-[var(--ink-primary)]">
              2. Your Medical ID
            </h4>
            <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
              Add these lines to your phone&apos;s built-in emergency card so
              anyone can open it from the lock screen.
            </p>
            <div className="text-[13px] leading-relaxed text-[var(--ink-muted)] space-y-1.5">
              <p>
                <strong>iPhone:</strong> Health → profile picture → Medical ID →
                Edit → Medical Notes. Turn on Show When Locked.
              </p>
              <p>
                <strong>Android:</strong> Settings → Safety &amp; emergency →
                Medical information.
              </p>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl bg-white p-3.5 font-mono text-[12px] leading-relaxed text-[var(--ink-primary)] ring-1 ring-inset ring-[var(--border-hairline)]">
              {medicalIdText}
            </pre>
            <button
              type="button"
              onClick={handleCopyMedicalId}
              className="w-full btn-tonal inline-flex items-center justify-center gap-2 rounded-xl h-12 text-sm cursor-pointer"
            >
              <Copy className="h-4 w-4" />
              <span>Copy text</span>
            </button>
            <p className="text-[12px] text-[var(--ink-subtle)]">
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
            <label className="field-label">
              Name
            </label>
            <input
              type="text"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder="Name"
              className="field"
            />
          </div>
          <div>
            <label className="field-label">
              Role
            </label>
            <input
              type="text"
              value={personRole}
              onChange={(e) => setPersonRole(e.target.value)}
              placeholder="Dad / nanny / grandma"
              className="field"
            />
          </div>
          <div>
            <label className="field-label">
              Access level
            </label>
            <div className="segmented">
              <button
                type="button"
                onClick={() => setPersonAccess("emergency")}
                data-active={personAccess === "emergency"}
              >
                Emergency card only
              </button>
              <button
                type="button"
                onClick={() => setPersonAccess("full")}
                data-active={personAccess === "full"}
              >
                Full access
              </button>
            </div>
          </div>
          <button
            type="submit"
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
          >
            Save
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
