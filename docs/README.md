# Voice Forge Documentation

## Overview

Voice Forge is a Rust/Axum text-to-speech service backed by Kokoro. The SvelteKit frontend in `frontend/` provides a court-themed synthesis console.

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

## API

### Health

```bash
curl http://127.0.0.1:8080/api/v1/health
```

### Synchronous synthesis

Synchronous mode returns `audio/wav` directly and is limited to 800 characters.

```bash
curl -X POST http://127.0.0.1:8080/api/v1/tts \
  -H 'content-type: application/json' \
  -d '{"voice_id":"demo","text":"Hello from Voice Forge.","format":"wav","mode":"sync","params":{"speed":1.0}}' \
  --output voice.wav
```

### Asynchronous synthesis

```bash
curl -X POST http://127.0.0.1:8080/api/v1/tts \
  -H 'content-type: application/json' \
  -d '{"voice_id":"demo","text":"Hello from Voice Forge.","format":"wav","mode":"async"}'
```

The response contains `job_id`, `events_url`, and `audio_url`. Async audio is available from `audio_url` after the job completes.

## Frontend architecture

- Svelte 5 runes mode
- SvelteKit 3
- Vite development proxy
- Responsive Karasuno-inspired orange/black interface with five selectable players from `docs/team.md`
- Karasuno character SVG portraits in `frontend/static/characters/`
- Volleyball loading animation on every action button (`frontend/src/lib/components/Volleyball.svelte`)
