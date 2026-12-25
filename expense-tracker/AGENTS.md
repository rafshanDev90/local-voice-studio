# AGENTS.md — expense-forge

## What this is
Personal expense tracker API for a student in Bangladesh.
Single user, local only, no auth. Rust + Axum + SQLx + SQLite. Port 8082.

## Source of truth
- Requirements: docs/requirements.md
- Design: docs/design.md
- Phases: docs/roadmap.md
Read the relevant doc BEFORE implementing a task. If the task isn't in the
docs, stop and ask — do not invent scope.

## Architecture rules (do not violate)
- Money is stored as INTEGER minor units (poisha). Never use f32/f64 for money.
- Balance is DERIVED (sum of transactions). Never store a balance column.
- Transactions are immutable facts. Corrections are void-and-replace, never UPDATE.
- All write endpoints accept an idempotency key. Repeated calls create nothing new.
- Account balance and reports are computed on demand, never cached as truth.
- Bound to 127.0.0.1. No outbound network calls. No auth.
- Only kill processes you started yourself (cargo run, node, dev servers).
  If port is held by something else, ask me before killing it.

## Commands
- Build: cargo build
- Test: cargo test
- Check: cargo clippy -- -D warnings && cargo fmt --check
- Run: cargo run
A task is DONE only when build + test + check all pass.

## Conventions
- Error type: thiserror enum mapped to HTTP status in one place.
- Each route handler lives in src/routes/<domain>.rs.
- DB access via sqlx query macros; migrations in migrations/, numbered.
- Timestamps stored in UTC (RFC3339 text). Local date kept for reporting.
- No new dependency without a note in the PR explaining why.

## Workflow (how to work with me)
1. Read the task + relevant doc section.
2. If anything is ambiguous, ask — do not guess.
3. Implement the smallest change that satisfies the task.
4. Run build + test + check. Report results.
5. Do not commit unless I say so.
6. Do not touch files outside the task's scope.

## Do NOT
- Do not add ML, auth, multi-user, or sync features (explicitly out of scope).
- Do not refactor unrelated code in the same task.
- Do not add dependencies without asking.
- Do not skip the verification commands.