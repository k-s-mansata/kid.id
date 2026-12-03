import { KidIdStore } from "./types";
import { COUNTRIES, formatAge, formatDisplayDate } from "./data";

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt.buffer as ArrayBuffer,
      iterations: 100000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptBackup(
  store: KidIdStore,
  password: string
): Promise<string> {
  const payload = {
    ...store,
    documents: store.documents.map((d) => ({
      ...d,
      fileDataUrl: undefined, // Document photos excluded per privacy spec
    })),
  };
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );
  return JSON.stringify({
    v: 1,
    alg: "PBKDF2-AES-256-GCM",
    salt: toBase64(salt),
    iv: toBase64(iv),
    data: toBase64(new Uint8Array(cipher)),
  });
}

export async function decryptBackup(
  rawText: string,
  password: string
): Promise<KidIdStore> {
  const parsed = JSON.parse(rawText.trim());
  if (!parsed?.salt || !parsed?.iv || !parsed?.data) {
    throw new Error("Invalid backup format");
  }
  const salt = fromBase64(parsed.salt);
  const iv = fromBase64(parsed.iv);
  const data = fromBase64(parsed.data);
  const key = await deriveKey(password, salt);
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv.buffer as ArrayBuffer },
    key,
    data.buffer as ArrayBuffer
  );
  return JSON.parse(new TextDecoder().decode(decrypted)) as KidIdStore;
}

export function downloadFile(
  filename: string,
  content: string | Blob,
  mimeType = "text/plain;charset=utf-8"
) {
  const blob =
    content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function generateIcsCalendar(
  events: Array<{ title: string; date: string }>
): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//KID.ID//Reminders//EN",
  ];
  events.forEach((ev, idx) => {
    const dt = ev.date.replace(/-/g, "");
    lines.push(
      "BEGIN:VEVENT",
      `UID:kidid-${idx}-${dt}@kid.id`,
      `DTSTART;VALUE=DATE:${dt}`,
      `SUMMARY:${ev.title}`,
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

/** Brand font family from next/font (falls back to the system UI font). */
function brandFont(): string {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-onest").trim();
  return family ? `${family}, system-ui, sans-serif` : "system-ui, sans-serif";
}

/** Splits text into lines that fit `maxWidth`, ending with "…" past `maxLines`. */
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = word;
    // A single word wider than the line (long phone or URL): hard-break it.
    while (ctx.measureText(line).width > maxWidth && line.length > 1) {
      let cut = line.length - 1;
      while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > maxWidth) cut--;
      lines.push(line.slice(0, cut));
      line = line.slice(cut);
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    kept[maxLines - 1] = `${last.trimEnd()}…`;
    return kept;
  }
  return lines;
}

/**
 * Lock-screen wallpaper (1080×1920) a rescuer can read without unlocking the
 * phone. Always in English. The top third stays clear for the clock.
 */
export async function generateLockscreenPng(store: KidIdStore): Promise<Blob> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const font = brandFont();
  await Promise.all(
    ["500 30px", "600 30px", "700 30px"].map((w) => document.fonts?.load(`${w} ${font}`).catch(() => undefined))
  );
  const f = (weight: number, size: number) => `${weight} ${size}px ${font}`;

  const INK = "#0D1F1E";
  const MUTED = "#586A68";
  const CORAL = "#E5533A";
  const CORAL_DARK = "#B73A24";
  const CORAL_TINT = "#FDEEEA";
  const HAIR = "#E1E8E6";

  const card = store.emergencyCard;
  const profile = store.profile;
  const meta = COUNTRIES.find((c) => c.code === profile?.currentCountry);

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0B2E2D");
  bg.addColorStop(1, "#0E4A47");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const X = 72;
  const CW = W - X * 2;
  const PAD = 56;
  const IX = X + PAD;
  const IW = CW - PAD * 2;
  const TOP = 610;

  // Lay the card out once to know its height, then draw it.
  type Op = (c: CanvasRenderingContext2D) => void;
  const ops: Op[] = [];
  let y = TOP + 64;

  const text = (str: string, x: number, yy: number, style: string, color: string, align: CanvasTextAlign = "left") =>
    ops.push((c) => {
      c.font = style;
      c.fillStyle = color;
      c.textAlign = align;
      c.fillText(str, x, yy);
    });

  // Header: emergency pill + brand
  ctx.font = f(700, 26);
  const pill = "IN CASE OF EMERGENCY";
  const pillW = ctx.measureText(pill).width + 44;
  const pillY = y - 34;
  ops.push((c) => {
    c.fillStyle = CORAL;
    c.beginPath();
    c.roundRect(IX, pillY, pillW, 50, 25);
    c.fill();
  });
  text(pill, IX + 22, y, f(700, 26), "#FFFFFF");
  text("KID.ID", IX + IW, y, f(700, 30), INK, "right");
  y += 92;

  // Name: shrinks to fit one line, otherwise wraps onto two
  const name = profile?.fullName || profile?.name || "Child";
  let nameSize = 72;
  ctx.font = f(700, nameSize);
  while (nameSize > 54 && ctx.measureText(name).width > IW) {
    nameSize -= 2;
    ctx.font = f(700, nameSize);
  }
  const nameLines = wrapText(ctx, name, IW, 2);
  nameLines.forEach((l, i) => text(l, IX, y + i * (nameSize + 6), f(700, nameSize), INK));
  y += (nameLines.length - 1) * (nameSize + 6) + 56;
  if (profile?.dob) {
    text(`Born ${formatDisplayDate(profile.dob, "en")} · ${formatAge(profile.dob, "en")}`, IX, y, f(500, 34), MUTED);
    y += 40;
  }
  y += 36;

  // Critical facts: blood type + allergies tiles
  const GAP = 20;
  const bloodW = 300;
  const allergyW = IW - bloodW - GAP;
  ctx.font = f(700, 40);
  const allergyLines = wrapText(ctx, card.allergies?.trim() || "Not provided", allergyW - 56, 3);
  const tileH = Math.max(176, 100 + allergyLines.length * 50);
  const tileY = y;
  ops.push((c) => {
    c.fillStyle = CORAL_TINT;
    c.beginPath();
    c.roundRect(IX, tileY, bloodW, tileH, 32);
    c.roundRect(IX + bloodW + GAP, tileY, allergyW, tileH, 32);
    c.fill();
  });
  text("BLOOD TYPE", IX + 28, tileY + 54, f(700, 24), CORAL_DARK);
  text(card.bloodType && card.bloodType !== "Unknown" ? card.bloodType : "Unknown", IX + 28, tileY + 116, f(700, 44), INK);
  text("ALLERGIES", IX + bloodW + GAP + 28, tileY + 54, f(700, 24), CORAL_DARK);
  allergyLines.forEach((l, i) => text(l, IX + bloodW + GAP + 28, tileY + 114 + i * 50, f(700, 40), INK));
  y = tileY + tileH + 52;

  // Further facts, each wrapped to the card width
  const facts: Array<[string, string]> = [
    ["CONDITIONS", card.conditions?.trim() || "Not provided"],
  ];
  if (card.medications?.trim()) facts.push(["REGULAR MEDICATIONS", card.medications.trim()]);
  for (const [label, value] of facts) {
    text(label, IX, y, f(700, 24), MUTED);
    ctx.font = f(600, 38);
    const lines = wrapText(ctx, value, IW, 2);
    lines.forEach((l, i) => text(l, IX, y + 52 + i * 46, f(600, 38), INK));
    y += 52 + lines.length * 46 + 26;
  }

  // Contacts
  ops.push(((yy) => (c: CanvasRenderingContext2D) => {
    c.fillStyle = HAIR;
    c.fillRect(IX, yy, IW, 2);
  })(y));
  y += 64;
  const contacts: Array<[string, string, string]> = [];
  if (card.parentPhone) contacts.push(["CALL PARENT", card.parent || "Parent", card.parentPhone]);
  if (card.secondContactPhone) contacts.push(["SECOND CONTACT", card.secondContact || "Contact", card.secondContactPhone]);
  if (card.doctorPhone || card.pediatrician) contacts.push(["DOCTOR", card.pediatrician || "Pediatrician", card.doctorPhone || ""]);
  if (contacts.length === 0) contacts.push(["CALL PARENT", "Not provided", ""]);
  for (const [label, who, phone] of contacts) {
    text(label, IX, y, f(700, 24), MUTED);
    ctx.font = f(700, 40);
    const phoneW = phone ? ctx.measureText(phone).width + 28 : 0;
    ctx.font = f(600, 36);
    const whoLine = wrapText(ctx, who, IW - phoneW, 1)[0];
    text(whoLine, IX, y + 50, f(600, 36), INK);
    if (phone) text(phone, IX + IW, y + 50, f(700, 40), "#0A5955", "right");
    y += 108;
  }

  // Local emergency numbers
  if (meta?.emergencyButtons.length) {
    y += 22;
    const nums = meta.emergencyButtons.map((b) => `${b.kind === "emergency" ? "Emergency" : b.kind[0].toUpperCase() + b.kind.slice(1)} ${b.number}`).join("  ·  ");
    ctx.font = f(600, 30);
    const line = wrapText(ctx, `${meta.short} emergency: ${nums}`, IW, 2);
    const boxY = y - 44;
    const boxH = 40 + line.length * 42;
    ops.push((c) => {
      c.fillStyle = "#F1F5F4";
      c.beginPath();
      c.roundRect(IX - 20, boxY, IW + 40, boxH, 22);
      c.fill();
    });
    line.forEach((l, i) => text(l, IX, y + i * 42, f(600, 30), INK));
    y += line.length * 42 + 12;
  }

  // Keep the top clear for the clock, but lift a tall card so it never overflows.
  const lift = Math.max(0, Math.min(y + 40 + 110 - H, TOP - 380));
  ctx.translate(0, -lift);
  const cardBottom = y + 40;

  // Card surface, then contents
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(X, TOP, CW, cardBottom - TOP, 52);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(X, TOP, CW, cardBottom - TOP, 52);
  ctx.clip();
  ctx.fillStyle = CORAL;
  ctx.fillRect(X, TOP, CW, 14);
  ctx.restore();
  for (const op of ops) op(ctx);

  // Footnote under the card
  ctx.font = f(500, 26);
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.textAlign = "center";
  ctx.fillText("Emergency information from KID.ID · shown without unlocking", W / 2, cardBottom + 56);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG generation failed"))), "image/png")
  );
}

export function generateFhirBundle(store: KidIdStore): string {
  const bundle = {
    resourceType: "Bundle",
    type: "document",
    timestamp: new Date().toISOString(),
    entry: [
      {
        resource: {
          resourceType: "Patient",
          name: [{ text: store.profile?.fullName || store.profile?.name }],
          birthDate: store.profile?.dob,
        },
      },
      ...store.vaccines
        .filter((v) => v.status === "done")
        .map((v) => ({
          resource: {
            resourceType: "Immunization",
            status: "completed",
            vaccineCode: { text: v.vaccine },
            occurrenceDateTime: v.date,
            lotNumber: v.batch || undefined,
          },
        })),
    ],
  };
  return JSON.stringify(bundle, null, 2);
}
