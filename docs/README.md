# Voice Forge Documentation

## Overview

Voice Forge is a Rust/Axum text-to-speech service backed by Kokoro. The SvelteKit frontend in `frontend/` provides a court-themed synthesis console.

## Production standards

For network-facing deployments, follow [Production Application Rules](RULES.md). This repository's local loopback setup is not a production security model.

## Run locally

Start the Rust API:

```bash
cd /home/rafshan/curies
./scripts/run.sh
```

This builds the static frontend and starts Axum. The frontend and API are served from `http://127.0.0.1:8080`.

For the CUDA-enabled backend:

```bash
./scripts/run.sh --release --features cuda
```

The unified script supplies the configured CUDA runtime `LD_LIBRARY_PATH`. `scripts/run-cuda.sh` is also available for running an already-built release binary.

### One-terminal development (Vite + backend)

```bash
./scripts/dev.sh
```

This starts the API on `http://127.0.0.1:8080` (or reuses an already healthy instance) and the Vite dev server on `http://127.0.0.1:5173`. Open `http://127.0.0.1:5173`; Vite proxies `/api` requests to the backend. If the browser reports `ERR_CONNECTION_REFUSED` on `/api/v1/tts`, the backend on port 8080 is not running yet—use this script so both processes start together.

## API

### Health

```bash
curl http://127.0.0.1:8080/api/v1/health
```

### Voices

```bash
curl http://127.0.0.1:8080/api/v1/voices
```

The catalog lives in `data/kokoro_voices.json`. On startup the backend upserts every entry into the `voices` table (the JSON file is the source of truth; no manual SQL is required) and exposes the list through the API.

### Synchronous synthesis

Synchronous mode returns `audio/wav` directly and is limited to 800 characters.

```bash
curl -X POST http://127.0.0.1:8080/api/v1/tts \
  -H 'content-type: application/json' \
  -d '{"voice_id":"af_heart","text":"Hello from Voice Forge.","format":"wav","mode":"sync","params":{"speed":1.3}}' \
  --output voice.wav
```

### Asynchronous synthesis

```bash
curl -X POST http://127.0.0.1:8080/api/v1/tts \
  -H 'content-type: application/json' \
  -d '{"voice_id":"af_heart","text":"Hello from Voice Forge.","format":"wav","mode":"async"}'
```

The response contains `job_id`, `events_url`, and `audio_url`. Async audio is available from `audio_url` after the job completes.

## Frontend architecture

- Svelte 5 runes mode
- SvelteKit 3
- Vite development proxy
- Responsive Karasuno-inspired orange/black interface with five selectable players from `docs/team.md`
- Karasuno character SVG portraits in `frontend/static/characters/`
- Kokoro voice catalog loaded from `data/kokoro_voices.json` (28 US/UK voices with featured, gender, accent, and description metadata); studio picker groups by language → accent → gender
- Volleyball loading animation on every action button (`frontend/src/lib/components/Volleyball.svelte`)
- Generated voices panel with playback, download, delete, and server cleanup for async outputs (`frontend/src/lib/components/GeneratedVoices.svelte`)
- Normal pace defaults to `1.3×`; match board reads `queue_capacity` from `/api/v1/health`
