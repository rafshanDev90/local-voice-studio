# Contributing

Thank you for considering a contribution.

## Scope

This repository contains Voice Forge, Expense Forge, the Svelte frontend,
and Visual Forge tooling. Keep pull requests scoped to one project unless
cross-project integration is explicitly required.

## Setup

- Read the component `AGENTS.md` or project instructions before editing.
- Do not add dependencies without documenting why they are needed.
- Do not commit secrets, local databases, model caches, generated media,
  CUDA runtimes, or machine-specific configuration.

## Verification

Run the relevant checks:

```bash
# Root Voice Forge
cargo build
cargo test
cargo clippy -- -D warnings
cargo fmt --check

# Frontend
cd frontend
npm run check
npm run build
npm test

# Expense Forge
cd expense-tracker/expense-forge
cargo build
cargo test
cargo clippy -- -D warnings
cargo fmt --check
```

## Pull requests

Include:

- the problem and proposed solution;
- affected project/component;
- verification commands and results;
- screenshots for UI changes;
- migration or backward-compatibility notes;
- licensing/source notes for new assets or model data.
