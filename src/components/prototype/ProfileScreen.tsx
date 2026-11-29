"use client";

import React, { useRef, useState } from "react";
import {
  Activity,
  Camera,
  CheckCircle2,
  ChevronRight,
  Copy,
  Database,
  Download,
  Edit3,
  Fingerprint,
  Globe,
  Plus,
  Ruler,
  Share2,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { useKidId } from "@/context/KidIdContext";
import {
  formatActivityTimestamp,
  formatAge,
  formatDisplayDate,
} from "@/lib/data";
import { UI_COPY } from "@/lib/i18n";
import { decryptBackup, encryptBackup } from "@/lib/crypto";
import { CountryCode } from "@/lib/types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CountrySelect } from "@/components/ui/CountrySelect";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { DatePicker } from "@/components/ui/DatePicker";
import { RouteFlagsBadge } from "@/components/ui/CountryBadge";
import { FlagIcon } from "@/lib/countries";
import { useToast } from "@/components/ui/ToastAndConfirm";
import { PrivacyModal } from "./PrivacyModal";

export function ProfileScreen({
  onDemoLoaded,
}: {
  onDemoLoaded?: () => void;
}) {
  const {
    store,
    setLang,
    updateProfile,
    addGrowth,
    loadDemoData,
    confirmConsentReconfirm,
    restoreStore,
    deleteAllData,
  } = useKidId();
  const { showToast, showConfirm } = useToast();
  const t = UI_COPY[store.lang].profile;
  const profile = store.profile!;

  const photoInputRef = useRef<HTMLInputElement>(null);

  // Modals
  const [editOpen, setEditOpen] = useState(false);
  const [growthOpen, setGrowthOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // Edit Profile Form
  const [editName, setEditName] = useState(profile.name);
  const [editFullName, setEditFullName] = useState(profile.fullName);
  const [editDob, setEditDob] = useState(profile.dob);
  const [editPob, setEditPob] = useState(profile.placeOfBirth);
  const [editSchool, setEditSchool] = useState(profile.nurserySchool);
  const [editFrom, setEditFrom] = useState<CountryCode>(profile.fromCountry);
  const [editCurrent, setEditCurrent] = useState<CountryCode>(
    profile.currentCountry
  );

  // Growth Form
  const [gDate, setGDate] = useState(new Date().toISOString().slice(0, 10));
  const [gWeight, setGWeight] = useState("");
  const [gHeight, setGHeight] = useState("");

  // Backup / Restore Form
  const [bPass1, setBPass1] = useState("");
  const [bPass2, setBPass2] = useState("");
  const [encryptedText, setEncryptedText] = useState("");
  const [rText, setRText] = useState("");
  const [rPass, setRPass] = useState("");
  const [showAllGrowth, setShowAllGrowth] = useState(false);

  const latestGrowth = store.growth[0];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateProfile({ photoDataUrl: reader.result });
        showToast("Profile photo updated", "success");
      }
    };
    reader.readAsDataURL(file);
  };

  const openEditProfile = () => {
    setEditName(profile.name);
    setEditFullName(profile.fullName);
    setEditDob(profile.dob);
    setEditPob(profile.placeOfBirth);
    setEditSchool(profile.nurserySchool);
    setEditFrom(profile.fromCountry);
    setEditCurrent(profile.currentCountry);
    setEditOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: editName.trim() || profile.name,
      fullName: editFullName.trim() || editName.trim(),
      dob: editDob,
      placeOfBirth: editPob.trim(),
      nurserySchool: editSchool.trim(),
      fromCountry: editFrom,
      currentCountry: editCurrent,
    });
    setEditOpen(false);
    showToast("Profile updated", "success");
  };

  const handleSaveGrowth = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(gWeight);
    const h = parseFloat(gHeight);
    if (Number.isNaN(w) || Number.isNaN(h)) {
      showToast("Please enter valid weight and height", "warning");
      return;
    }
    addGrowth({ date: gDate, weightKg: w, heightCm: h });
    setGWeight("");
    setGHeight("");
    setGrowthOpen(false);
    showToast("Measurement added", "success");
  };

  const handleEncryptBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bPass1.length < 6) {
      showToast("Password must be at least 6 characters", "warning");
      return;
    }
    if (bPass1 !== bPass2) {
      showToast("Passwords do not match", "error");
      return;
    }
    try {
      const cipher = await encryptBackup(store, bPass1);
      setEncryptedText(cipher);
      showToast("Encrypted backup created", "success");
    } catch {
      showToast("Encryption failed", "error");
    }
  };

  const handleShareBackup = async () => {
    if (!encryptedText) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `KID.ID Encrypted Backup (${profile.name})`,
          text: encryptedText,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await navigator.clipboard.writeText(encryptedText);
    showToast("Encrypted backup copied", "success");
  };

  const handleRestoreBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const restored = await decryptBackup(rText, rPass);
      restoreStore(restored);
      setRestoreOpen(false);
      setRText("");
      setRPass("");
      showToast("Data restored from encrypted backup", "success");
    } catch {
      showToast("Invalid backup text or wrong password", "error");
    }
  };

  const handleLoadDemo = async () => {
    const ok = await showConfirm({
      title: "Load demo data",
      description: "Replace current data with the demo set?",
      confirmLabel: "Load demo",
    });
    if (!ok) return;
    loadDemoData(true);
    onDemoLoaded?.();
    showToast("Demo data reloaded", "success");
  };

  const handleDeleteAll = async () => {
    const ok = await showConfirm({
      title: "Delete child profile and all data",
      description:
        "Delete the child's profile, vaccinations, documents and emergency card from this device? This cannot be undone.",
      confirmLabel: "Delete all",
      destructive: true,
    });
    if (!ok) return;
    deleteAllData();
    showToast("All local data deleted", "info");
  };

  return (
    <div className="animate-screen-enter space-y-4 pb-8">
      <h1 className="font-editorial text-2xl font-medium text-[var(--ink-primary)] pt-1">
        {t.heading}
      </h1>

      {/* Child Profile Card */}
      <div className="rounded-3xl bg-[var(--bg-surface)] p-5 border border-[var(--border-hairline)] shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="relative">
              {profile.photoDataUrl ? (
                <img
                  src={profile.photoDataUrl}
                  alt={profile.name}
                  className="h-14 w-14 rounded-2xl object-cover border border-[var(--border-hairline)] shadow-xs"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl avatar-soft font-editorial text-2xl font-medium shadow-xs">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
              )}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="mt-1.5 w-full btn-secondary rounded-lg px-2 py-1 text-[10px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Camera className="h-3 w-3 text-[var(--accent-primary)]" />
                <span>{t.photo}</span>
              </button>
            </div>

            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                {profile.fullName || profile.name}
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                {formatDisplayDate(profile.dob, store.lang)} ·{" "}
                {formatAge(profile.dob, store.lang)}
              </p>
              {profile.placeOfBirth && (
                <p className="text-xs text-[var(--ink-muted)]">
                  {profile.placeOfBirth}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <RouteFlagsBadge
                  fromCode={profile.fromCountry}
                  toCode={profile.currentCountry}
                />
                {profile.nurserySchool && (
                  <span className="text-xs text-[var(--ink-muted)]">
                    · {profile.nurserySchool}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openEditProfile}
            className="btn-secondary rounded-full px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Edit3 className="h-3 w-3 text-[var(--accent-primary)]" />
            <span>{t.edit}</span>
          </button>
        </div>
      </div>

      {/* Growth Card */}
      <div className="rounded-3xl bg-[var(--bg-surface)] p-5 border border-[var(--border-hairline)] shadow-[var(--shadow-card)] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-[var(--accent-primary)]" />
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              {t.growth}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setGrowthOpen(true)}
            className="btn-secondary rounded-full px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{t.addMeasurement}</span>
          </button>
        </div>

        {store.growth.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-paper)] p-4 text-center border border-dashed border-[var(--border-hairline)] space-y-1">
            <p className="text-xs font-medium text-[var(--ink-primary)]">
              No measurements recorded yet
            </p>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Track weight and height milestones for pediatric checkups.
            </p>
          </div>
        ) : (
          <>
            {latestGrowth && (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
                  <p className="font-mono text-lg font-semibold text-[var(--ink-primary)]">
                    {latestGrowth.weightKg} kg
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {formatDisplayDate(latestGrowth.date, store.lang)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-hairline)]">
                  <p className="font-mono text-lg font-semibold text-[var(--ink-primary)]">
                    {latestGrowth.heightCm} cm
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {store.growth.length} {t.measurements}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-1.5 divide-y divide-[var(--border-hairline)]">
              {(showAllGrowth ? store.growth : store.growth.slice(0, 3)).map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between text-xs px-1 py-1.5 text-[var(--ink-muted)] first:pt-0"
                >
                  <span className="font-medium text-[var(--ink-body)]">
                    {g.weightKg} kg · {g.heightCm} cm
                  </span>
                  <span className="font-mono text-[11px]">
                    {formatDisplayDate(g.date, store.lang)}
                  </span>
                </div>
              ))}
            </div>

            {store.growth.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAllGrowth(!showAllGrowth)}
                className="w-full text-center text-xs font-semibold text-[var(--accent-primary)] hover:underline pt-1 cursor-pointer"
              >
                {showAllGrowth
                  ? "Show less"
                  : `View all ${store.growth.length} measurements`}
              </button>
            )}
          </>
        )}
      </div>

      {/* Settings Heading + Card */}
      <div className="space-y-2.5">
        <h3 className="px-1 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          {t.settings}
        </h3>
        <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] divide-y divide-[var(--border-hairline)] overflow-hidden">
          {/* Language Picker with CustomSelect */}
          <div className="flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-3">
              <Globe className="h-4 w-4 text-[var(--ink-muted)]" />
              <span className="text-sm font-medium text-[var(--ink-primary)]">
                {t.language}
              </span>
            </div>
            <div className="w-40">
              <CustomSelect
                value={store.lang}
                onChange={(code) => setLang(code as "en" | "ru")}
                options={[
                  {
                    value: "en",
                    label: "English",
                    icon: <FlagIcon code="GB" className="w-4 h-3 rounded-[2px]" />,
                  },
                  {
                    value: "ru",
                    label: "Русский",
                    icon: <FlagIcon code="RU" className="w-4 h-3 rounded-[2px]" />,
                  },
                ]}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEncryptedText("");
              setBPass1("");
              setBPass2("");
              setBackupOpen(true);
            }}
            className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-paper)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Download className="h-4 w-4 text-[var(--ink-muted)]" />
              <span className="text-sm font-medium text-[var(--ink-primary)]">
                {t.exportBackup}
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--ink-subtle)]" />
          </button>

          <button
            type="button"
            onClick={() => setRestoreOpen(true)}
            className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-paper)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Upload className="h-4 w-4 text-[var(--ink-muted)]" />
              <span className="text-sm font-medium text-[var(--ink-primary)]">
                {t.restoreBackup}
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--ink-subtle)]" />
          </button>

          <button
            type="button"
            onClick={() => setActivityOpen(true)}
            className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-paper)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 text-left">
              <Activity className="h-4 w-4 text-[var(--ink-muted)]" />
              <div>
                <p className="text-sm font-medium text-[var(--ink-primary)]">
                  {t.activityLog}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  {t.activityLogSub}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--ink-subtle)]" />
          </button>

          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-paper)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-[var(--ink-muted)]" />
              <span className="text-sm font-medium text-[var(--ink-primary)]">
                {t.howWeProtect}
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--ink-subtle)]" />
          </button>

          {/* Disabled Biometric Toggle */}
          <div className="flex items-center justify-between px-5 py-3.5 opacity-60">
            <div className="flex items-center gap-3">
              <Fingerprint className="h-4 w-4 text-[var(--ink-muted)]" />
              <div>
                <p className="text-sm font-medium text-[var(--ink-primary)]">
                  {t.biometric}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  {t.biometricSub}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={false}
              disabled
              aria-label={t.biometric}
              className="h-5 w-9 rounded-full bg-[var(--border-input)] p-0.5 cursor-not-allowed"
            >
              <span className="block h-4 w-4 rounded-full bg-white" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleLoadDemo}
            className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-paper)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Database className="h-4 w-4 text-[var(--accent-primary)]" />
              <span className="text-sm font-medium text-[var(--accent-primary)]">
                {t.loadDemo}
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--ink-subtle)]" />
          </button>

          <button
            type="button"
            onClick={handleDeleteAll}
            className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[var(--status-danger-bg)]/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Trash2 className="h-4 w-4 text-[var(--status-danger)]" />
              <span className="text-sm font-medium text-[var(--status-danger)]">
                {t.deleteAll}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Consent Reconfirmation Prompt */}
      {profile.needsConsentReconfirm && (
        <div className="rounded-2xl bg-[var(--accent-soft)] p-4 border border-[var(--accent-primary)]/25 space-y-3">
          <p className="text-xs font-medium text-[var(--ink-primary)]">
            The child profile has changed. Confirm you are the parent or legal
            guardian of {profile.name}.
          </p>
          <button
            type="button"
            onClick={() => {
              confirmConsentReconfirm();
              showToast("Parental consent confirmed", "success");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>I confirm</span>
          </button>
        </div>
      )}

      {/* Enhanced Footer Info */}
      <div className="rounded-3xl bg-[var(--bg-surface)] p-5 border border-[var(--border-hairline)] shadow-xs space-y-3 text-xs leading-relaxed text-[var(--ink-muted)]">
        <div className="flex items-center gap-2 text-[var(--ink-primary)] font-semibold">
          <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>Local-First &amp; Private</span>
        </div>
        <p>
          Data is encrypted in this browser using AES-GCM and Web Crypto. For real production records, cloud sync and verified doctor access arrive after the UAE launch.
        </p>
        <div className="pt-2 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[var(--ink-subtle)]">
          <p className="font-mono">
            Parental consent: {formatDisplayDate(profile.consentRecordedAt || "2026-11-29", store.lang)} · {profile.consentVersion || "v2026-11-11"}
          </p>
          <p>
            Feedback:{" "}
            <a
              href="https://www.instagram.com/ler_chirk"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-primary)] font-semibold hover:underline inline-flex items-center gap-0.5"
            >
              @ler_chirk
            </a>
          </p>
        </div>
      </div>

      {/* Modal 12: Edit Profile */}
      <BottomSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Profile"
      >
        <form onSubmit={handleSaveProfile} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Child&apos;s name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Full name (as in passport)
            </label>
            <input
              type="text"
              value={editFullName}
              onChange={(e) => setEditFullName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <DatePicker
              label="Date of birth"
              value={editDob}
              onChange={setEditDob}
              placeholder="YYYY-MM-DD"
            />
            <p className="mt-1 text-[10px] text-[var(--ink-subtle)]">
              Year-month-day, e.g. 2024-09-14
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Place of birth
            </label>
            <input
              type="text"
              value={editPob}
              onChange={(e) => setEditPob(e.target.value)}
              placeholder="Moscow, Russia"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Nursery / school
            </label>
            <input
              type="text"
              value={editSchool}
              onChange={(e) => setEditSchool(e.target.value)}
              placeholder="Nursery or school name"
              className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CountrySelect
              label="from"
              value={editFrom}
              onChange={(code) => setEditFrom(code as CountryCode)}
            />
            <CountrySelect
              label="now in"
              value={editCurrent}
              onChange={(code) => setEditCurrent(code as CountryCode)}
            />
          </div>
          <button
            type="submit"
            className="w-full btn-primary rounded-2xl py-3 text-sm font-semibold cursor-pointer"
          >
            Save
          </button>
        </form>
      </BottomSheet>

      {/* Modal 13: Measurement */}
      <BottomSheet
        open={growthOpen}
        onClose={() => setGrowthOpen(false)}
        title="Measurement"
      >
        <form onSubmit={handleSaveGrowth} className="space-y-3.5">
          <div>
            <DatePicker
              label="Date"
              value={gDate}
              onChange={setGDate}
              placeholder="YYYY-MM-DD"
            />
            <p className="mt-1 text-[10px] text-[var(--ink-subtle)]">
              Year-month-day, e.g. 2024-09-14
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Weight, kg
              </label>
              <input
                type="number"
                step="0.1"
                value={gWeight}
                onChange={(e) => setGWeight(e.target.value)}
                placeholder="11.2"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm font-mono focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Height, cm
              </label>
              <input
                type="number"
                step="0.5"
                value={gHeight}
                onChange={(e) => setGHeight(e.target.value)}
                placeholder="82.5"
                className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm font-mono focus:border-[var(--accent-primary)] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full btn-primary rounded-2xl py-3 text-sm font-semibold cursor-pointer"
          >
            Save
          </button>
        </form>
      </BottomSheet>

      {/* Modal 14: Export Backup */}
      <BottomSheet
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        title="Backup"
      >
        <form onSubmit={handleEncryptBackup} className="space-y-4">
          <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
            Choose a password — without it nobody can read the backup, including
            us. Then send the text to yourself (notes, email). Document photos
            are not included.
          </p>
          <input
            type="password"
            value={bPass1}
            onChange={(e) => setBPass1(e.target.value)}
            placeholder="Password (min. 6 characters)"
            className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            value={bPass2}
            onChange={(e) => setBPass2(e.target.value)}
            placeholder="Repeat password"
            className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-[var(--accent-primary)] px-4 py-3 text-sm font-semibold text-white cursor-pointer"
          >
            Encrypt backup
          </button>

          {encryptedText && (
            <div className="space-y-2 pt-2">
              <textarea
                readOnly
                rows={4}
                value={encryptedText}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-paper)] p-3 font-mono text-[11px]"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleShareBackup}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(encryptedText);
                    showToast("Encrypted backup copied", "success");
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy backup text</span>
                </button>
              </div>
            </div>
          )}
        </form>
      </BottomSheet>

      {/* Modal 15: Restore Backup */}
      <BottomSheet
        open={restoreOpen}
        onClose={() => setRestoreOpen(false)}
        title="Restore"
      >
        <form onSubmit={handleRestoreBackup} className="space-y-4">
          <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
            Paste the backup text and enter its password. Current data will be
            replaced.
          </p>
          <textarea
            rows={4}
            value={rText}
            onChange={(e) => setRText(e.target.value)}
            placeholder="Paste encrypted backup JSON…"
            className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] p-3 font-mono text-xs"
          />
          <input
            type="password"
            value={rPass}
            onChange={(e) => setRPass(e.target.value)}
            placeholder="Backup password (if set)"
            className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-[var(--accent-primary)] px-4 py-3 text-sm font-semibold text-white cursor-pointer"
          >
            Restore
          </button>
        </form>
      </BottomSheet>

      {/* Modal 16: Activity Log */}
      <BottomSheet
        open={activityOpen}
        onClose={() => setActivityOpen(false)}
        title="Activity log"
        subtitle="Kept only on this phone, encrypted with the rest of the data."
      >
        {store.activityLog.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)]">No activity yet.</p>
        ) : (
          <div className="space-y-2">
            {store.activityLog.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-paper)] px-3.5 py-2.5 border border-[var(--border-hairline)]"
              >
                <span className="text-xs font-medium text-[var(--ink-primary)]">
                  {entry.action}
                </span>
                <span className="font-mono text-[10px] text-[var(--ink-subtle)] shrink-0">
                  {formatActivityTimestamp(entry.timestamp)}
                </span>
              </div>
            ))}
          </div>
        )}
      </BottomSheet>

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}
