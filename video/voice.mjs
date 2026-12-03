// Voice-over for the full tour, generated locally with Kokoro (open-source neural TTS,
// Apache-2.0 weights; the model downloads once from Hugging Face, the script never
// leaves this machine). Then mixes it over the music, ducking the music under speech.
//
// Output: build/voice-full.wav, build/voiceover.json (word timings for captions),
//         build/soundtrack-full.wav (final mix, −16 LUFS).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { KokoroTTS } from "kokoro-js";
import { BUILD } from "./lib/common.mjs";
import { CUTS, layout, voiceLines } from "./timeline.mjs";

const VOICE = process.env.VOICE || "af_heart";
const MAX_SPEED = 1.2;
const SR = 48000;

const music = join(BUILD, "music-full.wav");
if (!existsSync(music)) {
  console.error("Run `node music.mjs` first.");
  process.exit(1);
}
await mkdir(BUILD, { recursive: true });

const { duration } = layout(CUTS.full);
const lines = voiceLines(CUTS.full);
console.log(`voice ${VOICE}: loading model…`);
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });

/** Trims leading/trailing silence; returns [start, end] sample indices. */
function speechBounds(x, sr) {
  const thr = 0.012;
  let a = 0;
  let b = x.length - 1;
  while (a < x.length && Math.abs(x[a]) < thr) a++;
  while (b > a && Math.abs(x[b]) < thr) b--;
  const pad = Math.round(0.02 * sr);
  return [Math.max(0, a - pad), Math.min(x.length, b + pad)];
}

/** Silent gaps (≥ 80 ms) inside the speech, as [start, end] seconds relative to the speech start. */
function pauses(x, sr, a, b) {
  const hop = Math.round(0.01 * sr);
  const frames = [];
  for (let i = a; i < b; i += hop) {
    let s = 0;
    for (let j = i; j < Math.min(b, i + hop); j++) s += x[j] * x[j];
    frames.push(Math.sqrt(s / hop));
  }
  const out = [];
  let start = -1;
  frames.forEach((v, k) => {
    const quiet = v < 0.008;
    if (quiet && start < 0) start = k;
    if (!quiet && start >= 0) {
      if (k - start >= 8) out.push([(start * hop) / sr, (k * hop) / sr]);
      start = -1;
    }
  });
  return out;
}

/**
 * Word start times: the line is split into phrases at punctuation; detected pauses mark
 * phrase boundaries, and words within a phrase are spaced by their length.
 */
function wordTimes(words, len, gaps) {
  const clean = words.map((w) => w.replaceAll("*", ""));
  const phrases = [[]];
  clean.forEach((w, i) => {
    phrases[phrases.length - 1].push(i);
    if (/[,.?!:;—]$/.test(w) && i < clean.length - 1) phrases.push([]);
  });
  // Pick the longest gaps as phrase boundaries, in time order.
  const bounds = gaps
    .slice()
    .sort((p, q) => q[1] - q[0] - (p[1] - p[0]))
    .slice(0, phrases.length - 1)
    .sort((p, q) => p[0] - q[0]);
  const spans = [];
  if (bounds.length === phrases.length - 1) {
    let t = 0;
    for (let k = 0; k < phrases.length; k++) {
      const end = k < bounds.length ? bounds[k][0] : len;
      spans.push([t, end]);
      if (k < bounds.length) t = bounds[k][1];
    }
  } else {
    // Fallback: phrases share the time by character count.
    const total = clean.join(" ").length;
    let t = 0;
    for (const ph of phrases) {
      const n = ph.map((i) => clean[i]).join(" ").length;
      spans.push([t, t + (len * n) / total]);
      t += (len * n) / total;
    }
  }
  const times = [];
  phrases.forEach((ph, k) => {
    const [s, e] = spans[k];
    const weights = ph.map((i) => clean[i].replace(/[^\p{L}\p{N}]/gu, "").length + 2);
    const sum = weights.reduce((x, y) => x + y, 0);
    let acc = 0;
    ph.forEach((i, j) => {
      times[i] = s + ((e - s) * acc) / sum;
      acc += weights[j];
    });
  });
  return times;
}

const track = new Float32Array(Math.ceil((duration + 1) * SR));
const json = [];
for (const line of lines) {
  let speed = 1;
  let audio;
  let a;
  let b;
  for (let attempt = 0; attempt < 3; attempt++) {
    audio = await tts.generate(line.say, { voice: VOICE, speed });
    [a, b] = speechBounds(audio.audio, audio.sampling_rate);
    const len = (b - a) / audio.sampling_rate;
    if (len <= line.budget || speed >= MAX_SPEED) break;
    speed = Math.min(MAX_SPEED, speed * (len / line.budget) * 1.03);
  }
  const sr = audio.sampling_rate;
  const len = (b - a) / sr;
  const over = len > line.budget ? `  ⚠ over by ${(len - line.budget).toFixed(2)} s` : "";
  console.log(`  ${line.start.toFixed(2).padStart(6)}  ${len.toFixed(2)}/${line.budget.toFixed(2)} s  ×${speed.toFixed(2)}  ${line.say}${over}`);

  // Place in the 48 kHz track (linear resample), with 10 ms fades at the cut points.
  const ratio = sr / SR;
  const n = Math.floor((b - a) / ratio);
  const s0 = Math.round(line.start * SR);
  const fade = Math.round(0.01 * SR);
  for (let i = 0; i < n; i++) {
    const pos = a + i * ratio;
    const k = Math.floor(pos);
    const f = pos - k;
    const v = audio.audio[k] * (1 - f) + (audio.audio[k + 1] ?? 0) * f;
    const g = Math.min(1, i / fade, (n - i) / fade);
    track[s0 + i] += v * g;
  }

  const times = wordTimes(line.words, len, pauses(audio.audio, sr, a, b));
  json.push({
    scene: line.scene,
    start: line.start,
    end: +(line.start + len).toFixed(3),
    caption: line.caption,
    words: line.words.map((w, i) => ({ w: w.replaceAll("*", ""), hl: w.startsWith("*"), t: +(line.start + times[i]).toFixed(3) })),
  });
}

// Normalise the voice to −3 dBFS peak before mixing.
let peak = 0;
for (const v of track) peak = Math.max(peak, Math.abs(v));
const gain = peak ? 0.708 / peak : 1;
const buf = Buffer.alloc(44 + track.length * 4);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + track.length * 4, 4);
buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(3, 20);
buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(32, 34);
buf.write("data", 36);
buf.writeUInt32LE(track.length * 4, 40);
track.forEach((v, i) => buf.writeFloatLE(v * gain, 44 + i * 4));
const voiceWav = join(BUILD, "voice-full.wav");
await writeFile(voiceWav, buf);
await writeFile(join(BUILD, "voiceover.json"), JSON.stringify({ voice: VOICE, lines: json }, null, 2));

// Mix: gentle voice polish (high-pass, de-mud, presence, compression), music lowered
// and ducked under speech by a side-chain compressor, then loudness-normalised.
const filter = [
  "[1:a]highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=2.5,acompressor=threshold=-22dB:ratio=3:attack=4:release=90:makeup=2,aformat=channel_layouts=stereo,asplit=2[vo][key]",
  "[0:a]volume=-9dB[m]",
  "[m][key]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=400[duck]",
  "[duck][vo]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]",
].join(";");
const out = join(BUILD, "soundtrack-full.wav");
const r = spawnSync(
  "ffmpeg",
  ["-hide_banner", "-loglevel", "error", "-y", "-i", music, "-i", voiceWav, "-filter_complex", filter, "-map", "[out]", "-ar", String(SR), "-t", String(duration), out],
  { stdio: "inherit" }
);
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`soundtrack → ${out}`);
