# Product videos

Renders the two videos used on the landing page from **real app screens**:

| File | What | Where it's used |
|---|---|---|
| `public/video/kidid-hero.{mp4,webm}` + `-poster.jpg` | 24 s silent loop, 6 features | Hero, autoplays muted |
| `public/video/kidid-tour.mp4` + `-poster.jpg` | 78 s tour with original music | "Watch the tour" dialog |

## Rebuild

```bash
npm run build            # in the project root: the static export the screens come from
cd video
npm install              # once (playwright-core only; uses the cached Chromium)
node capture.mjs         # screenshots of the demo app → assets/screens/
node music.mjs           # synthesised soundtrack → build/music-full.wav
node render.mjs          # both videos → public/video/   (~4 min hero, ~12 min tour)
```

Re-run all three after UI changes so the videos match the app.

Handy while editing:

```bash
node render.mjs --cut full --still 21.5,33,63    # preview frames → build/stills/
node render.mjs --cut hero                        # one cut only
```

## How it works

- `timeline.mjs` — scene order, timing and copy for both cuts. Everything sits on a
  120 BPM grid (1 bar = 2 s) so cuts land on the beat. Edit copy here.
- `scenes.html` / `scenes.js` — the motion design. Every property is a pure function of
  time, so any frame can be rendered exactly. Brand fonts and Lucide icons are taken
  from the app's own build.
- `capture.mjs` — opens `/app?demo=en` with Playwright at iPhone size (3×) and saves
  screens, scroll-length captures and element positions. It sets the demo child's
  allergy to "Penicillin" for the video only (the demo data in the app is unchanged).
- `music.mjs` — original music and sound effects synthesised in code (no samples, no
  licensed audio): Am–F–C–G pads, pluck arpeggio, light drums, a drop on the logo,
  whooshes on each wipe and pops on each card. Normalised to −16 LUFS.
- `render.mjs` — seeks each frame, screenshots it and pipes the frames to ffmpeg. The hero loop
  ends exactly where it starts, so it loops seamlessly.

The videos are not precached by the service worker (`scripts/generate-sw.mjs`).
