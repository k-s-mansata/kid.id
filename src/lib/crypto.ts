import { KidIdStore } from "./types";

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

export function generateLockscreenPng(store: KidIdStore): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("Canvas unavailable"));
      return;
    }

    // Deep clinical teal gradient background
    const grad = ctx.createLinearGradient(0, 0, 0, 1920);
    grad.addColorStop(0, "#0B2E2D");
    grad.addColorStop(1, "#123E3C");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Card surface in lower-middle area (leaves room for lockscreen clock)
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(72, 680, 936, 980, 48);
    ctx.fill();

    // Accent strip
    ctx.fillStyle = "#D95338";
    ctx.beginPath();
    ctx.roundRect(72, 680, 936, 20, [48, 48, 0, 0]);
    ctx.fill();

    ctx.fillStyle = "#D95338";
    ctx.font = "600 32px sans-serif";
    ctx.fillText("KID.ID · EMERGENCY MEDICAL CARD", 132, 770);

    const name = store.profile?.fullName || store.profile?.name || "Child";
    ctx.fillStyle = "#0B2E2D";
    ctx.font = "700 64px sans-serif";
    ctx.fillText(name, 132, 860);

    ctx.fillStyle = "#5A6E6D";
    ctx.font = "400 36px sans-serif";
    ctx.fillText(`DOB: ${store.profile?.dob || "—"}`, 132, 920);

    const rows = [
      ["BLOOD TYPE", store.emergencyCard.bloodType || "—"],
      ["ALLERGIES", store.emergencyCard.allergies || "None known"],
      ["CONDITIONS", store.emergencyCard.conditions || "None"],
      [
        "PARENT",
        `${store.emergencyCard.parent || "Parent"} · ${
          store.emergencyCard.parentPhone || "—"
        }`,
      ],
      [
        "DOCTOR",
        `${store.emergencyCard.pediatrician || "—"} · ${
          store.emergencyCard.doctorPhone || "—"
        }`,
      ],
    ];

    let y = 1030;
    for (const [label, value] of rows) {
      ctx.fillStyle = "#5A6E6D";
      ctx.font = "600 26px sans-serif";
      ctx.fillText(label, 132, y);
      ctx.fillStyle = "#1E2E2D";
      ctx.font = "600 40px sans-serif";
      ctx.fillText(value.slice(0, 40), 132, y + 48);
      y += 120;
    }

    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("PNG generation failed"));
    }, "image/png");
  });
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
