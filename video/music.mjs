// Original soundtrack, synthesised from scratch (no samples, no licensed audio).
// 120 BPM, Am – F – C – G, arranged against the full cut's timeline so the drop
// lands on the logo, whooshes ride the wipes and soft pops mark the cards.
//
// Output: build/music-full.wav (loudness-normalised to −16 LUFS).
import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { BUILD } from "./lib/common.mjs";
import { BAR, BPM, CUTS, FEATURES, WIPE, layout } from "./timeline.mjs";

const SR = 48000;
const { scenes, duration } = layout(CUTS.full);
const LEN = Math.ceil((duration + 0.5) * SR);
const BEAT = 60 / BPM;

/* ───────── buses ───────── */
const bus = () => [new Float32Array(LEN), new Float32Array(LEN)];
const pads = bus();
const bass = bus();
const drums = bus();
const plucks = bus();
const fx = bus();
const verbSend = bus();

/* ───────── helpers ───────── */
const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const m = (name) => {
  const [, l, acc, o] = name.match(/^([A-G])(#|b)?(-?\d)$/);
  return 12 * (Number(o) + 1) + NOTE[l] + (acc === "#" ? 1 : acc === "b" ? -1 : 0);
};
let seed = 1234567;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rand() * 2 - 1;

class Biquad {
  constructor(type, f, q = 0.707) {
    this.type = type;
    this.q = q;
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
    this.set(f);
  }
  set(f, q = this.q) {
    const w = (2 * Math.PI * Math.min(f, SR * 0.45)) / SR;
    const c = Math.cos(w);
    const a = Math.sin(w) / (2 * q);
    let b0, b1, b2;
    if (this.type === "lp") [b0, b1, b2] = [(1 - c) / 2, 1 - c, (1 - c) / 2];
    else if (this.type === "hp") [b0, b1, b2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2];
    else [b0, b1, b2] = [a, 0, -a]; // band-pass
    const a0 = 1 + a;
    this.b0 = b0 / a0;
    this.b1 = b1 / a0;
    this.b2 = b2 / a0;
    this.a1 = (-2 * c) / a0;
    this.a2 = (1 - a) / a0;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1;
    this.x1 = x;
    this.y2 = this.y1;
    this.y1 = y;
    return y;
  }
}

/** Band-limited sawtooth (polyBLEP). */
function sawFactory(freq) {
  let ph = rand();
  const dt = freq / SR;
  const blep = (t) => {
    if (t < dt) {
      t /= dt;
      return t + t - t * t - 1;
    }
    if (t > 1 - dt) {
      t = (t - 1) / dt;
      return t * t + t + t + 1;
    }
    return 0;
  };
  return () => {
    const v = 2 * ph - 1 - blep(ph);
    ph += dt;
    if (ph >= 1) ph -= 1;
    return v;
  };
}

function add(b, i, l, r, send = 0) {
  if (i < 0 || i >= LEN) return;
  b[0][i] += l;
  b[1][i] += r;
  if (send) {
    verbSend[0][i] += l * send;
    verbSend[1][i] += r * send;
  }
}
const panLR = (p) => [Math.cos(((p + 1) * Math.PI) / 4), Math.sin(((p + 1) * Math.PI) / 4)];

/* ───────── arrangement ───────── */
const PROG = [
  ["A2", ["A3", "C4", "E4", "G4"]],
  ["F2", ["F3", "A3", "C4", "E4"]],
  ["C3", ["G3", "C4", "E4", "B4"]],
  ["G2", ["G3", "B3", "D4", "A4"]],
];
const T_DROP = scenes.find((s) => s.kind === "logo").start; // 8 s
const T_RISE = scenes.find((s) => s.kind === "statement").start; // 6 s
const T_GROOVE = scenes.find((s) => s.kind === "overview").start; // 12 s
const T_END = scenes.find((s) => s.kind === "end").start; // 70 s
const T_OUTRO = T_END + 2 * BAR; // drums out
const FADE_FROM = duration - 1.6;

const bars = Math.ceil(duration / BAR);
const master = (t) => (t > FADE_FROM ? Math.max(0, 1 - (t - FADE_FROM) / (duration - FADE_FROM)) : 1);

// Pad: two detuned saws per note, low-passed; filter opens through the riser.
for (let b = 0; b < bars; b++) {
  const [, chord] = PROG[b % 4];
  const last = b === bars - 1;
  const t0 = b * BAR;
  const t1 = last ? duration + 0.4 : t0 + BAR + 0.5;
  chord.forEach((n, ni) => {
    for (const det of [-0.08, 0.08]) {
      const osc = sawFactory(midiHz(m(n) + det));
      const lp = new Biquad("lp", 800, 0.6);
      const [gl, gr] = panLR(det > 0 ? 0.45 : -0.45);
      const s0 = Math.floor(t0 * SR);
      const s1 = Math.floor(t1 * SR);
      for (let i = s0; i < s1; i++) {
        const t = i / SR;
        const lt = t - t0;
        const env = Math.min(1, lt / 0.35) * (t > t0 + BAR ? Math.max(0, 1 - (t - t0 - BAR) / 0.5) : 1);
        if (i % 64 === 0) {
          let cut = t < T_RISE ? 700 : t < T_DROP ? 700 + 2600 * ((t - T_RISE) / (T_DROP - T_RISE)) ** 2 : t < T_OUTRO ? 2200 : 1400;
          cut *= 1 + 0.12 * Math.sin(2 * Math.PI * t * 0.25 + ni);
          lp.set(cut);
        }
        const v = lp.run(osc()) * env * 0.06 * master(t);
        add(pads, i, v * gl, v * gr, 0.35);
      }
    }
  });
}

// Kick, with the times kept for side-chain ducking.
const kicks = [];
for (let t = T_DROP; t < T_OUTRO; t += BEAT) kicks.push(t);
for (const tk of kicks) {
  const s0 = Math.floor(tk * SR);
  let ph = 0;
  for (let i = 0; i < 0.45 * SR; i++) {
    const t = i / SR;
    const f = 46 + 110 * Math.exp(-t * 32);
    ph += (2 * Math.PI * f) / SR;
    const v = Math.sin(ph) * Math.exp(-t * 8.5) * 0.55 + noise() * Math.exp(-t * 400) * 0.08;
    add(drums, s0 + i, v, v);
  }
}
function duckAt(t) {
  let last = -10;
  for (let k = kicks.length - 1; k >= 0; k--) {
    if (kicks[k] <= t) {
      last = kicks[k];
      break;
    }
  }
  return 1 - 0.55 * Math.exp(-(t - last) * 9);
}

// Bass: root on eighth notes, accent off-beats.
for (let t = T_DROP; t < T_END + 3 * BAR; t += BEAT / 2) {
  const b = Math.floor(t / BAR + 1e-6);
  const root = m(PROG[b % 4][0]);
  const step = Math.round((t % BEAT) / (BEAT / 2));
  const vel = step ? 0.9 : 0.55;
  const s0 = Math.floor(t * SR);
  let ph = 0;
  const f = midiHz(root);
  for (let i = 0; i < BEAT * 0.48 * SR; i++) {
    const lt = i / SR;
    ph += (2 * Math.PI * f) / SR;
    const raw = Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph);
    const env = Math.min(1, lt / 0.006) * Math.exp(-lt * 5);
    const v = Math.tanh(raw * 1.4) * env * vel * 0.2 * master(t + lt);
    add(bass, s0 + i, v, v);
  }
}

// Clap on 2 and 4.
for (let t = T_GROOVE + BEAT; t < T_OUTRO; t += 2 * BEAT) {
  const bp = new Biquad("bp", 1500, 0.9);
  const s0 = Math.floor(t * SR);
  for (let i = 0; i < 0.3 * SR; i++) {
    const lt = i / SR;
    const bursts = lt < 0.03 ? Math.exp(-((lt * 1000) % 10) / 3) : 1;
    const v = bp.run(noise()) * Math.exp(-lt * 16) * bursts * 0.32;
    add(drums, s0 + i, v * 0.9, v, 0.25);
  }
}

// Hats: off-beat eighths plus quiet sixteenth shaker.
for (let t = T_GROOVE; t < T_OUTRO; t += BEAT / 4) {
  const sixteenth = Math.round((t - T_GROOVE) / (BEAT / 4)) % 4;
  const vel = sixteenth === 2 ? 0.16 : 0.045;
  const hp = new Biquad("hp", 7500, 0.7);
  const s0 = Math.floor(t * SR);
  const decay = sixteenth === 2 ? 38 : 70;
  const pan = sixteenth % 2 ? 0.3 : -0.2;
  const [gl, gr] = panLR(pan);
  for (let i = 0; i < 0.12 * SR; i++) {
    const lt = i / SR;
    const v = hp.run(noise()) * Math.exp(-lt * decay) * vel;
    add(drums, s0 + i, v * gl, v * gr);
  }
}

// Pluck arpeggio (eighths), sparse in the intro, with a ping-pong delay.
const ARP = [0, 2, 1, 3, 2, 1, 3, 2];
const pluckDelay = bus();
for (let t = 0; t < duration - 1; t += BEAT / 2) {
  const step = Math.round(t / (BEAT / 2));
  const intro = t < T_DROP;
  if (intro && step % 2) continue;
  if (t >= T_RISE && t < T_DROP) continue; // the riser owns this bar
  const b = Math.floor(t / BAR + 1e-6);
  const chord = PROG[b % 4][1];
  const note = m(chord[ARP[step % 8]]) + 12;
  const f = midiHz(note);
  const s0 = Math.floor(t * SR);
  const lp = new Biquad("lp", intro ? 1800 : 3200, 0.8);
  let ph = 0;
  const vel = (intro ? 0.27 : 0.22) * (step % 4 === 0 ? 1 : 0.75) * master(t);
  const pan = Math.sin(step * 1.7) * 0.35;
  const [gl, gr] = panLR(pan);
  for (let i = 0; i < 0.5 * SR; i++) {
    const lt = i / SR;
    ph += f / SR;
    const tri = 1 - 4 * Math.abs((ph % 1) - 0.5);
    const sq = (ph % 1) < 0.5 ? 0.35 : -0.35;
    const v = lp.run(tri + sq * 0.4) * Math.exp(-lt * 9) * Math.min(1, lt / 0.003) * vel;
    add(plucks, s0 + i, v * gl, v * gr, 0.2);
    pluckDelay[0][s0 + i] += v * gl;
    pluckDelay[1][s0 + i] += v * gr;
  }
}
{
  const d = Math.round(BEAT * 0.75 * SR);
  for (let i = d; i < LEN; i++) {
    // Ping-pong: left feeds right and back, with decay.
    plucks[0][i] += pluckDelay[1][i - d] * 0.42;
    plucks[1][i] += pluckDelay[0][i - d] * 0.42;
    pluckDelay[0][i] += pluckDelay[1][i - d] * 0.38;
    pluckDelay[1][i] += pluckDelay[0][i - d] * 0.38;
  }
}

/* ───────── sound design synced to the picture ───────── */
// Riser into the drop.
{
  const bp = new Biquad("bp", 400, 1.2);
  const s0 = Math.floor(T_RISE * SR);
  const s1 = Math.floor(T_DROP * SR);
  for (let i = s0; i < s1; i++) {
    const x = (i - s0) / (s1 - s0);
    if (i % 32 === 0) bp.set(400 + 7000 * x * x, 1.2);
    const v = bp.run(noise()) * x * x * 0.42;
    const [gl, gr] = panLR(Math.sin(x * 9) * 0.4);
    add(fx, i, v * gl, v * gr, 0.3);
  }
}
// Impact on the drop.
{
  const s0 = Math.floor(T_DROP * SR);
  const lp = new Biquad("lp", 3000, 0.7);
  let ph = 0;
  for (let i = 0; i < 2.2 * SR; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (40 + 60 * Math.exp(-t * 6))) / SR;
    const v = Math.sin(ph) * Math.exp(-t * 2.2) * 0.5 + lp.run(noise()) * Math.exp(-t * 7) * 0.22;
    add(fx, s0 + i, v, v, 0.5);
  }
}
/** Whoosh: band-passed noise sweeping up then down, panned left → right like the stripes. */
function whoosh(tc, gain = 0.4) {
  const len = WIPE + 0.35;
  const s0 = Math.floor((tc - WIPE / 2 - 0.1) * SR);
  const bp = new Biquad("bp", 300, 1.4);
  const lp = new Biquad("lp", 6000, 0.7);
  for (let i = 0; i < len * SR; i++) {
    const x = i / (len * SR);
    const shape = Math.sin(Math.PI * Math.min(1, x * 1.15)) ** 2;
    if (i % 32 === 0) bp.set(250 + 3200 * Math.sin(Math.PI * x) ** 1.5, 1.4);
    const v = lp.run(bp.run(noise())) * shape * gain;
    const [gl, gr] = panLR(-0.8 + 1.6 * x);
    add(fx, s0 + i, v * gl, v * gr, 0.25);
  }
}
/** Soft UI pop for cards and chips. */
function pop(t, pan = 0, gain = 0.16, pitch = 1) {
  const s0 = Math.floor(t * SR);
  let ph = 0;
  const [gl, gr] = panLR(pan);
  for (let i = 0; i < 0.16 * SR; i++) {
    const lt = i / SR;
    ph += (2 * Math.PI * (700 + 900 * Math.exp(-lt * 40)) * pitch) / SR;
    const v = Math.sin(ph) * Math.exp(-lt * 30) * Math.min(1, lt / 0.002) * gain;
    add(fx, s0 + i, v * gl, v * gr, 0.3);
  }
}
/** Strikethrough swish. */
function swish(t) {
  const s0 = Math.floor(t * SR);
  const hp = new Biquad("hp", 2500, 0.7);
  for (let i = 0; i < 0.4 * SR; i++) {
    const x = i / (0.4 * SR);
    const v = hp.run(noise()) * Math.sin(Math.PI * x) ** 2 * 0.06;
    const [gl, gr] = panLR(-0.6 + 1.2 * x);
    add(fx, s0 + i, v * gl, v * gr, 0.2);
  }
}

for (const s of scenes) {
  if (s.enter === "wipe") whoosh(s.start);
  if (s.kind === "problem") s.lines.forEach((_, i) => swish(s.start + i * (s.dur / s.lines.length) + 0.9));
  if (s.kind === "feature") {
    const f = FEATURES[s.id];
    if (f.toast) pop(s.start + f.toast.at, s.side === "left" ? 0.4 : -0.4);
    pop(s.start + 0.12, s.side === "left" ? -0.5 : 0.5, 0.08, 1.4); // icon tile
  }
  if (s.kind === "overview") [1.3, 1.6, 1.9].forEach((d, i) => pop(s.start + d, [0.2, 0.6, 0.2][i]));
  if (s.kind === "numbers") s.flags.forEach((_, i) => pop(s.start + 0.45 + i * 0.3, i % 2 ? 0.5 : 0.1, 0.12, 1 + i * 0.12));
  if (s.kind === "platforms") s.chips.forEach((_, i) => pop(s.start + 0.55 + i * 0.1, -0.5 + (i % 3) * 0.5, 0.09, 1.2));
  if (s.kind === "end") pop(s.start + 1.2, 0, 0.2, 0.8);
}

/* ───────── reverb (Freeverb-style) on the send bus ───────── */
function reverb(inp, out, { room = 0.82, damp = 0.35, wet = 0.32 } = {}) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
  const aps = [556, 441, 341, 225];
  [0, 1].forEach((ch) => {
    const spread = ch ? 23 : 0;
    const cb = combs.map((n) => ({ buf: new Float32Array(Math.round((n + spread) * (SR / 44100))), i: 0, f: 0 }));
    const ab = aps.map((n) => ({ buf: new Float32Array(Math.round((n + spread) * (SR / 44100))), i: 0 }));
    const x = inp[ch];
    const y = out[ch];
    for (let n = 0; n < LEN; n++) {
      const v = x[n] * 0.015;
      let acc = 0;
      for (const c of cb) {
        const o = c.buf[c.i];
        c.f = o * (1 - damp) + c.f * damp;
        c.buf[c.i] = v + c.f * room;
        c.i = (c.i + 1) % c.buf.length;
        acc += o;
      }
      for (const a of ab) {
        const o = a.buf[a.i];
        const z = -acc + o;
        a.buf[a.i] = acc + o * 0.5;
        a.i = (a.i + 1) % a.buf.length;
        acc = z;
      }
      y[n] += acc * wet;
    }
  });
}

/* ───────── mix ───────── */
const mix = bus();
reverb(verbSend, mix);
for (let i = 0; i < LEN; i++) {
  const t = i / SR;
  const duck = t >= T_DROP && t < T_OUTRO + 0.5 ? duckAt(t) : 1;
  for (let c = 0; c < 2; c++) {
    const v = mix[c][i] + pads[c][i] * duck + bass[c][i] * (0.6 + 0.4 * duck) + drums[c][i] * 0.54 + plucks[c][i] * (0.75 + 0.25 * duck) + fx[c][i];
    mix[c][i] = Math.tanh(v * 1.1) * master(t);
  }
}

/* ───────── write (float WAV) and normalise with ffmpeg ───────── */
function wav(ch) {
  const n = ch[0].length;
  const buf = Buffer.alloc(44 + n * 8);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 8, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(3, 20); // IEEE float
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 8, 28);
  buf.writeUInt16LE(8, 32);
  buf.writeUInt16LE(32, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 8, 40);
  for (let i = 0; i < n; i++) {
    buf.writeFloatLE(ch[0][i], 44 + i * 8);
    buf.writeFloatLE(ch[1][i], 48 + i * 8);
  }
  return buf;
}

await mkdir(BUILD, { recursive: true });
const raw = join(BUILD, "music-raw.wav");
await writeFile(raw, wav(mix));
const out = join(BUILD, "music-full.wav");
const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", String(SR), "-t", String(duration), out], { stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`music: ${duration.toFixed(1)} s → ${out}`);

if (process.env.LEVELS) {
  const rms = (b, a, z) => {
    let s = 0;
    for (let i = Math.floor(a * SR); i < Math.floor(z * SR); i++) s += (b[0][i] ** 2 + b[1][i] ** 2) / 2;
    return (10 * Math.log10(s / ((z - a) * SR) + 1e-12)).toFixed(1);
  };
  for (const [n, b] of Object.entries({ pads, bass, drums, plucks, fx })) console.log(n.padEnd(7), "intro", rms(b, 0, 6), " groove", rms(b, 20, 40));
}
