# Project Overview

Voice Forge is a text-to-speech web app with a Rust backend and a SvelteKit frontend. It generates WAV audio locally with Kokoro and supports GPU acceleration through ONNX Runtime CUDA.

## Tech Stack

| Layer | Stack |
|---|---|
| Backend | Rust, Axum, Tokio, SQLx, SQLite |
| TTS engine | Kokoro 82M via `kokoro-micro`, ONNX Runtime |
| Frontend | Svelte 5, SvelteKit 3, Vite, TypeScript |
| Database | SQLite (`storage/voice_forge.db`) |
| Audio | WAV output, PCM chunk cache |

## Project Structure

```text
.
├── src/                      Rust backend
│   ├── main.rs               App startup, router, background jobs
│   ├── config.rs             Environment configuration
│   ├── db.rs                 SQLite pool + migrations
│   ├── state.rs              Shared application state
│   ├── models.rs             API/job request and event structs
│   ├── voices.rs             Voice catalog loader + DB upsert
│   ├── cache.rs              PCM chunk disk cache
│   ├── jobs.rs               Async job worker
│   ├── dsp/mod.rs            Normalization and WAV encoding
│   ├── text/chunker.rs       Sentence/paragraph text chunking
│   ├── engines/              TTS engine abstraction
│   └── routes/               HTTP API handlers
├── migrations/               SQLite schema and seed SQL
├── data/kokoro_voices.json   Voice catalog (28 Kokoro voices)
├── frontend/                 SvelteKit UI
│   └── src/
│       ├── routes/+page.svelte
│       ├── lib/components/Volleyball.svelte
│       ├── lib/components/GeneratedVoices.svelte
│       └── app.css
├── scripts/                  Setup, CUDA launch, dev runner
├── storage/                  SQLite DB, cache, output audio
└── docs/                     Project and frontend documentation
```

## Backend

The backend starts in `src/main.rs`:

1. Reads `.env` and configuration.
2. Opens SQLite and runs migrations.
3. Loads `data/kokoro_voices.json` and upserts voices into the database.
4. Initializes the TTS engine registry (Kokoro + stub).
5. Starts the background job consumer.
6. Serves the API and built frontend on `http://127.0.0.1:8080`.

### Main API

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/health` | DB status, GPU permits, queue capacity |
| `GET /api/v1/voices` | Voice catalog with metadata |
| `POST /api/v1/tts` | Create speech in sync or async mode |
| `GET /api/v1/jobs/{id}/events` | Server-sent job progress events |
| `GET /api/v1/outputs/{file}` | Serve generated WAV/MP3 output |
| `DELETE /api/v1/outputs/{file}` | Delete an async output file and its job row |

### Synthesis Flow

- **Sync mode:** validates input, splits text into chunks, uses cached PCM when available, otherwise synthesizes on GPU/CPU, normalizes audio, and returns WAV directly. Maximum 800 characters.
- **Async mode:** inserts a queued job, returns job/event/output URLs, and a background worker synthesizes chunks and writes the final WAV to `storage/outputs/`.
- **Caching:** chunk audio is stored in `storage/cache/` keyed by voice, text, and speed.
- **Concurrency:** a semaphore limits concurrent GPU synthesis work.

### Engines and Voices

- `engines/traits.rs` defines the common TTS engine interface.
- `engines/kokoro.rs` wraps Kokoro and selects CPU/GPU using `KOKORO_DEVICE`.
- `engines/stub.rs` returns silence for cheap tests.
- Voices are seeded from `data/kokoro_voices.json` on every startup. IDs are native Kokoro names such as `af_heart`, `am_michael`, and `bm_george`.

## Frontend

The UI is a single-page Karasuno-inspired synthesis console in `frontend/src/routes/+page.svelte`.

Main parts:

- **Hero:** manga-spread headline, engine stat strip, active player card with accent aura and diagonal nameplate, jersey number, and quote.
- **Roster:** five Karasuno player trading cards with real jersey numbers, CSS stagger/hover/selection motion, stat bars, and a compact Kokoro voice summary. Selecting a player changes the theme, metadata, and assigned voice.
- **Synthesis studio:** clipboard-style script input, presets, voice picker, sync/async mode, pace, and comic **SEND THE SPIKE** button with speed lines, `SPIKE!` flash, volleyball loader, and elapsed timer.
- **Match board:** scoreboard rows for engine state, latency, active player, GPU, and queue capacity.
- **Playback:** speech-bubble empty state, replay card with visual-only reactive bars, audio controls, and WAV download.
- **Rally feed:** timestamped in-memory activity with broadcast styling and success/error colors.
- **Generated voices:** session clip cards with playback, download, and delete controls (async clips call the backend delete endpoint).
- **Error toast:** manga speech-bubble alert for synthesis/validation failures, cleared on next submit or dismiss.
- **Loader:** `Volleyball.svelte` animates every action button while work is running.

The voice picker loads `/api/v1/voices` and groups voices by language → accent → gender. Character portraits are SVGs in `frontend/static/characters/`. The visual system respects `prefers-reduced-motion` for marquee, tilt, pulse, speed-line, and bar animations.

### Frontend Data Flow

- On load: fetch `/api/v1/health` (online state, GPU permits, queue capacity) and `/api/v1/voices`.
- Sync TTS: `POST /api/v1/tts` → receive WAV blob → object URL → audio player and generated-voices list.
- Async TTS: `POST /api/v1/tts` → poll `audio_url` until available → object URL → generated-voices list.
- Delete async clip: `DELETE /api/v1/outputs/{file}` → remove row from generated-voices list.

## Configuration

Environment variables are documented in `.env.example`:

| Variable | Default | Purpose |
|---|---|---|
| `BIND_ADDR` | `127.0.0.1:8080` | Backend listen address |
| `DATABASE_URL` | `sqlite://storage/voice_forge.db` | SQLite database |
| `STORAGE_DIR` | `storage` | Cache and output directory |
| `QUEUE_CAPACITY` | `50` | Async job queue size |
| `RUST_LOG` | `voice_forge=debug,tower_http=info` | Logging filter |
| `KOKORO_DEFAULT_VOICE` | `af_heart` | Fallback voice |
| Default pace | `1.3×` | Normal Kokoro voice speed |
| `KOKORO_DEVICE` | `gpu` with CUDA, else `cpu` | Inference device |

## Running

Full stack in one terminal:

```bash
./scripts/dev.sh
```

Open `http://127.0.0.1:5173`.

Production-style build and serve on port 8080:

```bash
./scripts/run.sh --release --features cuda
```

CUDA setup and launchers:

- `scripts/setup-cuda.sh` — install private CUDA 12/cuDNN libraries
- `scripts/run-cuda.sh` — launch backend with CUDA library path
- `scripts/dev.sh` — backend + Vite together

## Checks

```bash
# Backend
cargo check --features cuda

# Frontend
cd frontend
npm run check
npm run build
```
