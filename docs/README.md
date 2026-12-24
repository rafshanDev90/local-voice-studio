# Voice Forge Documentation

## Overview

Voice Forge is a Rust/Axum text-to-speech service backed by Kokoro. The SvelteKit frontend in `frontend/` provides a court-themed synthesis console.

## Run locally

Start the Rust API:

```bash
cd /home/rafshan/curies
cargo run
```

Start the frontend:

```bash
cd /home/rafshan/curies/frontend
npm run dev
```

Open `http://127.0.0.1:5173`. Vite proxies `/api` requests to `http://127.0.0.1:8080`.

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
- Responsive Karasuno-inspired orange/black interface
- Original CSS volleyball/jersey visuals; no external character image assets required
