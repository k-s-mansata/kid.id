import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Globe2,
  HeartPulse,
  Lock,
  Pill,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Syringe,
} from "lucide-react";
import { FlagIcon } from "@/lib/countries";
import { RouteFlagsBadge } from "@/components/ui/CountryBadge";

const PILLARS = [
  {
    icon: Syringe,
    eyebrow: "IMMUNIZATION",
    title: "Cross-border vaccination schedules",
    desc: "Compare your child's recorded doses against UAE, Russia, UK, US, and Germany schedules. Spot gaps and export calendar reminders or clinic-ready PDFs.",
  },
  {
    icon: ShieldAlert,
    eyebrow: "EMERGENCY SOS",
    title: "Offline card in English, Arabic & Russian",
    desc: "Switch card labels live for any ER doctor, generate an offline QR code, download a lock-screen wallpaper, or export an IPS FHIR summary.",
  },
  {
    icon: Pill,
    eyebrow: "MEDICINES",
    title: "Local brand equivalents anywhere",
    desc: "Look up familiar pediatric medicines by home brand or active ingredient and see exact pharmacy equivalents across multiple countries.",
  },
  {
    icon: FileText,
    eyebrow: "DOCUMENT VAULT",
    title: "Birth certificates, visas & insurance",
    desc: "Keep essential family documents categorized with language tags, expiry reminders, and local-only file attachments.",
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

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink-body)]">
      {/* Floating Pill Navbar */}
      <header className="sticky top-4 z-40 mx-auto max-w-4xl px-4">
        <nav className="flex items-center justify-between rounded-full bg-[var(--bg-surface)]/90 backdrop-blur-md px-4 py-2.5 border border-[var(--border-hairline)] shadow-[var(--shadow-nav)]">
          <Link href="/" className="flex items-center gap-2.5 pl-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white font-editorial text-lg font-medium shadow-xs">
              K
            </span>
            <span className="font-semibold tracking-tight text-[var(--ink-primary)]">
              KID.ID
            </span>
          </Link>

          <div className="hidden sm:flex items-center gap-6 text-xs font-medium text-[var(--ink-muted)]">
            <a
              href="#capabilities"
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Capabilities
            </a>
            <a
              href="#privacy"
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Privacy
            </a>
            <a
              href="#schedules"
              className="hover:text-[var(--ink-primary)] transition-colors"
            >
              Countries
            </a>
          </div>

          <Link
            href="/app"
            className="btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs"
          >
            <span>Try Now</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-6 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-surface)] px-3.5 py-1.5 border border-[var(--border-hairline)] shadow-xs mb-8">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-coral)]" />
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
            Local-first pediatric health wallet
          </span>
        </div>

        <h1 className="font-editorial text-4xl sm:text-6xl font-normal text-[var(--ink-primary)] leading-[1.08] max-w-3xl mx-auto">
          Your child&apos;s health and documents — readable by a doctor in{" "}
          <span className="italic text-[var(--accent-primary)] font-medium">
            any country.
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg font-light leading-relaxed text-[var(--ink-muted)] max-w-2xl mx-auto">
          Vaccinations, multilingual emergency card, local medicine equivalents,
          and essential documents in one calm, encrypted space that stays on
          your device.
        </p>

        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Link
            href="/app"
            className="btn-primary inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-sm"
          >
            <span>Try Now</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#capabilities"
            className="btn-secondary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm"
          >
            <span>Explore features</span>
          </a>
        </div>

        {/* Tactile Prototype Preview Card */}
        <div className="mt-16 mx-auto max-w-3xl rounded-[28px] bg-[var(--bg-surface)] p-5 sm:p-8 border border-[var(--border-hairline)] shadow-[var(--shadow-elevated)] text-left">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl avatar-soft text-lg font-bold">
                A
              </span>
              <div>
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  Alisa Ivanova
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-[var(--ink-muted)] font-medium">2y 2m</span>
                  <RouteFlagsBadge fromCode="RU" toCode="AE" />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-success-bg)] px-3 py-1 text-xs font-semibold text-[var(--status-success)]">
                <HeartPulse className="h-3.5 w-3.5" />
                21 Vaccines Done
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-coral-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-coral)]">
                <QrCode className="h-3.5 w-3.5" />
                SOS Ready
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[var(--bg-paper)] p-4 border border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-subtle)]">
                BLOOD &amp; ALLERGIES
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
                A (II) Rh+ · None known
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-paper)] p-4 border border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-subtle)]">
                SCHEDULE CHECK
              </p>
              <div className="flex items-center gap-1.5 mt-1">
                <FlagIcon code="AE" className="w-4 h-3 rounded-[2px]" />
                <FlagIcon code="RU" className="w-4 h-3 rounded-[2px]" />
                <FlagIcon code="GB" className="w-4 h-3 rounded-[2px]" />
                <FlagIcon code="US" className="w-4 h-3 rounded-[2px]" />
                <FlagIcon code="DE" className="w-4 h-3 rounded-[2px]" />
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--bg-paper)] p-4 border border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-subtle)]">
                INTERACTIVE DEMO
              </p>
              <Link
                href="/app"
                className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
              >
                <span>Open prototype</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section
        id="capabilities"
        className="mx-auto max-w-5xl px-6 py-20 border-t border-[var(--border-hairline)]"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-coral)]" />
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                Key Pillars
              </span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
              Built for families across borders.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--ink-muted)] max-w-md">
            Every screen is structured for clarity under pressure—whether at a
            pediatrician&apos;s desk, a local pharmacy, or an airport clinic.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl bg-[var(--bg-surface)] p-6 border border-[var(--border-hairline)] shadow-[var(--shadow-card)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-[var(--ink-subtle)]">
                      {item.eyebrow}
                    </span>
                  </div>
                  <h3 className="font-editorial text-2xl font-normal text-[var(--ink-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Deep Teal Privacy Band */}
      <section
        id="privacy"
        className="bg-[var(--bg-deep)] text-[var(--ink-on-deep)] py-20"
      >
        <div className="mx-auto max-w-5xl px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="h-2 w-2 rounded-full bg-[var(--accent-coral)]" />
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink-on-deep-muted)]">
                  Privacy Architecture
                </span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-white">
                Your child&apos;s records never leave your hands.
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-white">
              <Lock className="h-3.5 w-3.5 text-[var(--accent-coral)]" />
              <span>AES-256-GCM · Local-Only</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PRIVACY_POINTS.map((pt) => (
              <div
                key={pt.title}
                className="rounded-3xl bg-[var(--bg-deep-elevated)] p-6 border border-white/10"
              >
                <ShieldCheck className="h-5 w-5 text-[var(--accent-coral)] mb-4" />
                <h3 className="text-base font-semibold text-white">
                  {pt.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-on-deep-muted)]">
                  {pt.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Countries & Bottom CTA */}
      <section id="schedules" className="mx-auto max-w-5xl px-6 py-20">
        <div className="rounded-[32px] bg-[var(--bg-surface)] p-8 sm:p-12 border border-[var(--border-hairline)] shadow-[var(--shadow-card)] text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-primary)] mb-5">
            <Globe2 className="h-3.5 w-3.5" />
            <span>Multi-country pediatric immunization schedules</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[var(--ink-primary)] max-w-xl mx-auto">
            Ready to test the full interactive prototype?
          </h2>
          <p className="mt-3 text-sm text-[var(--ink-muted)] max-w-md mx-auto">
            Launch the app, load the demo profile in one click, and explore all
            seven screens and sixteen interactive workflows.
          </p>
          <div className="mt-7">
            <Link
              href="/app"
              className="btn-primary inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-semibold"
            >
              <span>Try Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-[var(--border-hairline)] py-8">
        <div className="mx-auto max-w-5xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[var(--ink-primary)]">
              KID.ID
            </span>
            <span>· Pediatric Health &amp; Document Wallet</span>
          </div>
          <a
            href="https://www.instagram.com/ler_chirk"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-primary)] hover:underline"
          >
            Feedback: @ler_chirk
          </a>
        </div>
      </footer>
    </div>
  );
}
