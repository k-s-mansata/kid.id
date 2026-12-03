// Single source of truth for both videos: scene order, timing and copy.
// Read by scenes.js (pictures) and music.mjs (soundtrack), so cuts land on the beat.
//
// Timing grid: 120 BPM → 1 beat = 0.5 s, 1 bar = 2 s. Every scene lasts a whole
// number of bars, so every cut falls on a downbeat.

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const BPM = 120;
export const BAR = (60 / BPM) * 4;
/** Length of the diagonal stripe wipe, centred on the cut. */
export const WIPE = 0.8;

/**
 * Phone content:
 *  - { type: "scroll", screen, keys: [[t, scrollY], ...] }  real screen scrolled under fixed chrome
 *  - { type: "frames", frames: [[t, image], ...] }           viewport screenshots, crossfaded
 * Times are seconds into the scene; scrollY is in app CSS px.
 * `focus` draws a ring around part of the screen; `taps` show a touch.
 */
export const FEATURES = {
  vaccines: {
    icon: "syringe",
    eyebrow: "Vaccinations",
    title: ["Every dose,", "in one place."],
    sub: "Done, due and overdue at a glance — from every country your child has lived in.",
    caption: ["Her", "whole", "vaccine", "history,", "*both", "countries."],
    phone: { type: "scroll", screen: "health", keys: [[0, 0], [1.4, 0], [4.2, 1640], [6, 1640]] },
    toast: { at: 2.2, icon: "check", tone: "success", title: "21 doses recorded", sub: "Russia → UAE" },
  },
  schedule: {
    icon: "list-checks",
    eyebrow: "Schedule check",
    title: ["Spot the gaps", "before the clinic does."],
    sub: "Compares the card with the UAE, Russian, UK, US or German national schedule.",
    caption: ["See", "exactly", "which", "doses", "are", "*missing."],
    phone: { type: "scroll", screen: "health", keys: [[0, 260], [0.8, 260], [2.2, 410], [6, 410]] },
    focus: { rect: "compare", at: 2.3, pad: 6 },
    toast: { at: 2.6, icon: "shield-alert", tone: "warning", title: "8 missing doses", sub: "UAE schedule · this age" },
  },
  sos: {
    icon: "shield-alert",
    tone: "coral",
    eyebrow: "Emergency card",
    title: ["A card any doctor", "can read."],
    sub: "Blood type, allergies and contacts — labels in English, Arabic or Russian.",
    caption: ["One", "tap", "switches", "the", "card", "*language."],
    phone: { type: "frames", frames: [[0, "sos-card-en"], [2.4, "sos-card-ar"], [4.2, "sos-card-ru"]] },
    toast: { at: 2.5, icon: "languages", tone: "coral", title: "Card language", sub: "English · العربية · Русский" },
  },
  offline: {
    icon: "qr-code",
    tone: "coral",
    eyebrow: "Offline access",
    title: ["Readable", "without unlocking."],
    sub: "An offline QR code, plus a lock-screen picture with the essentials.",
    caption: ["No", "internet.", "No", "app.", "*Just", "*scan."],
    phone: { type: "frames", frames: [[0, "sos-qr"], [3.2, "lockscreen"]] },
    toast: { at: 1.6, icon: "scan-line", tone: "coral", title: "Works offline", sub: "Any phone camera reads it" },
  },
  meds: {
    icon: "pill",
    eyebrow: "Medicines",
    title: ["Their medicine,", "in any pharmacy."],
    sub: "Search a home brand or active ingredient and get the local equivalent.",
    caption: ["Nurofen", "at", "home.", "*Brufen", "*in", "*Dubai."],
    phone: { type: "scroll", screen: "meds", keys: [[0, 0], [1.2, 0], [2.4, 120], [6, 120]] },
    focus: { rect: "match", at: 2.4, pad: 4 },
    toast: { at: 2.8, icon: "pill", tone: "teal", title: "Same active ingredient", sub: "Ibuprofen 100 mg / 5 ml" },
  },
  docs: {
    icon: "file-text",
    eyebrow: "Documents",
    title: ["Documents,", "always with you."],
    sub: "Birth certificate, visas and insurance — with language tags and expiry reminders.",
    caption: ["Every", "paper,", "in", "your", "*pocket."],
    phone: { type: "scroll", screen: "docs", keys: [[0, 0], [6, 0]] },
    toast: { at: 2.0, icon: "calendar-check", tone: "warning", title: "Visa expires 10 Apr 2027", sub: "Expiry date tracked" },
  },
  privacy: {
    icon: "lock",
    eyebrow: "Privacy",
    title: ["Private", "by design."],
    sub: "Encrypted on this phone. No servers, no ads, no tracking.",
    caption: ["Only", "*you", "hold", "the", "*key."],
    phone: { type: "scroll", screen: "home", keys: [[0, 0], [1.0, 0], [2.2, 200], [6, 200]] },
    focus: { rect: "backup", at: 2.6, pad: 4 },
    toast: { at: 3.0, icon: "shield-check", tone: "teal", title: "AES-256 encrypted", sub: "Stays on this device" },
  },
};

const FEATURE_ORDER = ["vaccines", "schedule", "sos", "offline", "meds", "docs", "privacy"];

/** Full tour (with music): intro → features → numbers → platforms → call to action. */
export const FULL = [
  { kind: "problem", dur: 6, lines: ["Vaccine records on paper.", "Documents in two languages.", "A doctor who can't read any of it."] },
  { kind: "statement", dur: 2, enter: "fade", title: ["There's a", "calmer way."] },
  { kind: "logo", dur: 4, enter: "fade", tagline: "Your child's health — readable by a doctor in any country." },
  { kind: "overview", dur: 6, enter: "wipe", title: ["Everything about your child.", "One private app."], caption: ["Health,", "emergency", "card,", "medicines", "and", "*documents."] },
  ...FEATURE_ORDER.map((id, i) => ({ kind: "feature", id, dur: 6, enter: "wipe", side: i % 2 ? "right" : "left", n: i + 1, of: FEATURE_ORDER.length })),
  { kind: "numbers", dur: 6, enter: "wipe", count: 5, label: "national vaccine schedules", sub: "UAE · Russia · UK · US · Germany", flags: ["AE", "RU", "GB", "US", "DE"], caption: ["Moving", "countries?", "Your", "records", "*move", "*too."] },
  {
    kind: "platforms",
    dur: 4,
    enter: "wipe",
    title: ["Works wherever", "you are."],
    chips: [
      ["wifi-off", "Works offline"],
      ["smartphone", "iPhone & Android"],
      ["download", "Installs like an app"],
      ["shield-check", "Encrypted backups"],
      ["file-down", "PDF & FHIR export"],
      ["languages", "English & Russian"],
    ],
  },
  { kind: "end", dur: 8, enter: "wipe", title: ["Your child's health,", "ready anywhere."], cta: "Try KID.ID", ticks: ["No sign-up", "Works offline", "Private by design"] },
];

/**
 * Hero loop (silent): one feature after another, ending on the wipe into the
 * first scene so the loop is seamless. The scene list repeats its first entry;
 * rendering stops exactly where that repeat begins.
 */
const HERO_ORDER = ["vaccines", "sos", "offline", "meds", "docs", "privacy"];
export const HERO = [
  ...HERO_ORDER.map((id, i) => ({ kind: "feature", id, dur: 4, enter: "wipe", side: i % 2 ? "right" : "left", n: i + 1, of: HERO_ORDER.length, compact: true })),
  { kind: "feature", id: HERO_ORDER[0], dur: 4, enter: "wipe", side: "left", n: 1, of: HERO_ORDER.length, compact: true, loopEcho: true },
];

/** Start times; the loop echo is not rendered. */
export function layout(cut) {
  let t = 0;
  const scenes = cut.map((s) => {
    const out = { ...s, start: t };
    t += s.dur;
    return out;
  });
  const echo = scenes.find((s) => s.loopEcho);
  return { scenes, duration: echo ? echo.start : t };
}

export const CUTS = { full: FULL, hero: HERO };
