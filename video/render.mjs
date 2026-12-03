// Renders the videos frame by frame from scenes.html and encodes them with ffmpeg.
//
//   node render.mjs                     both cuts → public/video/
//   node render.mjs --cut hero          one cut
//   node render.mjs --still 3,12.5      preview stills → build/stills/
//   node render.mjs --from 20 --to 26   render part of a cut (draft check)
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { ASSETS, BUILD, OUT_DIR, ROOT, launch, requireBuild, serve } from "./lib/common.mjs";
import { CUTS, FPS, HEIGHT, WIDTH, layout } from "./timeline.mjs";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const PUBLIC = join(ROOT, "public", "video");

requireBuild();
await mkdir(BUILD, { recursive: true });

/* ── build step: brand fonts from the app's CSS, Lucide icons from the app's package ── */
async function prepare() {
  const cssDir = join(OUT_DIR, "_next/static/chunks");
  const faces = [];
  for (const f of (await readdir(cssDir)).filter((f) => f.endsWith(".css"))) {
    const css = await readFile(join(cssDir, f), "utf8");
    for (const m of css.matchAll(/@font-face\{[^}]*\}/g)) faces.push(m[0].replaceAll("url(../media/", "url(/_next/static/media/"));
  }
  if (!faces.length) throw new Error("No @font-face rules found in the static export.");
  await writeFile(join(BUILD, "fonts.css"), [...new Set(faces)].join("\n"));

  const ICONS = ["syringe", "list-checks", "shield-alert", "qr-code", "pill", "file-text", "lock", "shield-check", "wifi-off", "smartphone", "download", "file-down", "check", "languages", "calendar-check", "scan-line", "arrow-right"];
  const icons = {};
  for (const name of ICONS) {
    // Some names are aliases (`export { default } from './other.mjs'`): follow them.
    let file = `${name}.mjs`;
    for (let hop = 0; hop < 3; hop++) {
      const src = await readFile(join(ROOT, "node_modules/lucide-react/dist/esm/icons", file), "utf8");
      const alias = src.match(/export \{ default \} from '\.\/([^']+)'/);
      if (!alias) break;
      file = alias[1];
    }
    const mod = await import(pathToFileURL(join(ROOT, "node_modules/lucide-react/dist/esm/icons", file)).href);
    icons[name] = mod.__iconData.node;
  }
  await writeFile(join(BUILD, "icons.js"), `window.ICONS = ${JSON.stringify(icons)};\n`);
  if (!existsSync(join(ASSETS, "screens/layout.json"))) throw new Error("Run `node capture.mjs` first.");
}

async function openCut(browser, url, cut) {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "warning" && errors.push(m.text()));
  await page.goto(`${url}/video/scenes.html?cut=${cut}`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 }).catch(() => {
    throw new Error(`Scene page failed to load: ${errors.join("; ")}`);
  });
  if (errors.length) console.warn("page warnings:", errors);
  return page;
}

function ffmpeg(argv) {
  const proc = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...argv], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, fail) => proc.on("close", (code) => (code === 0 ? ok() : fail(new Error(`ffmpeg exited ${code}`)))));
  return { stdin: proc.stdin, done };
}

/** Renders frames [from, to) of a cut into a lossless intermediate file. */
async function renderFrames(page, cut, from, to) {
  const file = join(BUILD, `${cut}-frames.mkv`);
  const enc = ffmpeg(["-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-qp", "0", "-pix_fmt", "yuv444p", file]);
  const first = Math.round(from * FPS);
  const last = Math.round(to * FPS);
  const t0 = Date.now();
  for (let f = first; f < last; f++) {
    await page.evaluate((t) => window.seek(t), f / FPS);
    const buf = await page.screenshot({ type: "png" });
    if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once("drain", r));
    if ((f - first) % 60 === 0) {
      const done = f - first + 1;
      const rate = done / ((Date.now() - t0) / 1000);
      process.stdout.write(`\r  ${cut}: frame ${f + 1}/${last}  (${rate.toFixed(1)} fps, ~${Math.round((last - f) / rate)} s left)   `);
    }
  }
  enc.stdin.end();
  await enc.done;
  process.stdout.write(`\r  ${cut}: ${last - first} frames in ${Math.round((Date.now() - t0) / 1000)} s${" ".repeat(30)}\n`);
  return file;
}

async function encode(cut, frames) {
  await mkdir(PUBLIC, { recursive: true });
  const x264 = ["-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];
  if (cut === "hero") {
    // Silent loop for the hero: no audio track at all, so browsers autoplay it.
    await ffmpeg(["-i", frames, ...x264, "-crf", "23", "-an", join(PUBLIC, "kidid-hero.mp4")]).done;
    await ffmpeg(["-i", frames, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "36", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-pix_fmt", "yuv420p", "-an", join(PUBLIC, "kidid-hero.webm")]).done;
    await ffmpeg(["-i", frames, "-vf", "select=eq(n\\,100)", "-frames:v", "1", "-q:v", "3", join(PUBLIC, "kidid-hero-poster.jpg")]).done;
  } else {
    // The voiced mix from voice.mjs when present, otherwise music only.
    const voiced = join(BUILD, "soundtrack-full.wav");
    const music = existsSync(voiced) ? voiced : join(BUILD, "music-full.wav");
    if (!existsSync(music)) throw new Error("Run `node music.mjs` (and `node voice.mjs`) first.");
    console.log("  audio:", music.endsWith("soundtrack-full.wav") ? "voice-over + music" : "music only");
    await ffmpeg(["-i", frames, "-i", music, ...x264, "-crf", "21", "-c:a", "aac", "-b:a", "192k", "-shortest", join(PUBLIC, "kidid-tour.mp4")]).done;
    // WebM (VP9 + Opus) for browsers without H.264/AAC.
    await ffmpeg(["-i", frames, "-i", music, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "34", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-pix_fmt", "yuv420p", "-c:a", "libopus", "-b:a", "128k", "-shortest", join(PUBLIC, "kidid-tour.webm")]).done;
    // Poster: the logo with its tagline (11.5 s in).
    await ffmpeg(["-i", frames, "-vf", `select=eq(n\\,${Math.round(11.5 * FPS)})`, "-frames:v", "1", "-q:v", "3", join(PUBLIC, "kidid-tour-poster.jpg")]).done;
  }
}

await prepare();
const { url, close } = await serve(4182);
const browser = await launch();
try {
  const stills = opt("still");
  const cuts = opt("cut") ? [opt("cut")] : ["hero", "full"];
  if (stills) {
    const dir = join(BUILD, "stills");
    await mkdir(dir, { recursive: true });
    for (const cut of cuts) {
      const page = await openCut(browser, url, cut);
      for (const t of stills.split(",").map(Number)) {
        await page.evaluate((x) => window.seek(x), t);
        await page.screenshot({ path: join(dir, `${cut}-${t.toFixed(2)}.png`) });
      }
      await page.close();
    }
    console.log("stills →", dir);
  } else {
    for (const cut of cuts) {
      const { duration } = layout(CUTS[cut]);
      const from = Number(opt("from", 0));
      const to = Math.min(duration, Number(opt("to", duration)));
      console.log(`${cut}: ${duration.toFixed(1)} s`);
      const page = await openCut(browser, url, cut);
      const frames = await renderFrames(page, cut, from, to);
      await page.close();
      if (from === 0 && to === duration) await encode(cut, frames);
      else console.log("  partial render kept at", frames);
    }
  }
} finally {
  await browser.close();
  close();
}
