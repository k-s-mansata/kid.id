import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Droplet,
  FileText,
  Globe2,
  HeartPulse,
  Lock,
  Pill,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Syringe,
  Home,
  User,
} from "lucide-react";
import { FlagIcon } from "@/lib/countries";
import { RouteFlagsBadge } from "@/components/ui/CountryBadge";
import { Logo, LogoMark } from "@/components/ui/Logo";

const PILLARS = [
  {
    icon: Syringe,
    eyebrow: "IMMUNIZATION",
    title: "Cross-border vaccination schedules",
    desc: "Compare your child's recorded doses against UAE, Russia, UK, US, and Germany schedules. Spot gaps and export calendar reminders or clinic-ready PDFs.",
    tile: "",
  },
  {
    icon: ShieldAlert,
    eyebrow: "EMERGENCY SOS",
    title: "Offline card in English, Arabic & Russian",
    desc: "Switch card labels live for any ER doctor, generate an offline QR code, download a lock-screen wallpaper, or export an IPS FHIR summary.",
    tile: "icon-tile-coral",
  },
  {
    icon: Pill,
    eyebrow: "MEDICINES",
    title: "Local brand equivalents anywhere",
    desc: "Look up familiar pediatric medicines by home brand or active ingredient and see exact pharmacy equivalents across multiple countries.",
    tile: "",
  },
  {
    icon: FileText,
    eyebrow: "DOCUMENT VAULT",
    title: "Birth certificates, visas & insurance",
    desc: "Keep essential family documents categorized with language tags, expiry reminders, and local-only file attachments.",
    tile: "",
  },
];

const PRIVACY_POINTS = [
  {
    title: "Zero server uploads",
    desc: "All records stay encrypted on your device. Nothing is sent to third-party servers or analytics.",
  },
  {
    title: "Password-encrypted backups",
    desc: "Export a PBKDF2 + AES-256-GCM encrypted backup anytime to move safely between devices.",
  },
  {
    title: "Local activity audit",
    desc: "Every PDF, QR, calendar, or FHIR export is logged locally so you always know what left the device.",
  },
];

const COUNTRY_CODES = ["AE", "RU", "GB", "US", "DE"];

/** Static, illustrative phone preview of the Home screen. */
function PhonePreview() {
  return (
    <div className="relative mx-auto w-[300px] sm:w-[320px]">
      {/* glow */}
      <div
        aria-hidden
        className="absolute -inset-10 -z-10 rounded-full opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(50% 50% at 50% 50%, rgba(22,133,126,0.35) 0%, rgba(22,133,126,0) 70%)",
        }}
      />
      <div className="rounded-[46px] bg-[#0b1413] p-[10px] shadow-[0_40px_80px_-20px_rgba(6,34,33,0.45),0_0_0_1px_rgba(255,255,255,0.06)_inset]">
        <div className="relative overflow-hidden rounded-[37px] bg-[var(--bg-paper)]">
          {/* status bar */}
          <div className="flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-semibold text-[var(--ink-primary)]">
            <span>9:41</span>
            <span className="absolute left-1/2 top-2 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-[#0b1413]" />
            <span className="flex items-center gap-1">
              <span className="h-2 w-3.5 rounded-[2px] border border-[var(--ink-primary)]/70" />
            </span>
          </div>
          {/* app header */}
          <div className="flex items-center justify-center py-2.5 border-b border-[var(--border-hairline)]">
            <Logo size={20} wordmarkClassName="text-[13px]" />
          </div>

          <div className="space-y-2.5 p-3.5 text-left">
            {/* hero */}
            <div className="card-deep p-3.5">
              <div className="relative flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 ring-1 ring-inset ring-white/20 font-editorial text-lg font-semibold text-white">
                  A
                </span>
                <div className="min-w-0">
                  <p className="font-editorial text-[17px] font-semibold leading-tight text-white">Alisa</p>
                  <div className="mt-1 flex items-center gap-1.5 text-[10px] text-white/80">
                    <span>2y 3m</span>
                    <RouteFlagsBadge tone="glass" fromCode="RU" toCode="AE" className="!text-[10px] !py-0.5" />
                  </div>
                </div>
              </div>
              <div className="relative mt-3 grid grid-cols-3 rounded-xl bg-white/[0.06] ring-1 ring-inset ring-white/10 divide-x divide-white/10 text-center">
                {[
                  ["21", "done", "text-[#7fe0b3]"],
                  ["11", "due", "text-[#ffc677]"],
                  ["4", "docs", "text-white"],
                ].map(([n, l, c]) => (
                  <div key={l} className="py-2">
                    <p className={`text-[15px] font-semibold leading-none ${c}`}>{n}</p>
                    <p className="mt-1 text-[8.5px] font-medium uppercase tracking-wider text-white/55">{l}</p>
                  </div>
                ))}
              </div>
              <div className="relative mt-2.5 h-1 rounded-full bg-white/10">
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#5fd3a0] to-[#9be8c5]" />
              </div>
            </div>

            {/* sos */}
            <div
              className="flex items-center gap-2.5 rounded-2xl p-3 text-white shadow-[var(--shadow-coral)]"
              style={{ background: "var(--grad-sos)" }}
            >
              <span className="icon-tile icon-tile-glass h-8 w-8 rounded-[10px]">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold leading-tight">Emergency card</p>
                <p className="text-[10px] text-white/80">A (II) Rh+ · None known</p>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[var(--coral-600)]">
                <QrCode className="h-3.5 w-3.5" />
              </span>
            </div>

            {/* list */}
            <div className="list-group !rounded-2xl">
              {[
                [Syringe, "Vaccinations", "21 done · 11 due"],
                [Pill, "Medicines", "Local equivalents"],
                [FileText, "Documents", "4"],
              ].map(([Icon, title, sub]) => {
                const I = Icon as React.ComponentType<{ className?: string }>;
                return (
                  <div key={title as string} className="flex items-center gap-2.5 px-3 py-2.5">
                    <span className="icon-tile h-7 w-7 rounded-lg">
                      <I className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11.5px] font-semibold text-[var(--ink-primary)] leading-tight">{title as string}</p>
                      <p className="text-[9.5px] text-[var(--ink-muted)]">{sub as string}</p>
                    </div>
                    <ChevronRight className="h-3 w-3 text-[var(--ink-faint)]" />
                  </div>
                );
              })}
            </div>
          </div>

          {/* tab bar */}
          <div className="grid grid-cols-6 border-t border-[var(--border-hairline)] bg-white/90 px-1 pt-2 pb-4">
            {[Home, HeartPulse, ShieldAlert, Pill, FileText, User].map((I, i) => (
              <span key={i} className="flex justify-center">
                <span
                  className={`flex h-6 w-9 items-center justify-center rounded-full ${
                    i === 0
                      ? "bg-[var(--teal-50)] text-[var(--teal-700)]"
                      : i === 2
                      ? "text-[var(--coral-500)]"
                      : "text-[var(--ink-faint)]"
                  }`}
                >
                  <I className="h-3.5 w-3.5" />
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* floating chips */}
      <div className="absolute -left-6 sm:-left-16 top-[38%] hidden min-[420px]:flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 shadow-[var(--shadow-raised)] ring-1 ring-[var(--border-hairline)] animate-screen-enter">
        <span className="icon-tile icon-tile-success h-8 w-8 rounded-lg">
          <HeartPulse className="h-4 w-4" />
        </span>
        <div className="text-left">
          <p className="text-[12px] font-semibold text-[var(--ink-primary)] leading-tight">21 vaccines</p>
          <p className="text-[10.5px] text-[var(--ink-muted)]">Schedule checked</p>
        </div>
      </div>
      <div className="absolute -right-4 sm:-right-14 bottom-[18%] hidden min-[420px]:flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 shadow-[var(--shadow-raised)] ring-1 ring-[var(--border-hairline)] animate-screen-enter [animation-delay:120ms]">
        <span className="icon-tile icon-tile-coral h-8 w-8 rounded-lg">
          <Droplet className="h-4 w-4" />
        </span>
        <div className="text-left">
          <p className="text-[12px] font-semibold text-[var(--ink-primary)] leading-tight">SOS Ready</p>
          <p className="text-[10.5px] text-[var(--ink-muted)]">EN · AR · RU</p>
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  return (
    <div className="min-h-dvh bg-[var(--bg-paper)] text-[var(--ink-body)] overflow-x-hidden">
      {/* Navbar */}
      <header className="sticky top-0 z-40 pt-[calc(env(safe-area-inset-top)+0.75rem)] px-3 sm:px-4">
        <nav className="mx-auto max-w-5xl flex items-center justify-between rounded-full bg-white/80 backdrop-blur-xl backdrop-saturate-150 pl-3 pr-1.5 py-1.5 ring-1 ring-[var(--border-hairline)] shadow-[var(--shadow-card)]">
          <Link href="/" className="flex items-center" aria-label="KID.ID home">
            <Logo size={32} />
          </Link>

          <div className="hidden md:flex items-center gap-1 text-[14px] font-medium text-[var(--ink-muted)]">
            {[
              ["#capabilities", "Capabilities"],
              ["#privacy", "Privacy"],
              ["#schedules", "Countries"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3.5 py-2 hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                {label}
              </a>
            ))}
          </div>

          <Link
            href="/app"
            className="btn-primary inline-flex items-center gap-1.5 rounded-full h-10 px-4 sm:px-5 text-[14px]"
          >
            <span>Try Now</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative">
        <div aria-hidden className="absolute inset-x-0 top-0 h-[640px] bg-dots [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-6 pt-12 sm:pt-20 pb-16 sm:pb-24 grid lg:grid-cols-[1.1fr_1fr] gap-14 lg:gap-10 items-center">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-white pl-1.5 pr-3.5 py-1.5 ring-1 ring-[var(--border-hairline)] shadow-[var(--shadow-xs)] mb-7">
              <span className="badge badge-teal">
                <Lock className="h-3 w-3" />
                Private
              </span>
              <span className="text-[13px] font-medium text-[var(--ink-muted)]">
                Local-first pediatric health wallet
              </span>
            </div>

            <h1 className="font-editorial text-[40px] leading-[1.05] sm:text-[56px] font-semibold tracking-[-0.03em] text-[var(--ink-primary)] text-balance max-w-[16ch] mx-auto lg:mx-0">
              Your child&apos;s health and documents — readable by a doctor in{" "}
              <span className="italic font-medium text-[var(--teal-600)]">any country.</span>
            </h1>

            <p className="mt-6 text-[17px] sm:text-[19px] leading-relaxed text-[var(--ink-muted)] max-w-xl mx-auto lg:mx-0">
              Vaccinations, multilingual emergency card, local medicine equivalents,
              and essential documents in one calm, encrypted space that stays on
              your device.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3">
              <Link
                href="/app"
                className="btn-primary inline-flex items-center justify-center gap-2 rounded-full h-14 px-8 text-[16px]"
              >
                <span>Try Now</span>
                <ArrowRight className="h-[18px] w-[18px]" />
              </Link>
              <a
                href="#capabilities"
                className="btn-secondary inline-flex items-center justify-center gap-2 rounded-full h-14 px-7 text-[16px]"
              >
                Explore features
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3 text-[13px] text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-2">
                <span className="flex gap-1">
                  {COUNTRY_CODES.map((c) => (
                    <FlagIcon
                      key={c}
                      code={c}
                      className="w-[22px] h-[16px] rounded-[3px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)] object-cover"
                    />
                  ))}
                </span>
                5 national schedules
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[var(--teal-600)]" />
                AES-256-GCM
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="h-4 w-4 text-[var(--teal-600)]" />
                EN · AR · RU
              </span>
            </div>
          </div>

          <PhonePreview />
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="scroll-mt-24 mx-auto max-w-6xl px-5 sm:px-6 py-16 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 sm:mb-14">
          <div>
            <p className="eyebrow text-[var(--teal-600)] mb-3">Key Pillars</p>
            <h2 className="font-editorial text-[32px] sm:text-[44px] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--ink-primary)]">
              Built for families across borders.
            </h2>
          </div>
          <p className="text-[16px] leading-relaxed text-[var(--ink-muted)] max-w-md">
            Every screen is structured for clarity under pressure—whether at a
            pediatrician&apos;s desk, a local pharmacy, or an airport clinic.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="card card-interactive p-6 sm:p-7"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className={`icon-tile h-12 w-12 rounded-2xl ${item.tile}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="eyebrow">{item.eyebrow}</span>
                </div>
                <h3 className="font-editorial text-[24px] leading-tight font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
                  {item.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-muted)]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Privacy band */}
      <section id="privacy" className="scroll-mt-24 px-3 sm:px-4">
        <div
          className="mx-auto max-w-6xl rounded-[32px] text-[var(--ink-on-deep)] py-16 sm:py-20 relative overflow-hidden"
          style={{ background: "var(--grad-deep)" }}
        >
          <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/[0.06]" />
          <div aria-hidden className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-white/[0.06]" />
          <div className="relative px-6 sm:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
              <div>
                <p className="eyebrow !text-[var(--ink-on-deep-muted)] mb-3">Privacy Architecture</p>
                <h2 className="font-editorial text-[32px] sm:text-[44px] leading-[1.1] font-semibold tracking-[-0.025em] text-white max-w-xl">
                  Your child&apos;s records never leave your hands.
                </h2>
              </div>
              <div className="inline-flex self-start md:self-auto items-center gap-2 rounded-full bg-white/10 ring-1 ring-inset ring-white/15 px-4 py-2 text-[13px] font-semibold text-white">
                <Lock className="h-4 w-4 text-[#ff9a85]" />
                <span>AES-256-GCM · Local-Only</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PRIVACY_POINTS.map((pt) => (
                <div
                  key={pt.title}
                  className="rounded-3xl bg-white/[0.05] p-6 ring-1 ring-inset ring-white/10"
                >
                  <span className="icon-tile icon-tile-glass mb-5">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <h3 className="text-[17px] font-semibold text-white">{pt.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-on-deep-muted)]">
                    {pt.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Countries & CTA */}
      <section id="schedules" className="scroll-mt-24 mx-auto max-w-6xl px-5 sm:px-6 py-16 sm:py-24">
        <div className="card p-8 sm:p-14 text-center relative overflow-hidden">
          <div aria-hidden className="absolute inset-0 bg-dots opacity-60 [mask-image:radial-gradient(60%_60%_at_50%_0%,black,transparent)]" />
          <div className="relative">
            <LogoMark size={56} className="mx-auto mb-6 drop-shadow-[0_10px_20px_rgba(10,89,85,0.25)]" />
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--teal-50)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--teal-700)] mb-5">
              <Globe2 className="h-4 w-4" />
              <span>Multi-country pediatric immunization schedules</span>
            </div>
            <div className="flex items-center justify-center gap-2.5 mb-7">
              {COUNTRY_CODES.map((c) => (
                <FlagIcon
                  key={c}
                  code={c}
                  className="w-9 h-[26px] rounded-md object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_4px_10px_-4px_rgba(0,0,0,0.2)]"
                />
              ))}
            </div>
            <h2 className="font-editorial text-[30px] sm:text-[42px] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--ink-primary)] max-w-xl mx-auto">
              Ready to test the full interactive prototype?
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-[var(--ink-muted)] max-w-md mx-auto">
              Launch the app, load the demo profile in one click, and explore all
              seven screens and sixteen interactive workflows.
            </p>
            <div className="mt-8">
              <Link
                href="/app"
                className="btn-primary inline-flex items-center gap-2 rounded-full h-14 px-9 text-[16px]"
              >
                <span>Try Now</span>
                <ArrowRight className="h-[18px] w-[18px]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-hairline)] py-8 pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[var(--ink-muted)]">
          <div className="flex items-center gap-3">
            <Logo size={24} wordmarkClassName="text-[14px]" />
            <span className="text-[var(--ink-subtle)]">Pediatric Health &amp; Document Wallet</span>
          </div>
          <a
            href="https://www.instagram.com/ler_chirk"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--teal-700)] hover:underline"
          >
            Feedback: @ler_chirk
          </a>
        </div>
      </footer>
    </div>
  );
}
