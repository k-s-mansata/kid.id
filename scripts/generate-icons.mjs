// Renders the KID.ID brand mark into the PNG icons used for "Add to Home Screen".
// Run once after changing the logo: `node scripts/generate-icons.mjs`
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const shield =
  "M20 8.5c-2.6 1.6-5.6 2.4-8.5 2.5v8.2c0 5.4 3.6 9.5 8.5 11.8 4.9-2.3 8.5-6.4 8.5-11.8V11c-2.9-.1-5.9-.9-8.5-2.5Z";

/** The mark's artwork (shield, cross, pulse dot) on a 40×40 grid. */
const art = `
  <path d="${shield}" fill="#FFFFFF" fill-opacity="0.14" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M20 15.2v8.6M15.7 19.5h8.6" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="30.5" cy="9.5" r="3.6" fill="#E5533A" stroke="#0E605B" stroke-width="1.6"/>`;

const gradient = `
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#15827C"/><stop offset="1" stop-color="#0A4F4B"/>
    </linearGradient>
  </defs>`;

/** Rounded tile, transparent corners: browsers/Android "any" purpose. */
const rounded = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${gradient}
  <rect width="40" height="40" rx="9" fill="url(#g)"/>${art}</svg>`;

/**
 * Full-bleed square for iOS and Android maskable icons: the OS applies its own
 * mask, so the art is scaled into the central safe zone.
 */
const fullBleed = (scale) => {
  const offset = (40 - 40 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${gradient}
  <rect width="40" height="40" fill="url(#g)"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})">${art}</g></svg>`;
};

const out = [
  ["public/icons/icon-192.png", rounded, 192],
  ["public/icons/icon-512.png", rounded, 512],
  ["public/icons/maskable-512.png", fullBleed(0.78), 512],
  ["src/app/apple-icon.png", fullBleed(0.9), 180],
];

await mkdir("public/icons", { recursive: true });
for (const [file, svg, size] of out) {
  await sharp(Buffer.from(svg), { density: 72 * (size / 40) })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(file);
  console.log("wrote", file);
}
