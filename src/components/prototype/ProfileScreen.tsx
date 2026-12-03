"use client";

import React, { useRef, useState } from "react";
import {
  Activity,
  Camera,
  CircleHelp,
  CheckCircle2,
  ChevronRight,
  Copy,
  Database,
  Download,
  Edit3,
  Fingerprint,
  Lock,
  School,
  Weight,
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
  translateActivity,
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
import { ScreenHeader } from "@/components/ui/Screen";
import { useGuide } from "@/components/guide/GuideProvider";
import { GUIDE_COPY } from "@/components/guide/tours";
import { PrivacyModal } from "./PrivacyModal";

function SettingIcon({
  children,
  tone = "",
}: {
  children: React.ReactNode;
  tone?: string;
}) {
  return <span className={`icon-tile icon-tile-sm ${tone}`}>{children}</span>;
}

const COPY = {
  en: {
    photoUpdated: "Profile photo updated",
    profileUpdated: "Profile updated",
    invalidGrowth: "Please enter valid weight and height",
    measurementAdded: "Measurement added",
    passwordShort: "Password must be at least 6 characters",
    passwordMismatch: "Passwords do not match",
    backupCreated: "Encrypted backup created",
    encryptionFailed: "Encryption failed",
    backupTitle: (n: string) => `KID.ID encrypted backup (${n})`,
    backupCopied: "Encrypted backup copied",
    restored: "Data restored from encrypted backup",
    restoreFailed: "Invalid backup text or wrong password",
    demoTitle: "Load demo data",
    demoBody: "Replace current data with the demo set?",
    demoConfirm: "Load demo",
    demoLoaded: "Demo data reloaded",
    deleteTitle: "Delete child profile and all data",
    deleteBody: "Delete the child's profile, vaccinations, documents and emergency card from this device? This can't be undone.",
    deleteConfirm: "Delete all",
    deleted: "All local data deleted",
    noGrowthTitle: "No measurements recorded yet",
    noGrowthBody: "Track weight and height for pediatric check-ups.",
    kg: "kg",
    cm: "cm",
    showLess: "Show less",
    viewAll: (n: number) => `View all ${n} measurements`,
    reconfirm: (n: string) => `The child profile has changed. Confirm you are the parent or legal guardian of ${n}.`,
    consentConfirmed: "Parental consent confirmed",
    iConfirm: "I confirm",
    footerTitle: "Private by design",
    footerBody: "Records are encrypted on this device (AES-256-GCM, with a key the browser never exposes) and nothing is sent to a server. Backups are sealed with a password only you know. Cloud sync and verified doctor access arrive after the UAE launch.",
    consent: "Parental consent",
    feedback: "Feedback",
    profileTitle: "Profile",
    pob: "Place of birth",
    pobPlaceholder: "Moscow, Russia",
    school: "Nursery / school",
    schoolPlaceholder: "Nursery or school name",
    save: "Save",
    measurementTitle: "Measurement",
    date: "Date",
    dateHint: "Year-month-day, e.g. 2024-09-14",
    weight: "Weight, kg",
    height: "Height, cm",
    backupSheet: "Backup",
    backupIntro: "Choose a password — without it nobody can read the backup, including us. Then send the text to yourself (notes, email). Document photos are not included.",
    password: "Password (min. 6 characters)",
    repeatPassword: "Repeat password",
    encrypt: "Encrypt backup",
    share: "Share",
    copyBackup: "Copy backup text",
    restoreSheet: "Restore",
    restoreIntro: "Paste the backup text and enter its password. Current data will be replaced.",
    restorePlaceholder: "Paste encrypted backup JSON…",
    restorePassword: "Backup password (if set)",
    restore: "Restore",
    activityTitle: "Activity log",
    activitySub: "Kept only on this device, never sent anywhere.",
    noActivity: "No activity yet.",
  },
  ru: {
    photoUpdated: "Фото профиля обновлено",
    profileUpdated: "Профиль обновлён",
    invalidGrowth: "Введите корректные вес и рост",
    measurementAdded: "Измерение добавлено",
    passwordShort: "Пароль — минимум 6 символов",
    passwordMismatch: "Пароли не совпадают",
    backupCreated: "Зашифрованная копия создана",
    encryptionFailed: "Не удалось зашифровать",
    backupTitle: (n: string) => `Зашифрованная копия KID.ID (${n})`,
    backupCopied: "Зашифрованная копия скопирована",
    restored: "Данные восстановлены из копии",
    restoreFailed: "Неверный текст копии или пароль",
    demoTitle: "Загрузить демо-данные",
    demoBody: "Заменить текущие данные демо-набором?",
    demoConfirm: "Загрузить",
    demoLoaded: "Демо-данные загружены",
    deleteTitle: "Удалить профиль ребёнка и все данные",
    deleteBody: "Удалить профиль, прививки, документы и экстренную карту с этого устройства? Это действие нельзя отменить.",
    deleteConfirm: "Удалить всё",
    deleted: "Все данные на устройстве удалены",
    noGrowthTitle: "Измерений пока нет",
    noGrowthBody: "Отмечайте вес и рост к плановым осмотрам у педиатра.",
    kg: "кг",
    cm: "см",
    showLess: "Свернуть",
    viewAll: (n: number) => `Показать все (${n})`,
    reconfirm: (n: string) => `Профиль ребёнка изменился. Подтвердите, что вы родитель или законный представитель (${n}).`,
    consentConfirmed: "Согласие родителя подтверждено",
    iConfirm: "Подтверждаю",
    footerTitle: "Приватность по умолчанию",
    footerBody: "Записи зашифрованы на этом устройстве (AES-256-GCM, ключ браузер никому не выдаёт) и не отправляются на сервер. Резервные копии защищены паролем, который знаете только вы. Облачная синхронизация и доступ для врачей появятся после запуска в ОАЭ.",
    consent: "Согласие родителя",
    feedback: "Обратная связь",
    profileTitle: "Профиль",
    pob: "Место рождения",
    pobPlaceholder: "Москва, Россия",
    school: "Детский сад / школа",
    schoolPlaceholder: "Название сада или школы",
    save: "Сохранить",
    measurementTitle: "Измерение",
    date: "Дата",
    dateHint: "Год-месяц-день, например 2024-09-14",
    weight: "Вес, кг",
    height: "Рост, см",
    backupSheet: "Резервная копия",
    backupIntro: "Придумайте пароль — без него копию не прочтёт никто, включая нас. Затем отправьте текст себе (заметки, почта). Фото документов в копию не входят.",
    password: "Пароль (минимум 6 символов)",
    repeatPassword: "Повторите пароль",
    encrypt: "Зашифровать копию",
    share: "Поделиться",
    copyBackup: "Скопировать текст копии",
    restoreSheet: "Восстановление",
    restoreIntro: "Вставьте текст копии и введите пароль. Текущие данные будут заменены.",
    restorePlaceholder: "Вставьте зашифрованную копию (JSON)…",
    restorePassword: "Пароль копии (если задан)",
    restore: "Восстановить",
    activityTitle: "Журнал действий",
    activitySub: "Хранится только на этом устройстве и никуда не отправляется.",
    noActivity: "Пока ничего не происходило.",
  },
};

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
  const { openHub, completedCount, totalCount } = useGuide();
  const g = GUIDE_COPY[store.lang];
  const t = UI_COPY[store.lang].profile;
  const w = UI_COPY[store.lang].welcome;
  const c = COPY[store.lang];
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
        showToast(c.photoUpdated, "success");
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
    showToast(c.profileUpdated, "success");
  };

  const handleSaveGrowth = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(gWeight);
    const h = parseFloat(gHeight);
    if (Number.isNaN(w) || Number.isNaN(h)) {
      showToast(c.invalidGrowth, "warning");
      return;
    }
    addGrowth({ date: gDate, weightKg: w, heightCm: h });
    setGWeight("");
    setGHeight("");
    setGrowthOpen(false);
    showToast(c.measurementAdded, "success");
  };

  const handleEncryptBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bPass1.length < 6) {
      showToast(c.passwordShort, "warning");
      return;
    }
    if (bPass1 !== bPass2) {
      showToast(c.passwordMismatch, "error");
      return;
    }
    try {
      const cipher = await encryptBackup(store, bPass1);
      setEncryptedText(cipher);
      showToast(c.backupCreated, "success");
    } catch {
      showToast(c.encryptionFailed, "error");
    }
  };

  const handleShareBackup = async () => {
    if (!encryptedText) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: c.backupTitle(profile.name),
          text: encryptedText,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await navigator.clipboard.writeText(encryptedText);
    showToast(c.backupCopied, "success");
  };

  const handleRestoreBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const restored = await decryptBackup(rText, rPass);
      restoreStore(restored);
      setRestoreOpen(false);
      setRText("");
      setRPass("");
      showToast(c.restored, "success");
    } catch {
      showToast(c.restoreFailed, "error");
    }
  };

  const handleLoadDemo = async () => {
    const ok = await showConfirm({
      title: c.demoTitle,
      description: c.demoBody,
      confirmLabel: c.demoConfirm,
    });
    if (!ok) return;
    loadDemoData(true);
    onDemoLoaded?.();
    showToast(c.demoLoaded, "success");
  };

  const handleDeleteAll = async () => {
    const ok = await showConfirm({
      title: c.deleteTitle,
      description:
        c.deleteBody,
      confirmLabel: c.deleteConfirm,
      destructive: true,
    });
    if (!ok) return;
    deleteAllData();
    showToast(c.deleted, "info");
  };

  return (
    <div className="stagger space-y-5">
      <ScreenHeader title={t.heading} />

      {/* Child profile card */}
      <div data-guide="profile.card" className="card overflow-hidden">
        <div className="h-16 bg-[var(--grad-deep)]" style={{ background: "var(--grad-deep)" }} />
        <div className="px-5 pb-5">
          <div className="-mt-9 flex items-end justify-between gap-3">
            <div className="relative">
              {profile.photoDataUrl ? (
                <img
                  src={profile.photoDataUrl}
                  alt={profile.name}
                  className="h-[72px] w-[72px] rounded-[22px] object-cover ring-4 ring-white shadow-[var(--shadow-raised)]"
                />
              ) : (
                <div className="flex h-[72px] w-[72px] items-center justify-center rounded-[22px] avatar-soft text-[32px] ring-4 ring-white shadow-[var(--shadow-raised)]">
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
                className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[var(--teal-700)] ring-1 ring-[var(--border-hairline)] shadow-[var(--shadow-raised)] hover:bg-[var(--teal-25)] cursor-pointer"
                aria-label={t.photo}
                title={t.photo}
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={openEditProfile}
              className="btn-secondary rounded-full h-9 px-3.5 text-[13px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5 text-[var(--teal-600)]" />
              <span>{t.edit}</span>
            </button>
          </div>

          <h2 className="mt-3.5 font-editorial text-[24px] leading-tight font-semibold text-[var(--ink-primary)]">
            {profile.fullName || profile.name}
          </h2>
          <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
            {formatDisplayDate(profile.dob, store.lang)} · {formatAge(profile.dob, store.lang)}
            {profile.placeOfBirth ? ` · ${profile.placeOfBirth}` : ""}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <RouteFlagsBadge fromCode={profile.fromCountry} toCode={profile.currentCountry} />
            {profile.nurserySchool && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-body)]">
                <School className="h-3.5 w-3.5 text-[var(--ink-subtle)]" />
                {profile.nurserySchool}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Growth */}
      <section data-guide="profile.growth" className="card p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="icon-tile">
              <Ruler className="h-5 w-5" />
            </span>
            <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">{t.growth}</h3>
          </div>
          <button
            type="button"
            onClick={() => setGrowthOpen(true)}
            className="btn-secondary rounded-full h-9 px-3.5 text-[13px] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[var(--teal-600)]" />
            <span>{t.addMeasurement}</span>
          </button>
        </div>

        {store.growth.length === 0 ? (
          <div className="rounded-2xl p-5 text-center border border-dashed border-[var(--border-strong)] space-y-1">
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              {c.noGrowthTitle}
            </p>
            <p className="text-[13px] text-[var(--ink-muted)]">
              {c.noGrowthBody}
            </p>
          </div>
        ) : (
          <>
            {latestGrowth && (
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { icon: Weight, value: latestGrowth.weightKg, unit: c.kg, sub: formatDisplayDate(latestGrowth.date, store.lang) },
                  { icon: Ruler, value: latestGrowth.heightCm, unit: c.cm, sub: `${store.growth.length} ${t.measurements}` },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <div key={m.unit} className="rounded-2xl bg-[var(--bg-muted)] ring-1 ring-inset ring-[var(--border-hairline)] p-3.5">
                      <Icon className="h-4 w-4 text-[var(--teal-500)]" />
                      <p className="mt-2 text-[24px] font-semibold leading-none text-[var(--ink-primary)]">
                        {m.value}
                        <span className="ml-1 text-sm font-medium text-[var(--ink-subtle)]">{m.unit}</span>
                      </p>
                      <p className="mt-1.5 text-[12px] text-[var(--ink-muted)]">{m.sub}</p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="divide-y divide-[var(--border-hairline)]">
              {(showAllGrowth ? store.growth : store.growth.slice(0, 3)).map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between py-2.5 text-[13px]"
                >
                  <span className="font-semibold text-[var(--ink-body)] tabular">
                    {g.weightKg} {c.kg} <span className="mx-1 text-[var(--ink-faint)]">·</span> {g.heightCm} {c.cm}
                  </span>
                  <span className="text-[12px] text-[var(--ink-subtle)] tabular">
                    {formatDisplayDate(g.date, store.lang)}
                  </span>
                </div>
              ))}
            </div>

            {store.growth.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAllGrowth(!showAllGrowth)}
                className="w-full btn-ghost rounded-xl h-10 text-[13px] text-[var(--teal-700)] cursor-pointer"
              >
                {showAllGrowth ? c.showLess : c.viewAll(store.growth.length)}
              </button>
            )}
          </>
        )}
      </section>

      {/* Settings */}
      <section className="space-y-2.5">
        <h3 className="section-label">{t.settings}</h3>
        <div className="list-group">
          <div data-guide="profile.language" className="list-row">
            <div className="flex items-center gap-3">
              <SettingIcon><Globe className="h-4 w-4" /></SettingIcon>
              <span className="text-[15px] font-medium text-[var(--ink-primary)]">{t.language}</span>
            </div>
            <div className="w-[150px]">
              <CustomSelect
                value={store.lang}
                onChange={(code) => setLang(code as "en" | "ru")}
                options={[
                  {
                    value: "en",
                    label: "English",
                    icon: <FlagIcon code="GB" className="w-[18px] h-[13px] rounded-[3px]" />,
                  },
                  {
                    value: "ru",
                    label: "Русский",
                    icon: <FlagIcon code="RU" className="w-[18px] h-[13px] rounded-[3px]" />,
                  },
                ]}
              />
            </div>
          </div>

          {[
            {
              icon: Download,
              label: t.exportBackup,
              guide: "profile.backup",
              onClick: () => {
                setEncryptedText("");
                setBPass1("");
                setBPass2("");
                setBackupOpen(true);
              },
            },
            { icon: Upload, label: t.restoreBackup, onClick: () => setRestoreOpen(true) },
            { icon: Activity, label: t.activityLog, sub: t.activityLogSub, guide: "profile.activity", onClick: () => setActivityOpen(true) },
            { icon: ShieldCheck, label: t.howWeProtect, guide: "profile.privacy", onClick: () => setPrivacyOpen(true) },
            { icon: CircleHelp, label: g.rowLabel, sub: `${g.rowSub} · ${completedCount}/${totalCount}`, guide: undefined, onClick: openHub },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <button key={row.label} type="button" onClick={row.onClick} data-guide={row.guide} className="list-row cursor-pointer">
                <div className="flex min-w-0 items-center gap-3 text-left">
                  <SettingIcon><Icon className="h-4 w-4" /></SettingIcon>
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-[var(--ink-primary)]">{row.label}</p>
                    {row.sub && <p className="text-[12px] text-[var(--ink-muted)]">{row.sub}</p>}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-faint)]" />
              </button>
            );
          })}

          <div className="list-row">
            <div className="flex min-w-0 items-center gap-3 opacity-60">
              <SettingIcon tone="icon-tile-neutral"><Fingerprint className="h-4 w-4" /></SettingIcon>
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-[var(--ink-primary)]">{t.biometric}</p>
                <p className="text-[12px] text-[var(--ink-muted)]">{t.biometricSub}</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={false}
              disabled
              aria-label={t.biometric}
              className="h-[30px] w-[50px] shrink-0 rounded-full bg-[var(--border-strong)] p-[3px] cursor-not-allowed opacity-70"
            >
              <span className="block h-6 w-6 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)]" />
            </button>
          </div>
        </div>

        <div className="list-group">
          <button type="button" onClick={handleLoadDemo} className="list-row cursor-pointer">
            <div className="flex items-center gap-3">
              <SettingIcon><Database className="h-4 w-4" /></SettingIcon>
              <span className="text-[15px] font-semibold text-[var(--teal-700)]">{t.loadDemo}</span>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-faint)]" />
          </button>
          <button
            type="button"
            onClick={handleDeleteAll}
            data-guide="profile.delete"
            className="list-row cursor-pointer hover:!bg-[var(--status-danger-bg)]/60"
          >
            <div className="flex items-center gap-3">
              <SettingIcon tone="icon-tile-danger"><Trash2 className="h-4 w-4" /></SettingIcon>
              <span className="text-[15px] font-semibold text-[var(--status-danger)]">{t.deleteAll}</span>
            </div>
          </button>
        </div>
      </section>

      {/* Consent reconfirmation */}
      {profile.needsConsentReconfirm && (
        <div className="rounded-[var(--radius-xl)] bg-[var(--teal-25)] p-4 ring-1 ring-inset ring-[var(--teal-200)] space-y-3">
          <p className="text-[13px] font-medium leading-relaxed text-[var(--ink-primary)]">
            {c.reconfirm(profile.name)}
          </p>
          <button
            type="button"
            onClick={() => {
              confirmConsentReconfirm();
              showToast(c.consentConfirmed, "success");
            }}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl h-10 px-4 text-[13px] cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{c.iConfirm}</span>
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="rounded-[var(--radius-xl)] bg-[var(--bg-subtle)] p-4 space-y-3 text-[13px] leading-relaxed text-[var(--ink-muted)]">
        <div className="flex items-center gap-2 text-[var(--ink-primary)] font-semibold">
          <Lock className="h-4 w-4 text-[var(--teal-600)]" />
          <span>{c.footerTitle}</span>
        </div>
        <p>
          {c.footerBody}
        </p>
        <div className="pt-3 border-t border-[var(--border-strong)]/60 flex flex-col gap-1.5 text-[12px] text-[var(--ink-subtle)]">
          <p>
            {c.consent}: {formatDisplayDate(profile.consentRecordedAt || "2026-11-29", store.lang)} · {profile.consentVersion || "v2026-11-11"}
          </p>
          <p>
            {c.feedback}:{" "}
            <a
              href="https://www.instagram.com/ler_chirk"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--teal-700)] font-semibold hover:underline"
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
        title={c.profileTitle}
      >
        <form onSubmit={handleSaveProfile} className="space-y-3.5">
          <div>
            <label className="field-label">
              {w.childName}
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <label className="field-label">
              {w.fullName}
            </label>
            <input
              type="text"
              value={editFullName}
              onChange={(e) => setEditFullName(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <DatePicker
              label={w.dob}
              value={editDob}
              onChange={setEditDob}
            />
            <p className="field-hint">
              {c.dateHint}
            </p>
          </div>
          <div>
            <label className="field-label">
              {c.pob}
            </label>
            <input
              type="text"
              value={editPob}
              onChange={(e) => setEditPob(e.target.value)}
              placeholder={c.pobPlaceholder}
              className="field"
            />
          </div>
          <div>
            <label className="field-label">
              {c.school}
            </label>
            <input
              type="text"
              value={editSchool}
              onChange={(e) => setEditSchool(e.target.value)}
              placeholder={c.schoolPlaceholder}
              className="field"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CountrySelect
              label={w.from}
              value={editFrom}
              onChange={(code) => setEditFrom(code as CountryCode)}
            />
            <CountrySelect
              label={w.nowIn}
              value={editCurrent}
              onChange={(code) => setEditCurrent(code as CountryCode)}
            />
          </div>
          <button
            type="submit"
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
          >
            {c.save}
          </button>
        </form>
      </BottomSheet>

      {/* Modal 13: Measurement */}
      <BottomSheet
        open={growthOpen}
        onClose={() => setGrowthOpen(false)}
        title={c.measurementTitle}
      >
        <form onSubmit={handleSaveGrowth} className="space-y-3.5">
          <div>
            <DatePicker
              label={c.date}
              value={gDate}
              onChange={setGDate}
            />
            <p className="field-hint">
              {c.dateHint}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label">
                {c.weight}
              </label>
              <input
                type="number"
                step="0.1"
                value={gWeight}
                onChange={(e) => setGWeight(e.target.value)}
                placeholder="11.2"
                className="field tabular"
              />
            </div>
            <div>
              <label className="field-label">
                {c.height}
              </label>
              <input
                type="number"
                step="0.5"
                value={gHeight}
                onChange={(e) => setGHeight(e.target.value)}
                placeholder="82.5"
                className="field tabular"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
          >
            {c.save}
          </button>
        </form>
      </BottomSheet>

      {/* Modal 14: Export Backup */}
      <BottomSheet
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        title={c.backupSheet}
      >
        <form onSubmit={handleEncryptBackup} className="space-y-4">
          <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
            {c.backupIntro}
          </p>
          <input
            type="password"
            value={bPass1}
            onChange={(e) => setBPass1(e.target.value)}
            placeholder={c.password}
            className="field"
          />
          <input
            type="password"
            value={bPass2}
            onChange={(e) => setBPass2(e.target.value)}
            placeholder={c.repeatPassword}
            className="field"
          />
          <button
            type="submit"
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
          >
            {c.encrypt}
          </button>

          {encryptedText && (
            <div className="space-y-2 pt-2">
              <textarea
                readOnly
                rows={4}
                value={encryptedText}
                className="field tabular text-[13px]"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleShareBackup}
                  className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl h-12 px-3 text-sm cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  <span>{c.share}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(encryptedText);
                    showToast(c.backupCopied, "success");
                  }}
                  className="btn-secondary inline-flex items-center justify-center gap-2 rounded-xl h-12 px-3 text-sm cursor-pointer"
                >
                  <Copy className="h-4 w-4" />
                  <span>{c.copyBackup}</span>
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
        title={c.restoreSheet}
      >
        <form onSubmit={handleRestoreBackup} className="space-y-4">
          <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
            {c.restoreIntro}
          </p>
          <textarea
            rows={4}
            value={rText}
            onChange={(e) => setRText(e.target.value)}
            placeholder={c.restorePlaceholder}
            className="field tabular text-[13px]"
          />
          <input
            type="password"
            value={rPass}
            onChange={(e) => setRPass(e.target.value)}
            placeholder={c.restorePassword}
            className="field"
          />
          <button
            type="submit"
            className="w-full btn-primary rounded-2xl h-[52px] text-[15px] cursor-pointer"
          >
            {c.restore}
          </button>
        </form>
      </BottomSheet>

      {/* Modal 16: Activity Log */}
      <BottomSheet
        open={activityOpen}
        onClose={() => setActivityOpen(false)}
        title={c.activityTitle}
        subtitle={c.activitySub}
      >
        {store.activityLog.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--border-strong)] p-5 text-center text-[13px] text-[var(--ink-muted)]">{c.noActivity}</p>
        ) : (
          <div className="space-y-2">
            {store.activityLog.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-muted)] px-3.5 py-3 ring-1 ring-inset ring-[var(--border-hairline)]"
              >
                <span className="text-[13px] font-medium text-[var(--ink-primary)]">
                  {translateActivity(entry.action, store.lang)}
                </span>
                <span className="text-[12px] tabular text-[var(--ink-subtle)] shrink-0">
                  {formatActivityTimestamp(entry.timestamp, store.lang)}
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
