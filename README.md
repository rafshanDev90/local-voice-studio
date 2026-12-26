# Local Voice Studio

Local Voice Studio is a Rust and Svelte workspace for neural text-to-speech,
expense tracking, and Remotion-based visual production.

![Karasuno Voice Studio](docs/assets/voice-forge-ui.png)

## Projects

| Project | Stack | Purpose |
|---|---|---|
| Voice Forge | Rust, Axum, SQLx, Kokoro, ONNX Runtime/CUDA | Local neural TTS API and web console |
| Expense Forge | Rust, Axum, SQLx, SQLite, SvelteKit | Local personal expense tracking |
| Visual Forge | React, TypeScript, Remotion | Audio-synchronized animated video projects |

## Highlights

- Local TTS synthesis with Kokoro and optional CUDA acceleration
- Synchronous WAV responses and queued asynchronous jobs
- Voice and PCM chunk caching
- Karasuno-inspired Voice Studio interface
- Bengali Student Life expense-tracking interface
- Remotion project manifests and programmatic rendering
- SQLite persistence and migrations

## Quick start

### Voice Forge

```bash
cd /home/rafshan/curies
cp .env.example .env
cargo run
```

Open `http://127.0.0.1:8080`.

For CUDA builds:

```bash
cargo build --release --features cuda
./scripts/run-cuda.sh
```

CUDA setup and runtime requirements are documented in `scripts/setup-cuda.sh`
and `docs/RULES.md`.

### Frontend

From the repository root:

```bash
cd frontend
npm install
npm run dev
```

The normal unified run path is Axum; see `scripts/run.sh`.

### Expense Forge

```bash
cd expense-tracker/expense-forge
cargo run
```

The API binds to `127.0.0.1:8082` by default.

## Verification

### Root Rust project

```bash
cargo build
cargo test
cargo clippy -- -D warnings
cargo fmt --check
```

### Frontend

```bash
cd frontend
npm run check
npm run build
npm test
```

### Expense Forge

```bash
cd expense-tracker/expense-forge
cargo build
cargo test
cargo clippy -- -D warnings
cargo fmt --check
```

## Repository layout

```text
src/                   Voice Forge Rust API
frontend/              SvelteKit frontend
expense-tracker/       Expense Forge API and documentation
visuals/               Remotion Visual Forge workspace
docs/                  Architecture, design, and operations documents
scripts/               Development and CUDA helpers
migrations/            Voice Forge migrations
```

## Configuration

Copy `.env.example` files where provided. Do not commit `.env`, database
files, model caches, CUDA runtime files, or generated outputs.

## Development status

This repository contains several independently evolving tools in one
workspace. Review the roadmap and component-specific documentation before
contributing or treating every project as a stable public release.

## License

No repository-wide license is currently declared. A license must be selected
before redistribution or public use. Third-party dependencies, Kokoro
models/artifacts, fonts, character assets, and media may have separate
licenses.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Keep changes scoped, do not commit
runtime data/secrets, and run the relevant verification commands.

## Security

See [SECURITY.md](SECURITY.md) and [docs/RULES.md](docs/RULES.md).
