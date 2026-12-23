# FeatureTrack films

| Film | Length | What it is |
|---|---|---|
| [`FeatureTrack_E2E_Demo.mp4`](FeatureTrack_E2E_Demo.mp4) | 3:43 · 1080p30 · AAC | End-to-end product demo **recorded live from the running app**: the marketing homepage (photo deck, scroll zoom into the background, feature cards) → sign up → organization → project (Dev/Staging/Prod) → Production API key → demo store sends events through the SDK → live stream & event inspector → dashboard → events → funnel builder → biggest drop-off → *New Checkout* feature with exposure/adoption/conversion → 50% rollout → signed webhook delivery → team invite → audit log. Every number on screen comes from real events processed by the app. |
| [`FeatureTrack_Ad_30s.mp4`](FeatureTrack_Ad_30s.mp4) | 0:31 · 1080p30 · AAC | Promotional film: a shopper abandons checkout, the tap becomes an event that flies into FeatureTrack, the funnel reveals the drop-off, the team ships a new checkout to 50% of users, the next shopper pays, the impact chart proves it, and it closes on the homepage hero: a photo card grows into the background under the frosted headline panel. Motion-designed in HTML/SVG; figures in the ad are illustrative. |

Posters: [`demo_poster.jpg`](demo_poster.jpg), [`ad_poster.jpg`](ad_poster.jpg).

## How they were made

**Demo** (`source/demo/`)
1. `record.cjs` opens the homepage at `/`, scrolls through the hero and feature cards, clicks **Create your workspace**, then drives a fresh account through the app in headless Chromium (Playwright) and records it with the Chrome DevTools screencast (JPEG frames with timestamps). It injects a visible cursor with click ripples, types at human speed, starts the demo store (`examples/demo-store`) with the newly created key, and logs a timestamp for each story beat.
2. `assemble_demo.py` turns the frames into a constant-frame-rate timeline (each frame held for its real duration) and writes timed, styled captions (`captions.ass`) from the logged beats.
3. `cards/render_cards.cjs` renders the title and end cards; `bed.py` synthesizes the music bed (C–Am–F–G pad, arpeggio and soft pulse, −20 dBFS RMS).
4. ffmpeg composes title + recording + end card, burns in the captions and muxes the bed.

**Ad** (`source/ad/`)
- `ad.html` exposes `render(t)`, a pure function of time, so every frame is deterministic. `cues.json` is the single timeline shared by the picture and the sound.
- `render.cjs` renders 930 frames at 1920×1080; `stills.cjs t1,t2,…` renders spot checks.
- `sound.py` synthesizes the score and effects (pad progression minor → major, pulse, taps, whooshes, funnel tones, drop-off thud, payment chime, arpeggio climb, logo chord) from the same cues.

## Regenerating

Requirements: Node 20+, Python 3 with numpy, ffmpeg with libx264 and libass, Playwright Chromium, the running stack (`npm run dev:api`, the worker, built web app on :3000) and the Inter font for captions. The ad loads Poppins from Google Fonts, so rendering it needs network access to fonts.googleapis.com.

```bash
# Demo (from media/source/demo, with API + web running)
node record.cjs                  # writes raw/ frames + timeline.json
python3 assemble_demo.py         # body.txt, captions.ass, lengths.json
node cards/render_cards.cjs
python3 bed.py $(python3 -c "import json;print(json.load(open('lengths.json'))['total'])")
ffmpeg -f concat -safe 0 -i body.txt -vf "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p" -c:v libx264 -crf 18 body.mp4
ffmpeg -framerate 30 -i cards/title/%04d.png -i body.mp4 -framerate 30 -i cards/end/%04d.png -i bed.wav \
  -filter_complex "[0:v]format=yuv420p,setsar=1[a];[1:v]format=yuv420p,setsar=1[b];[2:v]format=yuv420p,setsar=1[c];[a][b][c]concat=n=3:v=1:a=0,subtitles=captions.ass[v]" \
  -map "[v]" -map 3:a -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart FeatureTrack_E2E_Demo.mp4

# Ad (from media/source/ad)
python3 sound.py && node render.cjs
ffmpeg -framerate 30 -i frames/%05d.png -i ad_sound.wav -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart FeatureTrack_Ad_30s.mp4
```

## Checks performed on the delivered files

| Check | Demo | Ad |
|---|---|---|
| Full decode without errors | ✓ | ✓ |
| Duration | 223.3 s | 31.0 s |
| Video | H.264 1920×1080, 30 fps | H.264 1920×1080, 30 fps |
| Decoded audio peak | −5.0 dBFS (RMS −20 dBFS) | −1.6 dBFS |
| Sync | captions timed from logged beats | every sound cue's onset within 10 ms of its visual cue |
| Visual review | frames at every caption beat, card joins, first/last frame | 26 frames across all scenes and transitions |
