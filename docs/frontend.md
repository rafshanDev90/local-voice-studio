# Frontend Design

The interface is a premium Karasuno-inspired, sports-anime synthesis console. It is adapted for Voice Forge rather than copied from a game:

- **Hero:** editorial display typography, court-line geometry, live engine pulse, and a featured player card with a large jersey number and character portrait.
- **Roster:** five selectable Karasuno players from `docs/team.md`: Asahi Azumane (#3, ace), Yu Nishinoya (#4, libero), Tobio Kageyama (#9, setter), Shoyo Hinata (#10, decoy / middle blocker), and Kei Tsukishima (#11, middle blocker). Selecting a player updates the featured hero card, the accent palette, and the active-player metadata in the console.
- **Call the play:** script, voice, mode, pace, and three quick-serve presets. The default pace is `1.3×` (normal voice speed). The voice picker loads the 28-voice Kokoro catalog from `/api/v1/voices`, groups voices by accent/gender, and shows the selected voice's native ID, gender, language, and description. Each roster player selects their own voice.
- **Match board:** live engine/request status, measured API latency, active player, and CUDA device state.
- **Playback:** browser-native WAV controls, now-playing disc, and WAV download.
- **Generated voices:** every generated clip is listed with playback, voice/player metadata, download, and delete actions. Deleting removes the clip and revokes its audio URL; async outputs are also deleted on the server.
- **Rally feed:** concise success, loading, and error feedback.
- **Loading states:** every button (roster select, quick-serve presets, and the main send button) plays a bouncing, spinning volleyball animation while its action is in flight. The main action stays in its loading state for at least 650 ms so the animation remains readable even when CUDA returns cached audio almost instantly.

The visual system uses near-black panels, Karasuno orange, character-driven accents (blue for the ace, orange for the libero, blue for the setter, yellow for the blocker), condensed display type (`Anton` / `Barlow Condensed`), and monospaced metadata (`JetBrains Mono`). Character portraits are SVG assets in `frontend/static/characters/`, so the page works without external image services.

## Components

- `frontend/src/routes/+page.svelte` — page state, roster/preset/config arrays, TTS request flow, async polling, and layout.
- `frontend/src/lib/components/Volleyball.svelte` — reusable SVG volleyball loader with spin, bounce, shadow, and motion-trail animation.
- `frontend/src/app.css` — global theme, layout, responsive rules, and reduced-motion handling.
- `frontend/static/characters/*.svg` — Karasuno player portraits.

## API behavior

- Sync requests call `/api/v1/tts` and consume the response as a WAV blob.
- Async requests call `/api/v1/tts`, then poll the returned `audio_url` until output is available.
- The UI revokes previous object URLs before creating a new one.
- `/api/v1/health` populates the engine online/offline pill and GPU permit count on mount.
- `/api/v1/voices` populates the selectable Kokoro voice catalog on mount.

## Development

```bash
cd frontend
npm run dev
```

The frontend defaults to `http://127.0.0.1:5173` and proxies `/api` to `http://127.0.0.1:8080`. For the full CUDA-backed stack, start the backend with `./scripts/run-cuda.sh` (or `./scripts/run.sh --release --features cuda`).

Validate before shipping:

```bash
cd frontend
npm run check
npm run build
```
