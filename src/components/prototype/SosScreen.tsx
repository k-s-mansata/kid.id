"use client";

import React, { Suspense, lazy, useEffect, useState } from "react";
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
import { COUNTRIES, formatAge, formatDisplayDate, isEmergencyCardStarted } from "@/lib/data";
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
import { getCountryShortName } from "@/lib/countries";

// Phone validation metadata (~145 KB) loads only when the card is edited.
const loadPhoneInput = () => import("@/components/ui/PhoneInput");
const PhoneInput = lazy(() => loadPhoneInput().then((m) => ({ default: m.PhoneInput })));

function PhoneFieldFallback({ label }: { label: string }) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="field h-[50px] animate-pulse" />
    </div>
  );
}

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

/** Card-only words in the card's own language (EN / AR / RU). */
const CARD_EXTRA: Record<SosCardLang, { title: string; noneKnown: string; none: string; notProvided: string }> = {
  en: { title: "Medical ID", noneKnown: "None known", none: "None", notProvided: "Not provided" },
  ru: { title: "Медицинская карта", noneKnown: "Нет известных", none: "Нет", notProvided: "Не указано" },
  ar: { title: "الهوية الطبية", noneKnown: "لا يوجد", none: "لا يوجد", notProvided: "غير مُدخل" },
};

/**
 * "None known" / "None" in the card language; real values stay as typed. An empty
 * field reads "Not provided": a blank must never look like "no allergies".
 */
function cardValue(value: string, lang: SosCardLang): string {
  const extra = CARD_EXTRA[lang];
  const v = (value || "").trim().toLowerCase();
  if (!v) return extra.notProvided;
  if (v === "none known") return extra.noneKnown;
  if (v === "none") return extra.none;
  return value;
}

const COPY = {
  en: {
    removeTitle: (n: string) => `Remove ${n}?`,
    removeBody: (n: string, child: string) => `${n} will no longer be in ${child}'s trusted circle.`,
    remove: "Remove",
    removed: (n: string) => `Removed ${n} from trusted circle`,
    qrFailed: "Could not generate QR code",
    downloaded: (f: string) => `Downloaded ${f}`,
    lockFailed: "Could not generate lock-screen image",
    copied: "Medical ID text copied to clipboard",
    copyFailed: "Copy failed — select and copy manually",
    pdfReady: "Trilingual emergency PDF prepared",
    fhirReady: "FHIR IPS bundle downloaded",
    phoneLabels: { doctor: "Doctor phone", parent: "Parent phone", second: "Second contact phone" },
    badPhone: (label: string) => `${label} is not a valid number`,
    cardUpdated: "Emergency card updated",
    enterName: "Please enter a name",
    family: "Family",
    personAdded: "Added to trusted circle",
    cardLanguage: "Card language",
    cardLanguageHint: "Language a doctor or rescuer will read",
    langOptions: { en: "International", ar: "Arabic translation", ru: "Russian translation" },
    fullAccess: "Full access",
    emergencyOnly: "Emergency card only",
    editTitle: "Emergency card",
    bloodType: "Blood type",
    unknownBlood: "Unknown / not tested",
    allergies: "Allergies",
    allergiesPlaceholder: "e.g. Penicillin, peanuts (or None known)",
    conditions: "Medical conditions",
    conditionsPlaceholder: "e.g. Asthma, G6PD deficiency, or None",
    medications: "Regular medications",
    medicationsPlaceholder: "e.g. Ventolin inhaler 100 mcg as needed",
    pediatrician: "Pediatrician",
    pediatricianPlaceholder: "Doctor or clinic name",
    doctorPhone: "Doctor phone",
    parent: "Parent / primary contact",
    parentPlaceholder: "Parent full name",
    parentPhone: "Parent phone",
    second: "Second contact",
    secondPlaceholder: "Dad / relative / nanny",
    secondPhone: "Second contact phone",
    insurance: "Insurance provider",
    insurancePlaceholder: "e.g. Daman / Bupa / AXA",
    policy: "Policy number",
    policyPlaceholder: "e.g. POL-987654321",
    notes: "Special notes / instructions",
    notesPlaceholder: "Instructions for paramedics, e.g. carries EpiPen in backpack",
    save: "Save",
    qrAlt: "Emergency card QR code",
    qrPreview: "What a phone camera shows",
    qrBody: "Any phone camera reads it without internet or an app. The QR holds only emergency facts — blood type, allergies, medicines, contacts — no insurance or notes.",
    lockTitle: "Card without unlocking",
    lockIntro: "Two ways a rescuer or doctor can see vital facts while your phone is locked.",
    wallpaper: "1. Lock-screen wallpaper",
    wallpaperBody: "Save the picture and set it as your lock screen: blood type, allergies and your phone number are visible without unlocking.",
    downloadPicture: "Download picture",
    wallpaperNote: "Contains only blood type, allergies, conditions and emergency phone numbers — no passport or insurance details.",
    medicalId: "2. Your Medical ID",
    medicalIdBody: "Add these lines to your phone's built-in emergency card so anyone can open it from the lock screen.",
    iphone: "Health → profile picture → Medical ID → Edit → Medical Notes. Turn on Show When Locked.",
    android: "Settings → Safety & emergency → Medical information.",
    copyText: "Copy text",
    englishNote: "The text is in English so a doctor anywhere can read it.",
    circleTitle: "Trusted circle",
    name: "Name",
    role: "Role",
    rolePlaceholder: "Dad / nanny / grandma",
    access: "Access level",
    setupTitle: "Finish the emergency card",
    setupBody: "Add blood type, allergies and a parent's phone so a doctor or rescuer has what they need. Takes about a minute.",
    setupCta: "Fill in the card",
  },
  ru: {
    removeTitle: (n: string) => `Убрать: ${n}?`,
    removeBody: (n: string, child: string) => `${n} больше не будет в доверенном круге (${child}).`,
    remove: "Убрать",
    removed: (n: string) => `${n}: удалён(а) из доверенного круга`,
    qrFailed: "Не удалось создать QR-код",
    downloaded: (f: string) => `Скачан ${f}`,
    lockFailed: "Не удалось создать картинку для экрана блокировки",
    copied: "Текст Medical ID скопирован",
    copyFailed: "Не удалось скопировать — выделите текст вручную",
    pdfReady: "Экстренный PDF на трёх языках готов",
    fhirReady: "Файл FHIR IPS скачан",
    phoneLabels: { doctor: "Телефон врача", parent: "Телефон родителя", second: "Телефон второго контакта" },
    badPhone: (label: string) => `${label}: некорректный номер`,
    cardUpdated: "Экстренная карта обновлена",
    enterName: "Введите имя",
    family: "Семья",
    personAdded: "Добавлен(а) в доверенный круг",
    cardLanguage: "Язык карты",
    cardLanguageHint: "На каком языке её прочтёт врач или спасатель",
    langOptions: { en: "Международный", ar: "Арабский перевод", ru: "Русский перевод" },
    fullAccess: "Полный доступ",
    emergencyOnly: "Только экстренная карта",
    editTitle: "Экстренная карта",
    bloodType: "Группа крови",
    unknownBlood: "Неизвестно / не проверялась",
    allergies: "Аллергии",
    allergiesPlaceholder: "Например: пенициллин, арахис (или None known)",
    conditions: "Заболевания",
    conditionsPlaceholder: "Например: астма, дефицит G6PD или None",
    medications: "Постоянные лекарства",
    medicationsPlaceholder: "Например: ингалятор Вентолин 100 мкг по необходимости",
    pediatrician: "Педиатр",
    pediatricianPlaceholder: "Врач или клиника",
    doctorPhone: "Телефон врача",
    parent: "Родитель / основной контакт",
    parentPlaceholder: "Полное имя родителя",
    parentPhone: "Телефон родителя",
    second: "Второй контакт",
    secondPlaceholder: "Папа / родственник / няня",
    secondPhone: "Телефон второго контакта",
    insurance: "Страховая компания",
    insurancePlaceholder: "Например: Daman / Bupa / AXA",
    policy: "Номер полиса",
    policyPlaceholder: "Например: POL-987654321",
    notes: "Особые указания",
    notesPlaceholder: "Для врачей скорой, например: EpiPen в рюкзаке",
    save: "Сохранить",
    qrAlt: "QR-код экстренной карты",
    qrPreview: "Что покажет камера телефона",
    qrBody: "Его прочтёт камера любого телефона — без интернета и приложений. В QR только экстренные данные: группа крови, аллергии, лекарства, контакты. Без страховки и заметок.",
    lockTitle: "Карта без разблокировки",
    lockIntro: "Два способа показать важное спасателю или врачу, пока телефон заблокирован.",
    wallpaper: "1. Обои экрана блокировки",
    wallpaperBody: "Сохраните картинку и поставьте её на экран блокировки: группа крови, аллергии и ваш телефон будут видны без разблокировки.",
    downloadPicture: "Скачать картинку",
    wallpaperNote: "Только группа крови, аллергии, заболевания и экстренные номера — без паспорта и страховки.",
    medicalId: "2. Ваш Medical ID",
    medicalIdBody: "Добавьте эти строки во встроенную экстренную карту телефона — её можно открыть с экрана блокировки.",
    iphone: "Здоровье → фото профиля → Медкарта → Править → Медицинские заметки. Включите «Показ на заблокированном экране».",
    android: "Настройки → Безопасность и экстренные случаи → Медицинские данные.",
    copyText: "Скопировать текст",
    englishNote: "Текст на английском, чтобы его понял врач в любой стране.",
    circleTitle: "Доверенный круг",
    name: "Имя",
    role: "Роль",
    rolePlaceholder: "Папа / няня / бабушка",
    access: "Уровень доступа",
    setupTitle: "Заполните экстренную карту",
    setupBody: "Укажите группу крови, аллергии и телефон родителя — всё, что нужно врачу или спасателю. Это займёт около минуты.",
    setupCta: "Заполнить карту",
  },
};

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
  const c = COPY[store.lang];
  const profile = store.profile!;
  const card = store.emergencyCard;

  const [cardLang, setCardLang] = useState<SosCardLang>("en");

  // Fetch the phone field in the background so the edit sheet opens instantly.
  useEffect(() => {
    void loadPhoneInput();
  }, []);
  const labels = SOS_CARD_LABELS[cardLang];
  const countryMeta =
    COUNTRIES.find((c) => c.code === profile.currentCountry) || COUNTRIES[0];

  const handleRemovePerson = async (id: string, name: string) => {
    const confirmed = await showConfirm({
      title: c.removeTitle(name),
      description: c.removeBody(name, profile.name),
      confirmLabel: c.remove,
      destructive: true,
    });
    if (confirmed) {
      removeTrustedPerson(id);
      showToast(c.removed(name), "info");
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

  // Plain text so any camera shows it offline; English so any doctor can read it.
  const emergencyText = [
    "KID.ID · EMERGENCY MEDICAL CARD",
    profile.fullName || profile.name,
    profile.dob ? `Born ${formatDisplayDate(profile.dob, "en")} (${formatAge(profile.dob, "en")})` : "",
    `BLOOD: ${card.bloodType && card.bloodType !== "Unknown" ? card.bloodType : "Unknown"}`,
    `ALLERGIES: ${card.allergies?.trim() || "Not provided"}`,
    `CONDITIONS: ${card.conditions?.trim() || "Not provided"}`,
    card.medications?.trim() ? `MEDICATIONS: ${card.medications.trim()}` : "",
    card.parentPhone ? `CALL PARENT: ${card.parent || "Parent"} ${card.parentPhone}` : "",
    card.secondContactPhone ? `SECOND CONTACT: ${card.secondContact || "Contact"} ${card.secondContactPhone}` : "",
    card.pediatrician || card.doctorPhone
      ? `DOCTOR: ${[card.pediatrician, card.doctorPhone].filter(Boolean).join(" ")}`
      : "",
    countryMeta.emergencyButtons.length
      ? `${countryMeta.short} EMERGENCY: ${countryMeta.emergencyButtons
          .map((b) => `${b.kind === "emergency" ? "Emergency" : b.kind[0].toUpperCase() + b.kind.slice(1)} ${b.number}`)
          .join(" · ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const handleOpenQr = async () => {
    const payload = emergencyText;

    try {
      const { default: QRCode } = await import("qrcode");
      const url = await QRCode.toDataURL(payload, {
        width: 320,
        margin: 2,
        color: { dark: "#0B2E2D", light: "#FFFFFF" },
      });
      setQrDataUrl(url);
      setQrOpen(true);
      logActivity(`Emergency card shown as QR · ${cardLang.toUpperCase()}`);
    } catch {
      showToast(c.qrFailed, "error");
    }
  };

  const handleDownloadLockscreen = async () => {
    try {
      const blob = await generateLockscreenPng(store);
      downloadFile(`KIDID_lockscreen_${profile.name}.png`, blob, "image/png");
      logActivity("Lock-screen card / Medical ID text made");
      showToast(c.downloaded(`KIDID_lockscreen_${profile.name}.png`), "success");
    } catch {
      showToast(c.lockFailed, "error");
    }
  };

  const medicalIdText = [
    `My child ${profile.name} (born ${profile.dob ? formatDisplayDate(profile.dob, "en") : "—"}) may be with me.`,
    `Blood type: ${card.bloodType || "—"}`,
    `Allergies: ${card.allergies || "Not provided"}`,
    `Medical conditions: ${card.conditions || "Not provided"}`,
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
      showToast(c.copied, "success");
    } catch {
      showToast(c.copyFailed, "warning");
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
    showToast(c.pdfReady, "success");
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
    showToast(c.fhirReady, "success");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { isPhoneValueValid } = await loadPhoneInput();
    const badPhone = (
      [
        [c.phoneLabels.doctor, editForm.doctorPhone],
        [c.phoneLabels.parent, editForm.parentPhone],
        [c.phoneLabels.second, editForm.secondContactPhone],
      ] as const
    ).find(([, v]) => !isPhoneValueValid(v));
    if (badPhone) {
      showToast(c.badPhone(badPhone[0]), "warning");
      return;
    }
    updateEmergencyCard(editForm);
    setEditOpen(false);
    showToast(c.cardUpdated, "success");
  };

  const handleAddPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim()) {
      showToast(c.enterName, "warning");
      return;
    }
    addTrustedPerson({
      name: personName.trim(),
      role: personRole.trim() || c.family,
      access: personAccess,
    });
    setPersonName("");
    setPersonRole("");
    setPersonAccess("emergency");
    setCircleOpen(false);
    showToast(c.personAdded, "success");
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
            <p className="text-sm font-semibold text-[var(--ink-primary)]">{c.cardLanguage}</p>
            <p className="text-[12px] text-[var(--ink-muted)] truncate">
              {c.cardLanguageHint}
            </p>
          </div>
        </div>
        <div className="w-[150px] shrink-0">
          <CustomSelect
            value={cardLang}
            onChange={(val) => setCardLang(val as SosCardLang)}
            options={[
              { value: "en", label: "English (EN)", subtext: c.langOptions.en },
              { value: "ar", label: "العربية (AR)", subtext: c.langOptions.ar },
              { value: "ru", label: "Русский (RU)", subtext: c.langOptions.ru },
            ]}
          />
        </div>
      </div>

      {!isEmergencyCardStarted(card) && (
        <div className="no-print flex items-start gap-3.5 rounded-[var(--radius-xl)] bg-[var(--coral-50)] p-4 ring-1 ring-inset ring-[var(--coral-100)]">
          <span className="icon-tile icon-tile-coral">
            <Edit3 className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-[15px] font-semibold text-[var(--ink-primary)]">{c.setupTitle}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-muted)]">{c.setupBody}</p>
            </div>
            <button
              type="button"
              onClick={openEditModal}
              className="btn-coral inline-flex items-center gap-1.5 rounded-xl h-10 px-4 text-[13px] cursor-pointer"
            >
              <Edit3 className="h-4 w-4" />
              <span>{c.setupCta}</span>
            </button>
          </div>
        </div>
      )}

      {/* Emergency medical ID card */}
      <div data-guide="sos.card" dir={labels.dir} className="card overflow-hidden shadow-[var(--shadow-raised)]">
        <div className="relative overflow-hidden px-5 pt-4 pb-5 text-white" style={{ background: "var(--grad-sos)" }}>
          <div aria-hidden className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full border border-white/10" />
          <div className="relative flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white/90">
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
              {CARD_EXTRA[cardLang].title}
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
                {cardValue(card.allergies, cardLang)}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--bg-muted)] ring-1 ring-inset ring-[var(--border-hairline)] px-3 py-2 min-w-0">
              <p className="eyebrow">{labels.conditions}</p>
              <p className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                {cardValue(card.conditions, cardLang)}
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
            {labels.emergencyServices} · {getCountryShortName(countryMeta.code, cardLocale)}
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
                      {p.access === "full" ? c.fullAccess : c.emergencyOnly}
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
        title={c.editTitle}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <CustomSelect
            label={c.bloodType}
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
              { value: "Unknown", label: c.unknownBlood },
            ]}
          />

          <div>
            <label className="field-label">{c.allergies}</label>
            <input
              type="text"
              value={editForm.allergies}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, allergies: e.target.value }))
              }
              placeholder={c.allergiesPlaceholder}
              className="field"
            />
          </div>

          <div>
            <label className="field-label">{c.conditions}</label>
            <input
              type="text"
              value={editForm.conditions}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, conditions: e.target.value }))
              }
              placeholder={c.conditionsPlaceholder}
              className="field"
            />
          </div>

          <div>
            <label className="field-label">{c.medications}</label>
            <input
              type="text"
              value={editForm.medications}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, medications: e.target.value }))
              }
              placeholder={c.medicationsPlaceholder}
              className="field"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="field-label">{c.pediatrician}</label>
              <input
                type="text"
                value={editForm.pediatrician}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, pediatrician: e.target.value }))
                }
                placeholder={c.pediatricianPlaceholder}
                className="field"
              />
            </div>
            <Suspense fallback={<PhoneFieldFallback label={c.doctorPhone} />}>
            <PhoneInput
              label={c.doctorPhone}
              value={editForm.doctorPhone}
              onChange={(v) => setEditForm((prev) => ({ ...prev, doctorPhone: v }))}
              defaultCountry={profile.currentCountry}
            />
            </Suspense>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="field-label">{c.parent}</label>
              <input
                type="text"
                value={editForm.parent}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, parent: e.target.value }))
                }
                placeholder={c.parentPlaceholder}
                className="field"
              />
            </div>
            <Suspense fallback={<PhoneFieldFallback label={c.parentPhone} />}>
            <PhoneInput
              label={c.parentPhone}
              value={editForm.parentPhone}
              onChange={(v) => setEditForm((prev) => ({ ...prev, parentPhone: v }))}
              defaultCountry={profile.currentCountry}
            />
            </Suspense>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="field-label">{c.second}</label>
              <input
                type="text"
                value={editForm.secondContact}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, secondContact: e.target.value }))
                }
                placeholder={c.secondPlaceholder}
                className="field"
              />
            </div>
            <Suspense fallback={<PhoneFieldFallback label={c.secondPhone} />}>
            <PhoneInput
              label={c.secondPhone}
              value={editForm.secondContactPhone}
              onChange={(v) => setEditForm((prev) => ({ ...prev, secondContactPhone: v }))}
              defaultCountry={profile.currentCountry}
            />
            </Suspense>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="field-label">{c.insurance}</label>
              <input
                type="text"
                value={editForm.insurance}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, insurance: e.target.value }))
                }
                placeholder={c.insurancePlaceholder}
                className="field"
              />
            </div>
            <div>
              <label className="field-label">{c.policy}</label>
              <input
                type="text"
                value={editForm.policyNumber}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, policyNumber: e.target.value }))
                }
                placeholder={c.policyPlaceholder}
                className="field tabular"
              />
            </div>
          </div>

          <div>
            <label className="field-label">{c.notes}</label>
            <textarea
              rows={2}
              value={editForm.notes}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder={c.notesPlaceholder}
              className="field"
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

      {/* Modal 6: Show QR */}
      <BottomSheet
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title={c.editTitle}
      >
        <div className="flex flex-col items-center text-center space-y-4">
          {qrDataUrl && (
            <div className="rounded-[28px] bg-white p-4 ring-1 ring-[var(--border-hairline)] shadow-[var(--shadow-raised)]">
              <img
                src={qrDataUrl}
                alt={c.qrAlt}
                className="h-60 w-60 max-w-[70vw] max-h-[70vw]"
              />
            </div>
          )}
          <p className="text-[13px] leading-relaxed text-[var(--ink-muted)] max-w-xs">
            {c.qrBody}
          </p>
          <div className="w-full text-left">
            <p className="eyebrow mb-2">{c.qrPreview}</p>
            <pre className="whitespace-pre-wrap rounded-xl bg-[var(--bg-muted)] p-3.5 font-mono text-[12px] leading-relaxed text-[var(--ink-primary)] ring-1 ring-inset ring-[var(--border-hairline)]">
              {emergencyText}
            </pre>
          </div>
        </div>
      </BottomSheet>

      {/* Modal 7: Card without unlocking */}
      <BottomSheet
        open={lockOpen}
        onClose={() => setLockOpen(false)}
        title={c.lockTitle}
      >
        <div className="space-y-5">
          <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
            {c.lockIntro}
          </p>

          <div className="rounded-2xl bg-[var(--bg-muted)] p-4 ring-1 ring-inset ring-[var(--border-hairline)] space-y-3">
            <h4 className="text-[15px] font-semibold text-[var(--ink-primary)]">
              {c.wallpaper}
            </h4>
            <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
              {c.wallpaperBody}
            </p>
            <button
              type="button"
              onClick={handleDownloadLockscreen}
              className="w-full btn-deep inline-flex items-center justify-center gap-2 rounded-xl h-12 text-sm cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>{c.downloadPicture}</span>
            </button>
            <p className="text-[12px] text-[var(--ink-subtle)]">
              {c.wallpaperNote}
            </p>
          </div>

          <div className="rounded-2xl bg-[var(--bg-muted)] p-4 ring-1 ring-inset ring-[var(--border-hairline)] space-y-3">
            <h4 className="text-[15px] font-semibold text-[var(--ink-primary)]">
              {c.medicalId}
            </h4>
            <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
              {c.medicalIdBody}
            </p>
            <div className="text-[13px] leading-relaxed text-[var(--ink-muted)] space-y-1.5">
              <p>
                <strong>iPhone:</strong> {c.iphone}
              </p>
              <p>
                <strong>Android:</strong> {c.android}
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
              <span>{c.copyText}</span>
            </button>
            <p className="text-[12px] text-[var(--ink-subtle)]">
              {c.englishNote}
            </p>
          </div>
        </div>
      </BottomSheet>

      {/* Modal 8: Trusted Circle */}
      <BottomSheet
        open={circleOpen}
        onClose={() => setCircleOpen(false)}
        title={c.circleTitle}
      >
        <form onSubmit={handleAddPerson} className="space-y-4">
          <div>
            <label className="field-label">{c.name}</label>
            <input
              type="text"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder={c.name}
              className="field"
            />
          </div>
          <div>
            <label className="field-label">{c.role}</label>
            <input
              type="text"
              value={personRole}
              onChange={(e) => setPersonRole(e.target.value)}
              placeholder={c.rolePlaceholder}
              className="field"
            />
          </div>
          <div>
            <label className="field-label">{c.access}</label>
            <div className="segmented">
              <button
                type="button"
                onClick={() => setPersonAccess("emergency")}
                data-active={personAccess === "emergency"}
              >
                {c.emergencyOnly}
              </button>
              <button
                type="button"
                onClick={() => setPersonAccess("full")}
                data-active={personAccess === "full"}
              >
                {c.fullAccess}
              </button>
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
    </div>
  );
}
