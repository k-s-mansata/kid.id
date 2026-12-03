// Shared helpers for the video scripts: paths, a tiny static server and the browser.
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromium } from "playwright-core";

export const VIDEO_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const ROOT = resolve(VIDEO_DIR, "..");
export const OUT_DIR = join(ROOT, "out");
export const ASSETS = join(VIDEO_DIR, "assets");
export const BUILD = join(VIDEO_DIR, "build");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".txt": "text/plain",
  ".webmanifest": "application/manifest+json",
};

const isFile = async (p) => {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
};

/**
 * Serves the static export (out/) at / and this folder at /video/,
 * mirroring Firebase cleanUrls so /app resolves to app.html.
 */
export function serve(port = 4180) {
  const server = http.createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const [base, rel] = path.startsWith("/video/") ? [VIDEO_DIR, path.slice(7)] : [OUT_DIR, path];
    const cands = rel === "/" || rel === "" ? ["index.html"] : [rel, `${rel}.html`, `${rel}/index.html`];
    for (const c of cands) {
      const f = join(base, c);
      if (!f.startsWith(base) || !(await isFile(f))) continue;
      res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream", "cache-control": "no-store" });
      return res.end(await readFile(f));
    }
    res.writeHead(404);
    res.end("not found");
  });
  return new Promise((ok) => server.listen(port, () => ok({ url: `http://localhost:${port}`, close: () => server.close() })));
}

/** Chromium from the Playwright cache (no download needed). */
export async function launch() {
  const base = join(homedir(), "Library/Caches/ms-playwright");
  const candidates = ["chromium-1148", "chromium-1248"].flatMap((d) => [
    join(base, d, "chrome-mac/Chromium.app/Contents/MacOS/Chromium"),
    join(base, d, "chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium"),
  ]);
  const executablePath = candidates.find((p) => existsSync(p));
  return chromium.launch(executablePath ? { executablePath } : {});
}

export function requireBuild() {
  if (!existsSync(join(OUT_DIR, "app.html"))) {
    console.error("No static export found. Run `npm run build` in the project root first.");
    process.exit(1);
  }
}
