# Frontend Design

The interface is a Karasuno-inspired, manga-spread synthesis console. Layout, atmosphere, cards, studio, and playback follow a three-pass visual system while preserving the existing TTS API behavior.

## Visual System

- **Layout:** full-bleed sections up to `1560px` wide, with an asymmetric hero split (`1.18fr / 0.92fr`) that stacks into one column below `900px`.
- **Atmosphere:** near-black charcoal base, low-opacity halftone dots (`≤ 0.06`), giant `烏野 / KARASUNO` watermark, thin orange speed-line accents behind the hero, and textured noise.
- **Typography:** `Anton` for condensed display headings, `Barlow Condensed` for body copy, `JetBrains Mono` for metadata labels, and `Noto Sans JP` for katakana/Japanese micro-labels. Decorative Japanese labels use `lang="ja"` and `aria-hidden="true"`.
- **Dividers and ticker:** diagonal clip-path section dividers, a slanted orange marquee ticker with duplicated content for a seamless loop, and a sticky top nav strip with crest, engine status dot, and GPU permit count.
- **Color:** near-black panels, Karasuno orange, and character-driven accent palettes that update the whole page when a roster player is selected.
- **Motion and accessibility:** reduced-motion disables marquee, card stagger, selection pulse, hover transforms, speed lines, and playback bars. Focus-visible outlines use `outline-offset: 2px`; clipped hero CTA and spike button use a high-contrast inset focus ring.

## Sections

### Hero

- Bold display headline with engine stat strip: `82M`, `24 kHz`, `CUDA`, and warm RTF.
- Primary CTA **JOIN THE RALLY** and secondary **MEET THE ROSTER**.
- Featured player card with an accent aura, halftone frame, diagonal clipped nameplate, large portrait, jersey number, title/role, and quote strip.

### Roster

Five selectable Karasuno players from `docs/team.md`:

- Asahi Azumane (#3) — `am_michael`
- Yu Nishinoya (#4) — `am_puck`
- Tobio Kageyama (#9) — `am_onyx`
- Shoyo Hinata (#10) — `am_liam`
- Kei Tsukishima (#11) — `bm_george`

Each card shows:

- CSS-staggered entrance animation and a real jersey number (`#3`, `#4`, `#9`, `#10`, `#11`); `PLAYER 01–05` is used only as card order.
- Portrait spotlight, accent bars, subtle CSS halftone, role chip, and player stat bars.
- A compact Kokoro voice summary: display name, native voice ID, gender, accent, and language.
- Hover lift/tilt only under `@media (hover: hover)`, plus a one-shot selection pulse when a player becomes active.

Selecting a player still updates the active hero card, page accent palette, active studio voice, status copy, and rally log. The full 28-voice Kokoro catalog remains available in the studio picker.

### Synthesis Studio

- **Play script:** clipboard/caption-style textarea with character counter, quick-serve preset chips, voice picker, mode selector, and pace slider.
- **Voice picker:** loads `/api/v1/voices` and groups voices by **language → accent → gender** (`EN-US · US · FEMALE`), keeping the 28-voice catalog intact.
- **Mode toggle:** sync/async styled as a scoreboard toggle. Sync sends a direct request; async polls the returned output URL.
- **Pace:** `1.3×` is the normal default, with the slider spanning `0.5×–2.0×`.
- **Spike button:** comic loading state with volleyball loader, speed lines, one-shot `SPIKE!` flash, and an elapsed timer. Async loading is indeterminate; no fake chunk progress is shown.
- **Errors:** synthesis failures and validation errors show a manga speech-bubble toast that clears on the next submit or when dismissed.

### Match Board

Stadium-scoreboard styling with glowing LED-style values and rows for:

- **ENGINE** — live/ready state
- **LATENCY** — live elapsed timer while working, last completed latency otherwise
- **ACTIVE ACE** — current player and jersey number
- **GPU** — CUDA/standby state and available GPU permits
- **QUEUE** — queue capacity read directly from `/api/v1/health`

### Playback

- Empty state is a manga speech bubble: **Ready for your serve**.
- With audio, shows a replay card with the selected player, duration, and visual-only reactive bars that animate on play and pause when playback stops.
- Native audio controls and a WAV download link remain available.

### Rally Feed

- In-memory log with timestamps, monospace broadcast styling, success/error colors, and an `aria-live="polite"` list.
- Entries are not persisted to storage, so no migration is required.

### Generated Voices

`frontend/src/lib/components/GeneratedVoices.svelte` lists every generated clip in the session:

- Voice name, native ID, player, text snippet, mode, pace, latency, and timestamp.
- Native audio player, **Download**, and **Delete** controls.
- Delete uses the volleyball loading state while working:
  - Sync clips are client-only: remove from list and `URL.revokeObjectURL`.
  - Async clips also call `DELETE /api/v1/outputs/{file}` before removal.

### Loading States

`frontend/src/lib/components/Volleyball.svelte` is the shared volleyball loader used by roster selection, quick-serve presets, the main send button, generated-voice deletion, and other in-flight actions. The main synthesis button stays in its loading state for at least `650 ms` so the animation remains readable even on fast CUDA responses.

## Files

- `frontend/src/routes/+page.svelte` — page state, data fetching, TTS flows, and markup.
- `frontend/src/lib/components/GeneratedVoices.svelte` — generated-clip list with download/delete.
- `frontend/src/lib/components/Volleyball.svelte` — reusable animated volleyball loader.
- `frontend/src/lib/types.ts` — shared frontend types.
- `frontend/src/app.css` — theme, manga layout, responsive rules, and reduced-motion handling.
- `frontend/static/characters/*.svg` — Karasuno player portraits.
- `docs/frontend-design-spec.md` — original three-pass design brief.

## API Behavior

- **Health:** `GET /api/v1/health` populates online state, GPU permits, and queue capacity.
- **Voices:** `GET /api/v1/voices` populates the 28-voice Kokoro catalog.
- **Sync TTS:** `POST /api/v1/tts` returns a WAV blob consumed as an object URL.
- **Async TTS:** `POST /api/v1/tts` returns job/output URLs; the UI polls the output URL until available.
- **Delete async output:** `DELETE /api/v1/outputs/{file}` removes the server file and job row.

## Development

```bash
cd frontend
npm run dev
```

The frontend defaults to `http://127.0.0.1:5173` and proxies `/api` to `http://127.0.0.1:8080`. For the full CUDA-backed stack, start the backend with `./scripts/run-cuda.sh` or the combined `./scripts/dev.sh`.

Validate before shipping:

```bash
cd frontend
npm run check
npm run build
```
