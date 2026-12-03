"use client";

import React from "react";
import {
  EyeOff,
  FileCheck2,
  Fingerprint,
  Globe2,
  KeyRound,
  Lock,
  Smartphone,
  Trash2,
} from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { useAppLang } from "@/context/KidIdContext";

const ICONS = [Smartphone, Lock, Fingerprint, FileCheck2, KeyRound, EyeOff, Trash2, Globe2];

const COPY = {
  en: {
    title: "How we protect your data",
    subtitle: "Local-first architecture & privacy commitments",
    policy: "Policy version",
    items: [
      ["Your data stays on your phone", "There is no server yet. Everything you enter is stored only on this device."],
      ["Encrypted", "AES-256 encryption. iOS Keychain / Android Keystore on mobile; a non-exportable browser key in the web version."],
      ["Face ID / fingerprint", "Biometric lock protects access on mobile and re-locks after 1 minute in the background."],
      ["You decide what to share", "Nothing leaves the device unless you tap Share, PDF, QR or FHIR export. Every export is logged on the device."],
      ["Backups with a password", "Encrypted with PBKDF2 + AES-256 + integrity check. Without your password, nobody can read it."],
      ["No ads, no selling", "Built for parents and legal guardians only. Zero tracking, profiling or advertising."],
      ["Delete in one step", "Erase everything permanently at any time via Profile → “Delete child profile and all data”."],
      ["What will change", "Future cloud sync and doctor link will run on a licensed UAE health cloud under UAE PDPL and ICT Health Law, with fresh consent."],
    ],
  },
  ru: {
    title: "Как мы защищаем данные",
    subtitle: "Данные на устройстве и наши обязательства",
    policy: "Версия политики",
    items: [
      ["Данные остаются в телефоне", "Сервера пока нет. Всё, что вы вводите, хранится только на этом устройстве."],
      ["Шифрование", "Шифрование AES-256. iOS Keychain / Android Keystore в мобильном приложении; неизвлекаемый ключ браузера в веб-версии."],
      ["Face ID / отпечаток", "Биометрия защищает доступ в мобильном приложении и блокирует его через 1 минуту в фоне."],
      ["Вы решаете, чем делиться", "Данные покидают устройство, только когда вы нажимаете «Поделиться», PDF, QR или экспорт FHIR. Каждый экспорт записывается в журнал на устройстве."],
      ["Копии с паролем", "Шифрование PBKDF2 + AES-256 с проверкой целостности. Без вашего пароля копию не прочтёт никто."],
      ["Без рекламы и продажи данных", "Только для родителей и законных представителей. Никакого трекинга, профилирования и рекламы."],
      ["Удаление в один шаг", "Удалите всё навсегда в любой момент: Профиль → «Удалить профиль и все данные»."],
      ["Что изменится", "Облачная синхронизация и доступ для врача будут работать в лицензированном медицинском облаке ОАЭ по закону PDPL и ICT Health Law — с новым согласием."],
    ],
  },
};

export function PrivacyModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const c = COPY[useAppLang()];
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={c.title}
      subtitle={c.subtitle}
    >
      <div className="list-group">
        {c.items.map(([title, desc], i) => {
          const Icon = ICONS[i];
          return (
            <div
              key={title}
              className="flex items-start gap-3.5 p-4"
            >
              <span className="icon-tile">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h4 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                  {title}
                </h4>
                <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--ink-muted)]">
                  {desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-5 text-center text-[12px] tabular text-[var(--ink-subtle)]">
        {c.policy} 2026-11-11 · KID.ID beta · kidid.tilda.ws
      </p>
    </BottomSheet>
  );
}
