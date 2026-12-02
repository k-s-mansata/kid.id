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

const PRIVACY_ITEMS = [
  {
    icon: Smartphone,
    title: "Your data stays on your phone",
    desc: "There is no server yet. Everything you enter is stored only on this device.",
  },
  {
    icon: Lock,
    title: "Encrypted",
    desc: "AES-256 encryption. iOS Keychain / Android Keystore on mobile; browser key in the web version.",
  },
  {
    icon: Fingerprint,
    title: "Face ID / fingerprint",
    desc: "Biometric lock protects access on mobile and re-locks after 1 minute in the background.",
  },
  {
    icon: FileCheck2,
    title: "You decide what to share",
    desc: "Nothing leaves the device unless you tap Share, PDF, QR, or FHIR export. Every export is logged locally.",
  },
  {
    icon: KeyRound,
    title: "Backups with a password",
    desc: "Encrypted with PBKDF2 + AES-256 + integrity check. Without your password, nobody can read it.",
  },
  {
    icon: EyeOff,
    title: "No ads, no selling",
    desc: "Built for parents and legal guardians only. Zero tracking, profiling, or advertising.",
  },
  {
    icon: Trash2,
    title: "Delete in one step",
    desc: 'Erase everything permanently at any time via Profile → "Delete child profile and all data".',
  },
  {
    icon: Globe2,
    title: "What will change",
    desc: "Future cloud sync and doctor link will run on a licensed UAE health cloud under UAE PDPL and ICT Health Law, with fresh consent.",
  },
];

export function PrivacyModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="How we protect your data"
      subtitle="Local-first architecture & privacy commitments"
    >
      <div className="list-group">
        {PRIVACY_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-3.5 p-4"
            >
              <span className="icon-tile">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h4 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                  {item.title}
                </h4>
                <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--ink-muted)]">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-5 text-center text-[12px] tabular text-[var(--ink-subtle)]">
        Policy version 2026-11-11 · KID.ID beta · kidid.tilda.ws
      </p>
    </BottomSheet>
  );
}
