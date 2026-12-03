// Captures real KID.ID screens from the static export (demo data) for the video.
// Output: assets/screens/<name>.png (viewport) and <name>-full.png (scrollable content),
// plus header.png / nav-<tab>.png strips so scenes can scroll content under fixed chrome.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ASSETS, launch, requireBuild, serve } from "./lib/common.mjs";

requireBuild();
const DIR = join(ASSETS, "screens");
await mkdir(DIR, { recursive: true });

const W = 390;
const H = 844;
const DSF = 3;
const { url, close } = await serve(4181);
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DSF, acceptDownloads: true });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.warn("page error:", e.message));

// Quiet chrome for screenshots: no caret, no transitions mid-capture.
const CLEAN_CSS = `*,*::before,*::after{caret-color:transparent!important;transition:none!important;animation-duration:0s!important;animation-delay:0s!important}`;

await page.goto(`${url}/app?demo=en`, { waitUntil: "networkidle" });
await page.addStyleTag({ content: CLEAN_CSS });
await page.waitForTimeout(1200);

const settle = (ms = 500) => page.waitForTimeout(ms);

// The demo child has no allergies; a filled-in card shows the emergency features better.
async function setAllergy(text) {
  await page.click('[data-guide="nav.tab.sos"]');
  await settle(600);
  const edit = (await page.$$('[data-guide="sos.actions"] button'))[1];
  await edit.click();
  await settle(700);
  await page.fill('input[placeholder^="e.g. Penicillin"], textarea[placeholder^="e.g. Penicillin"]', text);
  await page.locator('form').getByRole("button", { name: "Save", exact: true }).click();
  await settle(2600); // let the "saved" toast clear
}
await setAllergy("Penicillin");

async function tab(id) {
  await page.click(`[data-guide="nav.tab.${id}"]`);
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(700);
}

async function shot(name) {
  await page.screenshot({ path: join(DIR, `${name}.png`) });
  console.log("  ", name);
}

/** Full scrollable content without the sticky header and fixed tab bar. */
async function full(name) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const hide = await page.addStyleTag({ content: `header.sticky, nav[aria-label]{visibility:hidden!important}` });
  await settle(200);
  const meta = await page.evaluate(() => ({
    height: document.documentElement.scrollHeight,
    header: document.querySelector("header.sticky")?.getBoundingClientRect().height ?? 0,
    nav: document.querySelector("nav[aria-label]")?.getBoundingClientRect().height ?? 0,
  }));
  await page.screenshot({ path: join(DIR, `${name}-full.png`), fullPage: true });
  await hide.evaluate((el) => el.remove());
  console.log("  ", `${name}-full`, meta);
  return meta;
}

/** Element rectangles (CSS px, page coordinates) so scenes can point at real UI. */
async function rects(selectors) {
  return page.evaluate((sels) => {
    const out = {};
    for (const [k, s] of Object.entries(sels)) {
      const el = document.querySelector(s);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      out[k] = { x: r.x, y: r.y + window.scrollY, w: r.width, h: r.height };
    }
    return out;
  }, selectors);
}

const layout = { viewport: { w: W, h: H }, dsf: DSF, screens: {} };

console.log("home");
await tab("home");
await shot("home");
await page.screenshot({ path: join(DIR, "header.png"), clip: { x: 0, y: 0, width: W, height: 57 } });
layout.screens.home = { ...(await full("home")), rects: await rects({ hero: '[data-guide="home.hero"]', sos: '[data-guide="home.sos"]', sections: '[data-guide="home.sections"]', backup: '[data-guide="home.backup"]' }) };

for (const id of ["home", "health", "sos", "meds", "docs", "profile"]) {
  await tab(id);
  const navH = await page.evaluate(() => document.querySelector("nav[aria-label]").getBoundingClientRect().height);
  await page.screenshot({ path: join(DIR, `nav-${id}.png`), clip: { x: 0, y: H - navH, width: W, height: navH } });
}

console.log("health");
await tab("health");
await shot("health");
layout.screens.health = {
  ...(await full("health")),
  rects: await rects({
    card: '[data-guide="health.card"]',
    compare: '[data-guide="health.compare"]',
    next: '[data-guide="health.next"]',
    recorded: '[data-guide="health.recorded"]',
    fill: '[data-guide="health.fill"]',
  }),
};

console.log("sos");
await tab("sos");
await shot("sos");
layout.screens.sos = {
  ...(await full("sos")),
  rects: await rects({
    card: '[data-guide="sos.card"]',
    critical: '[data-guide="sos.critical"]',
    language: '[data-guide="sos.language"]',
    actions: '[data-guide="sos.actions"]',
    circle: '[data-guide="sos.circle"]',
    services: '[data-guide="sos.services"]',
  }),
};
// The card in each label language (dropdown in the "Card language" row).
const LANGS = [["en", "English (EN)"], ["ar", "العربية (AR)"], ["ru", "Русский (RU)"]];
const cardRect = (await rects({ card: '[data-guide="sos.card"]' })).card;
for (const [code, label] of LANGS) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click('[data-guide="sos.language"] button');
  await settle(400);
  await page.getByRole("option", { name: new RegExp("^" + label.replace(/[()]/g, "\\$&")) }).click();
  await settle(500);
  await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 70)), cardRect.y);
  await settle(300);
  await shot(`sos-card-${code}`);
}
await page.evaluate(() => window.scrollTo(0, 0));
await page.click('[data-guide="sos.language"] button');
await settle(300);
await page.getByRole("option", { name: /^English \(EN\)/ }).click();
await settle(400);

// QR sheet.
const qr = await page.$('[data-guide="sos.qr"]');
if (qr) {
  await qr.scrollIntoViewIfNeeded();
  await qr.click();
  await settle(1200);
  await shot("sos-qr");
  await page.keyboard.press("Escape");
  await settle(500);
}
console.log("meds");
await tab("meds");
await shot("meds");
layout.screens.meds = { ...(await full("meds")), rects: await rects({ search: '[data-guide="meds.search"]', country: '[data-guide="meds.country"]' }) };
// The first local-equivalent box ("UAE · Nurofen for Children · Brufen syrup").
layout.screens.meds.rects.match = await page.evaluate(() => {
  const hit = [...document.querySelectorAll("main *")].find((el) => /^UAE/.test(el.textContent.trim()) && /Brufen/.test(el.textContent) && el.getBoundingClientRect().height < 120 && el.children.length >= 2);
  const r = hit.getBoundingClientRect();
  return { x: r.x, y: r.y + window.scrollY, w: r.width, h: r.height };
});

console.log("docs");
await tab("docs");
await shot("docs");
layout.screens.docs = { ...(await full("docs")), rects: await rects({ list: '[data-guide="docs.list"]', privacy: '[data-guide="docs.privacy"]' }) };

console.log("profile");
await tab("profile");
await shot("profile");
layout.screens.profile = {
  ...(await full("profile")),
  rects: await rects({ card: '[data-guide="profile.card"]', language: '[data-guide="profile.language"]', growth: '[data-guide="profile.growth"]' }),
};

console.log("lock screen");
await tab("sos");
// Lock-screen picture (the real generated PNG).
const lock = await page.$('[data-guide="sos.lock"]');
if (lock) {
  await lock.scrollIntoViewIfNeeded();
  await lock.click();
  await settle(900);
  await shot("sos-lock-sheet");
  const btn = page.getByRole("button", { name: "Download picture" });
  if (await btn.count()) {
    const [dl] = await Promise.all([page.waitForEvent("download"), btn.click()]);
    await dl.saveAs(join(DIR, "lockscreen.png"));
    console.log("   lockscreen");
  }
  await page.keyboard.press("Escape");
  await settle(4000);
}


await writeFile(join(DIR, "layout.json"), JSON.stringify(layout, null, 2));
await browser.close();
close();
console.log("done →", DIR);
