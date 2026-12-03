// Deterministic scene engine: every property is a pure function of time t,
// so render.mjs can seek to any frame and screenshot it.
import { CUTS, FEATURES, FPS, WIPE, layout } from "/video/timeline.mjs";

const params = new URLSearchParams(location.search);
const CUT = params.get("cut") || "full";
const { scenes, duration } = layout(CUTS[CUT]);
const LAYOUT = await (await fetch("/video/assets/screens/layout.json")).json();
const SHOTS = "/video/assets/screens/";
// Voice-over word timings (from voice.mjs) drive the captions in the full cut.
const VOICEOVER =
  CUT === "full" ? await fetch("/video/build/voiceover.json").then((r) => (r.ok ? r.json() : null)).catch(() => null) : null;

/* ───────────── math ───────────── */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const p = (t, start, len) => clamp((t - start) / len);
const lerp = (a, b, x) => a + (b - a) * x;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const expoOut = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Damped spring 0→1 (slight overshoot). */
const spring = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-5.5 * x) * Math.cos(8.5 * x) * (1 - x * 0.15));
/** Piecewise-linear keyframes [[t, v], ...] with ease-in-out between keys. */
function keyed(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t <= t1) return lerp(v0, v1, easeInOut((t - t0) / (t1 - t0 || 1)));
  }
  return keys[keys.length - 1][1];
}

/* ───────────── DOM helpers ───────────── */
const stage = document.getElementById("stage");
function el(tag, cls, parent, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  if (parent) parent.appendChild(n);
  return n;
}
function set(n, s) {
  for (const k in s) n.style[k] = s[k];
}
function icon(name, size = 24, stroke = 2) {
  const nodes = window.ICONS[name];
  if (!nodes) throw new Error(`missing icon ${name}`);
  const inner = nodes
    .map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== "key").map(([k, v]) => `${k}="${v}"`).join(" ")}/>`)
    .join("");
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
}
let markId = 0;
function logoMark(size) {
  const id = `lg${markId++}`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" fill="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse"><stop stop-color="#15827C"/><stop offset="1" stop-color="#0A4F4B"/></linearGradient></defs><rect width="40" height="40" rx="11" fill="url(#${id})"/><rect x=".5" y=".5" width="39" height="39" rx="10.5" stroke="#fff" stroke-opacity=".12"/><path d="M20 8.5c-2.6 1.6-5.6 2.4-8.5 2.5v8.2c0 5.4 3.6 9.5 8.5 11.8 4.9-2.3 8.5-6.4 8.5-11.8V11c-2.9-.1-5.9-.9-8.5-2.5Z" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 15.2v8.6M15.7 19.5h8.6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="30.5" cy="9.5" r="3.6" fill="#E5533A" stroke="#0E605B" stroke-width="1.6"/></svg>`;
}
const WORDMARK = `KID<b>.</b>ID`;

/** Two-line title: line 1 plain, line 2 italic accent. Returns the word spans in reading order. */
function titleWords(parent, lines, { inline = false } = {}) {
  const ws = [];
  lines.forEach((line, i) => {
    const ln = el("span", `line${i === lines.length - 1 && lines.length > 1 ? " accent" : ""}`, parent);
    if (inline) ln.style.display = "inline";
    const parts = line.split(" ");
    parts.forEach((w, j) => {
      ws.push(el("span", "word", ln, w + (j < parts.length - 1 || (inline && i < lines.length - 1) ? " " : "")));
    });
  });
  return ws;
}
function reveal(ws, lt, start, { stagger = 0.065, len = 0.7, dist = 44, blur = 12 } = {}) {
  ws.forEach((w, i) => {
    const x = expoOut(p(lt, start + i * stagger, len));
    w.style.opacity = x;
    w.style.transform = `translateY(${(1 - x) * dist}px)`;
    w.style.filter = x < 0.999 ? `blur(${(1 - x) * blur}px)` : "none";
  });
}
function fadeUp(n, lt, start, { len = 0.7, dist = 26 } = {}) {
  const x = expoOut(p(lt, start, len));
  n.style.opacity = x;
  n.style.transform = `translateY(${(1 - x) * dist}px)`;
}
function popIn(n, lt, start, { len = 0.75, from = 0.6, extra = "" } = {}) {
  const x = p(lt, start, len);
  const s = lerp(from, 1, spring(x));
  n.style.opacity = clamp(x * 3);
  n.style.transform = `${extra} scale(${s})`;
}

/* ───────────── background (shared, periodic over the whole video) ───────────── */
const bg = el("div", "layer", stage);
const BLOBS = [
  { c: "rgba(169,217,213,.55)", x: -380, y: -620, ax: 140, ay: 90, k: 1 },
  { c: "rgba(253,224,217,.75)", x: 1050, y: 80, ax: 120, ay: 140, k: 1 },
  { c: "rgba(211,236,234,.8)", x: 420, y: 340, ax: 180, ay: 70, k: 2 },
  { c: "rgba(222,244,236,.85)", x: 1200, y: -760, ax: 160, ay: 110, k: 1 },
];
const blobEls = BLOBS.map((b) => {
  const n = el("div", "blob", bg);
  n.style.background = `radial-gradient(closest-side, ${b.c}, rgba(244,247,246,0))`;
  return n;
});
el("div", "dots", bg);
function drawBackground(t) {
  const ph = (2 * Math.PI * t) / duration;
  BLOBS.forEach((b, i) => {
    const a = ph * b.k + i * 1.7;
    blobEls[i].style.transform = `translate(${b.x + Math.cos(a) * b.ax}px, ${b.y + Math.sin(a) * b.ay}px)`;
  });
}

/* ───────────── phone ───────────── */
const PHONE_SCALE = 1.03;
const PW = 390 * PHONE_SCALE + 30;
const PH = 891 * PHONE_SCALE + 30;

function statusBar(parent, dark = false) {
  const s = el("div", `status${dark ? " dark" : ""}`, parent);
  el("span", "", s, "9:41");
  const r = el("span", "", s);
  set(r, { display: "flex", alignItems: "center", gap: "7px" });
  r.innerHTML = `<svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><span class="battery"></span>`;
  return s;
}

/**
 * A phone showing real app screens.
 * spec: FEATURES[x].phone, plus optional focus. Returns update(lt, timeScale).
 */
function buildPhone(parent, spec, focusSpec, tone) {
  const phone = el("div", "phone", parent);
  const clip = el("div", "screen-clip", phone);
  set(clip, { width: `${390 * PHONE_SCALE}px`, height: `${891 * PHONE_SCALE}px` });
  const screen = el("div", "screen", clip);
  screen.style.transform = `scale(${PHONE_SCALE})`;
  el("div", "island", screen);
  statusBar(screen);
  const app = el("div", "app", screen);
  let update;

  if (spec.type === "scroll") {
    const meta = LAYOUT.screens[spec.screen];
    const content = el("img", "", app);
    content.src = `${SHOTS}${spec.screen}-full.png`;
    const header = el("img", "", app);
    header.src = `${SHOTS}header.png`;
    set(header, { height: "57px", zIndex: 3 });
    const nav = el("img", "", app);
    nav.src = `${SHOTS}nav-${spec.screen}.png`;
    set(nav, { top: "auto", bottom: "0", height: `${meta.nav}px`, zIndex: 3 });
    let ring = null;
    let rect = null;
    if (focusSpec) {
      rect = meta.rects[focusSpec.rect];
      ring = el("div", `focus${tone === "coral" ? " coral" : ""}`, app);
      const pad = focusSpec.pad ?? 4;
      set(ring, { left: `${rect.x - pad}px`, width: `${rect.w + pad * 2}px`, height: `${rect.h + pad * 2}px` });
    }
    update = (lt, k) => {
      const keys = spec.keys.map(([t, v]) => [t * k, v]);
      const y = keyed(keys, lt);
      content.style.transform = `translateY(${-y}px)`;
      if (ring) {
        const pad = focusSpec.pad ?? 4;
        const x = p(lt, focusSpec.at * k, 0.55);
        ring.style.top = `${rect.y - pad - y}px`;
        ring.style.opacity = easeOut(x);
        ring.style.transform = `scale(${lerp(1.06, 1, expoOut(x))})`;
      }
    };
  } else {
    const layers = spec.frames.map(([t, name]) => {
      if (name === "lockscreen") {
        const lock = el("div", "lock", screen);
        lock.style.zIndex = 5;
        el("div", "island", lock).style.zIndex = 6;
        statusBar(lock, true);
        const clock = el("div", "lock-clock", lock, `<div class="d">Thursday 3 December</div><div class="t">9:41</div>`);
        clock.style.zIndex = 2;
        const img = el("img", "", lock);
        img.src = `${SHOTS}lockscreen.png`;
        set(img, { position: "absolute", left: "0", width: "390px", top: `${891 - 693 - 40}px` });
        return { t, n: lock };
      }
      const img = el("img", "", app);
      img.src = `${SHOTS}${name}.png`;
      set(img, { height: "844px", objectFit: "cover", objectPosition: "top" });
      return { t, n: img };
    });
    update = (lt, k) => {
      layers.forEach((L, i) => {
        if (i === 0) return (L.n.style.opacity = 1);
        const x = easeInOut(p(lt, L.t * k - 0.2, 0.4));
        L.n.style.opacity = x;
        L.n.style.transform = L.n.classList.contains("lock") ? `translateY(${(1 - x) * 40}px)` : "none";
      });
    };
  }
  return { phone, update };
}

function placePhone(phone, cx, cy) {
  set(phone, { left: `${cx - PW / 2}px`, top: `${cy - PH / 2}px` });
  return { x: cx - PW / 2, y: cy - PH / 2, w: PW, h: PH };
}

function buildToast(parent, spec) {
  const n = el("div", `toast tone-${spec.tone || "teal"}`, parent);
  el("div", "ic", n, icon(spec.icon, 30, 2.2));
  el("div", "", n, `<div class="t1">${spec.title}</div><div class="t2">${spec.sub}</div>`);
  return n;
}

/**
 * Caption words with their times (seconds into the scene). With a voice-over the
 * words appear as they are spoken; without one they follow a steady pace.
 */
function captionWords(s, text) {
  const line = VOICEOVER?.lines.find((l) => l.scene === s.index && l.caption);
  if (line) return line.words.map((w) => ({ w: w.w, hl: w.hl, t: w.t - s.start }));
  return text.split(" ").map((w, i) => ({ w: w.replace(/^\*/, ""), hl: w.startsWith("*"), t: 1.2 + i * 0.17 }));
}
function buildCaption(parent, words) {
  const n = el("div", "caption", parent);
  const ws = words.map((w, i) => el("span", `word${w.hl ? " hl" : ""}`, n, w.w + (i < words.length - 1 ? " " : "")));
  return { n, ws, words };
}
function drawCaption(c, lt) {
  fadeUp(c.n, lt, c.words[0].t - 0.3, { len: 0.45, dist: 18 });
  c.ws.forEach((w, i) => {
    const x = expoOut(p(lt, c.words[i].t - 0.04, 0.32));
    w.style.opacity = 0.18 + 0.82 * x;
    w.style.transform = `translateY(${(1 - x) * 8}px)`;
    w.style.filter = x < 0.999 ? `blur(${(1 - x) * 4}px)` : "none";
  });
}

/* ───────────── scene builders: each returns draw(lt) ───────────── */
const BUILD = {
  problem(root, s) {
    const lines = s.lines.map((text) => {
      const wrap = el("div", "abs title", root);
      set(wrap, { left: "0", right: "0", top: "450px", textAlign: "center", fontSize: "108px" });
      const inner = el("span", "", wrap);
      set(inner, { position: "relative", display: "inline-block" });
      const ws = titleWords(inner, [text]);
      const strike = el("div", "strike", inner);
      set(strike, { left: "-12px", right: "-12px", top: "52%" });
      return { wrap, inner, ws, strike };
    });
    const slot = s.dur / s.lines.length;
    return (lt) => {
      lines.forEach((L, i) => {
        const l = lt - i * slot;
        const on = l >= 0 && l < slot + 0.01;
        L.wrap.style.display = on ? "block" : "none";
        if (!on) return;
        reveal(L.ws, l, 0, { stagger: 0.06 });
        const sx = easeInOut(p(l, 0.95, 0.35));
        L.strike.style.transform = `scaleX(${sx})`;
        const dim = p(l, 0.95, 0.35);
        L.inner.style.color = dim > 0 ? `rgb(${lerp(13, 135, dim)},${lerp(31, 149, dim)},${lerp(30, 147, dim)})` : "";
        const out = easeOut(p(l, slot - 0.32, 0.32));
        const last = i === lines.length - 1;
        if (!last) {
          L.wrap.style.opacity = 1 - out;
          L.wrap.style.transform = `translateY(${-out * 40}px)`;
          L.wrap.style.filter = out > 0 ? `blur(${out * 10}px)` : "none";
        }
      });
    };
  },

  statement(root, s) {
    const t = el("div", "abs title", root);
    set(t, { left: "0", right: "0", top: "440px", textAlign: "center", fontSize: "136px" });
    const ws = titleWords(t, s.title, { inline: true });
    return (lt) => reveal(ws, lt, 0.05, { stagger: 0.09 });
  },

  logo(root) {
    const rings = [0, 1].map(() => {
      const r = el("div", "abs", root);
      set(r, { left: "960px", top: "430px", width: "10px", height: "10px", borderRadius: "50%", border: "3px solid var(--teal-300)" });
      return r;
    });
    const row = el("div", "abs brand", root);
    set(row, { left: "0", right: "0", top: "340px", justifyContent: "center", gap: "40px" });
    const mark = el("div", "", row, logoMark(184));
    const wmWrap = el("div", "", row);
    set(wmWrap, { overflow: "hidden", padding: "0 10px" });
    const wm = el("div", "wordmark", wmWrap, WORDMARK);
    set(wm, { fontSize: "150px", lineHeight: "1" });
    const tag = el("div", "abs title", root);
    set(tag, { left: "0", right: "0", top: "640px", textAlign: "center", fontSize: "60px", fontWeight: "500" });
    const ws = titleWords(tag, ["Your child's health — readable by a doctor in", "any country."], { inline: true });
    let wmWidth = 0;
    return (lt) => {
      if (!wmWidth) wmWidth = wm.offsetWidth + 60;
      rings.forEach((r, i) => {
        const x = p(lt, 0.15 + i * 0.22, 1.2);
        const size = lerp(180, 900, easeOut(x));
        set(r, { width: `${size}px`, height: `${size}px`, transform: `translate(-50%,-50%)`, opacity: x > 0 && x < 1 ? (1 - x) * 0.7 : 0 });
      });
      const m = p(lt, 0.0, 0.9);
      mark.style.transform = `scale(${spring(m)}) rotate(${(1 - spring(m)) * -14}deg)`;
      mark.style.opacity = clamp(m * 4);
      const w = expoOut(p(lt, 0.55, 0.9));
      // Mark starts centred alone, then slides left as the wordmark unrolls.
      row.style.transform = `translateX(${(1 - w) * (wmWidth / 2)}px)`;
      wmWrap.style.width = `${w * wmWidth}px`;
      wm.style.opacity = w;
      reveal(ws, lt, 1.25, { stagger: 0.07 });
    };
  },

  feature(root, s) {
    const f = FEATURES[s.id];
    const k = s.dur / 6; // feature timings are authored for 6 s
    const left = s.side === "left";
    const coral = f.tone === "coral";
    const phoneCx = left ? 1330 : 590;
    const x0 = left ? 150 : 920;
    const col = el("div", "abs", root);
    set(col, { left: `${x0}px`, width: "860px", top: "110px", height: s.compact ? "860px" : "760px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: "28px" });
    const tile = el("div", `tile${coral ? " coral" : ""}`, col, icon(f.icon, 48, 2));
    const eyebrow = el("div", `eyebrow${coral ? " coral" : ""}`, col, `${icon(f.icon, 20, 2.4)}<span>${f.eyebrow}</span>`);
    const title = el("div", `title${coral ? " coral" : ""}`, col);
    set(title, { fontSize: "86px", marginTop: "4px" });
    const ws = titleWords(title, f.title);
    const sub = el("div", "sub", col, f.sub);
    sub.style.maxWidth = "700px";
    const cap = !s.compact && f.vo ? buildCaption(root, captionWords(s, f.vo)) : null;
    if (cap) set(cap.n, { left: `${x0}px`, top: "905px" });

    const { phone, update } = buildPhone(root, f.phone, f.focus, f.tone);
    const box = placePhone(phone, phoneCx, 540);
    const toast = f.toast ? buildToast(root, f.toast) : null;
    if (toast) {
      if (left) set(toast, { left: `${box.x + box.w - 150}px`, top: `${box.y + box.h * 0.64}px` });
      else set(toast, { right: `${1920 - box.x - 150}px`, top: `${box.y + box.h * 0.64}px` });
    }
    return (lt) => {
      const e = expoOut(p(lt, 0, 1.0));
      const dir = left ? 1 : -1;
      phone.style.opacity = clamp(e * 1.6);
      phone.style.transform = `translate(${dir * (1 - e) * 180}px, ${Math.sin((2 * Math.PI * lt) / 6) * 6}px) rotate(${dir * (1 - e) * 5}deg)`;
      update(lt, k);
      popIn(tile, lt, 0.12, { from: 0.4 });
      fadeUp(eyebrow, lt, 0.24);
      reveal(ws, lt, 0.32, { stagger: 0.06 });
      fadeUp(sub, lt, 0.8);
      if (cap) drawCaption(cap, lt);
      if (toast) popIn(toast, lt, f.toast.at * k, { from: 0.7, extra: `translateY(${(1 - expoOut(p(lt, f.toast.at * k, 0.6))) * 30}px)` });
    };
  },

  overview(root, s) {
    const col = el("div", "abs", root);
    set(col, { left: "150px", width: "820px", top: "110px", height: "760px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: "30px" });
    const title = el("div", "title", col);
    set(title, { fontSize: "92px" });
    const ws = titleWords(title, s.title);
    const sub = el("div", "sub", col, "Built for families who move between countries — and the doctors who treat their children.");
    sub.style.maxWidth = "700px";
    const cap = buildCaption(root, captionWords(s, s.vo));
    set(cap.n, { left: "150px", top: "905px" });
    const { phone, update } = buildPhone(root, { type: "scroll", screen: "home", keys: [[0, 0], [2.2, 0], [5, 150], [6, 150]] });
    const box = placePhone(phone, 1380, 540);
    const toasts = [
      [{ icon: "syringe", tone: "success", title: "21 vaccines", sub: "Schedule checked" }, { right: `${1920 - box.x - 70}px`, top: `${box.y + 150}px` }, 1.3],
      [{ icon: "shield-alert", tone: "coral", title: "SOS card ready", sub: "EN · AR · RU" }, { left: `${box.x + box.w - 70}px`, top: `${box.y + 430}px` }, 1.6],
      [{ icon: "file-text", tone: "teal", title: "4 documents", sub: "Visa, insurance, school" }, { right: `${1920 - box.x - 70}px`, top: `${box.y + 700}px` }, 1.9],
    ].map(([spec, pos, at]) => {
      const n = buildToast(root, spec);
      set(n, pos);
      return { n, at };
    });
    return (lt) => {
      const e = expoOut(p(lt, 0, 1.0));
      phone.style.opacity = clamp(e * 1.6);
      phone.style.transform = `translateY(${(1 - e) * 120 + Math.sin((2 * Math.PI * lt) / 6) * 6}px)`;
      update(lt, 1);
      reveal(ws, lt, 0.2, { stagger: 0.06 });
      fadeUp(sub, lt, 0.75);
      drawCaption(cap, lt);
      toasts.forEach((T) => popIn(T.n, lt, T.at, { from: 0.7, extra: `translateY(${(1 - expoOut(p(lt, T.at, 0.6))) * 30}px)` }));
    };
  },

  numbers(root, s) {
    const col = el("div", "abs", root);
    set(col, { left: "150px", width: "820px", top: "110px", height: "760px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: "14px" });
    const num = el("div", "big-number", col, "1");
    const label = el("div", "title", col);
    set(label, { fontSize: "72px" });
    const ws = titleWords(label, ["national vaccine", "schedules."]);
    const sub = el("div", "sub", col, s.sub);
    sub.style.marginTop = "18px";
    const cap = buildCaption(root, captionWords(s, s.vo));
    set(cap.n, { left: "150px", top: "905px" });
    const { phone, update } = buildPhone(root, { type: "scroll", screen: "health", keys: [[0, 410], [6, 410]] }, { rect: "compare", at: 0.8, pad: 6 });
    const box = placePhone(phone, 1330, 540);
    const NAMES = { AE: "UAE", RU: "Russia", GB: "United Kingdom", US: "United States", DE: "Germany" };
    const spots = [
      { right: 1920 - box.x - 36, top: box.y + 110 },
      { left: box.x + box.w - 36, top: box.y + 250 },
      { right: 1920 - box.x - 30, top: box.y + 470 },
      { left: box.x + box.w - 30, top: box.y + 600 },
      { right: 1920 - box.x - 40, top: box.y + 790 },
    ];
    const flags = s.flags.map((code, i) => {
      const n = el("div", "flag", root, `<img src="/flags/${code}.svg" alt=""><span>${NAMES[code]}</span>`);
      const pos = spots[i];
      set(n, Object.fromEntries(Object.entries(pos).map(([a, v]) => [a, `${v}px`])));
      return n;
    });
    return (lt) => {
      const e = expoOut(p(lt, 0, 1.0));
      phone.style.opacity = clamp(e * 1.6);
      phone.style.transform = `translateX(${(1 - e) * 180}px) translateY(${Math.sin((2 * Math.PI * lt) / 6) * 6}px)`;
      update(lt, 1);
      const c = p(lt, 0.35, 1.5);
      num.textContent = String(Math.max(1, Math.round(lerp(1, s.count, easeOut(c)))));
      fadeUp(num, lt, 0.15, { dist: 40 });
      reveal(ws, lt, 0.5, { stagger: 0.07 });
      fadeUp(sub, lt, 1.0);
      drawCaption(cap, lt);
      flags.forEach((n, i) => {
        const at = 0.45 + i * 0.3;
        popIn(n, lt, at, { from: 0.5, extra: `translateY(${Math.sin(lt * 1.3 + i) * 5}px)` });
      });
    };
  },

  platforms(root, s) {
    const t = el("div", "abs title", root);
    set(t, { left: "0", right: "0", top: "230px", textAlign: "center", fontSize: "112px" });
    const ws = titleWords(t, s.title, { inline: true });
    const grid = el("div", "abs", root);
    set(grid, { left: "150px", right: "150px", top: "480px", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "30px 30px" });
    const chips = s.chips.map(([ic, label]) => el("div", "chip", grid, `<span class="ic">${icon(ic, 36, 2.2)}</span><span>${label}</span>`));
    const capRow = el("div", "abs", root);
    set(capRow, { left: "0", right: "0", top: "905px", display: "flex", justifyContent: "center" });
    const cap = s.vo ? buildCaption(capRow, captionWords(s, s.vo)) : null;
    if (cap) cap.n.style.position = "relative";
    return (lt) => {
      reveal(ws, lt, 0.1, { stagger: 0.07 });
      if (cap) drawCaption(cap, lt);
      chips.forEach((c, i) => popIn(c, lt, 0.55 + i * 0.1, { from: 0.6, extra: `translateY(${(1 - expoOut(p(lt, 0.55 + i * 0.1, 0.6))) * 40}px)` }));
    };
  },

  end(root, s) {
    const brand = el("div", "abs brand", root);
    set(brand, { left: "0", right: "0", top: "190px", justifyContent: "center", gap: "22px" });
    el("div", "", brand, logoMark(96));
    const wm = el("div", "wordmark", brand, WORDMARK);
    set(wm, { fontSize: "76px" });
    const t = el("div", "abs title", root);
    set(t, { left: "0", right: "0", top: "360px", textAlign: "center", fontSize: "112px" });
    const ws = titleWords(t, s.title);
    const ctaRow = el("div", "abs", root);
    set(ctaRow, { left: "0", right: "0", top: "660px", display: "flex", justifyContent: "center" });
    const cta = el("div", "cta", ctaRow, `<span>${s.cta}</span>${icon("arrow-right", 36, 2.4)}<span class="shine"></span>`);
    const shine = cta.querySelector(".shine");
    const ticks = el("div", "abs", root);
    set(ticks, { left: "0", right: "0", top: "810px", display: "flex", justifyContent: "center", gap: "44px" });
    const tickEls = s.ticks.map((x) => el("span", "tick", ticks, `<span class="c">${icon("check", 18, 3)}</span>${x}`));
    return (lt) => {
      popIn(brand, lt, 0.1, { from: 0.7 });
      reveal(ws, lt, 0.35, { stagger: 0.07 });
      popIn(cta, lt, 1.2, { from: 0.6 });
      const sh = (lt - 2.0) % 2.6;
      shine.style.left = `${lt < 2 ? -200 : lerp(-200, 520, easeInOut(clamp(sh / 0.9)))}px`;
      tickEls.forEach((n, i) => fadeUp(n, lt, 1.6 + i * 0.12));
    };
  },
};

/* ───────────── build all scenes ───────────── */
const built = scenes.map((s, index) => {
  const root = el("div", "layer", stage);
  root.style.display = "none";
  const draw = BUILD[s.kind](root, { ...s, index });
  return { ...s, root, draw };
});

/* ───────────── chrome: brand + counter + progress ───────────── */
const chrome = el("div", "abs brand", stage);
set(chrome, { left: "60px", top: "46px", gap: "14px", zIndex: 20 });
el("div", "", chrome, logoMark(50));
const chromeWm = el("div", "wordmark", chrome, WORDMARK);
set(chromeWm, { fontSize: "30px" });
const counter = el("div", "counter", chrome, "01 / 07");
counter.style.marginLeft = "10px";
const progress = CUT === "full" ? el("div", "progress", stage) : null;
if (progress) progress.style.zIndex = 20;
const CHROME_KINDS = new Set(["feature", "overview", "numbers", "platforms"]);

/* ───────────── wipe ───────────── */
const wipe = el("div", "layer", stage);
wipe.style.zIndex = 30;
wipe.style.pointerEvents = "none";
const BANDS = [
  { x: 0, w: 560, c: "linear-gradient(90deg, #0a4f4b, #0c6f6a)" },
  { x: 600, w: 300, c: "linear-gradient(90deg, #16857e, #3d9e97)" },
  { x: 940, w: 110, c: "linear-gradient(90deg, #ef6a50, #e5533a)" },
].map((b) => {
  const n = el("div", "band", wipe);
  set(n, { width: `${b.w}px`, background: b.c });
  return { ...b, n };
});

/* ───────────── seek ───────────── */
function sceneAt(t) {
  let i = built.findIndex((s) => t >= s.start && t < s.start + s.dur);
  if (i < 0) i = built.length - 1;
  return i;
}

function seek(t) {
  drawBackground(t);
  const i = sceneAt(t);
  const cur = built[i];
  const next = built[i + 1];
  const visible = new Map();

  // Current scene, fading in on its own entry.
  const lt = t - cur.start;
  let curOpacity = 1;
  if (cur.enter === "fade") curOpacity = easeOut(p(lt, 0, 0.35));
  if (cur.enter === "wipe") curOpacity = easeOut(p(lt, 0, 0.3));
  visible.set(cur, curOpacity);
  // The previous scene stays briefly behind a fade entry.
  const prev = built[i - 1];
  if (prev && cur.enter === "fade" && lt < 0.35) visible.set(prev, 1 - easeOut(p(lt, 0, 0.35)));
  // Ahead of a wipe, the outgoing scene dissolves under the stripes.
  if (next && next.enter === "wipe") {
    const out = p(t, next.start - 0.28, 0.28);
    visible.set(cur, curOpacity * (1 - easeInOut(out)));
  }

  for (const s of built) {
    const o = visible.get(s);
    if (o == null || o <= 0.001) {
      s.root.style.display = "none";
      continue;
    }
    s.root.style.display = "block";
    s.root.style.opacity = o;
    s.draw(t - s.start);
  }

  // Wipe bands around any wipe cut within reach.
  let band = null;
  for (const s of built) {
    if (s.enter !== "wipe") continue;
    const u = p(t, s.start - WIPE / 2, WIPE);
    if (u > 0 && u < 1) band = u;
  }
  wipe.style.display = band == null ? "none" : "block";
  if (band != null) {
    const gx = lerp(-1500, 2500, easeInOut(band));
    BANDS.forEach((b) => (b.n.style.transform = `translateX(${gx + b.x}px) skewX(-18deg)`));
  }

  // Brand chrome.
  const showChrome = CHROME_KINDS.has(cur.kind);
  const chromeIn = showChrome ? (cur.enter === "wipe" && i === 0 ? 1 : built[i - 1] && CHROME_KINDS.has(built[i - 1].kind) ? 1 : easeOut(p(lt, 0.1, 0.5))) : 0;
  const chromeOut = next && !CHROME_KINDS.has(next.kind) ? 1 - easeOut(p(t, next.start - 0.3, 0.3)) : 1;
  chrome.style.opacity = chromeIn * chromeOut;
  counter.style.display = cur.kind === "feature" ? "inline-flex" : "none";
  if (cur.kind === "feature") {
    counter.textContent = `${String(cur.n).padStart(2, "0")} / ${String(cur.of).padStart(2, "0")}`;
    const flip = p(lt, 0, 0.35);
    counter.style.transform = `translateY(${(1 - expoOut(flip)) * 10}px)`;
    counter.style.opacity = clamp(0.2 + flip);
  }
  if (progress) progress.style.width = `${(t / duration) * 1920}px`;
}

// Decode every image before rendering starts.
await document.fonts.ready;
await Promise.all([...document.images].map((img) => img.decode().catch(() => console.warn("image failed", img.src))));
window.seek = seek;
window.VIDEO = { cut: CUT, duration, fps: FPS, scenes: scenes.map((s) => ({ kind: s.kind, id: s.id, start: s.start, dur: s.dur, enter: s.enter })) };
seek(Number(params.get("t") || 0));
window.READY = true;
