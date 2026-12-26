# AGENTS.md — voice-forge frontend

## What this is
SvelteKit 5 frontend for voice-forge (voice synthesis) + expense-forge
(expense tracker). Two routes, two themes, one build.

## Source of truth
- /expense design: ../docs/expense-ui-design.md (Sections 1–8)
- Frontend roadmap: ROADMAP.md
Read the relevant section before implementing. If the task is not in
ROADMAP.md, stop and ask.

## Routes
- `/`        — voice studio (Karasuno / Haikyuu theme, dark chrome)
- `/expense` — expense tracker (Student Life theme, warm cream/marigold)

## Architecture rules (do not violate)
- Theme is per-route, set on <body> via data-theme:
  "karasuno" for `/`, "student-life" for `/expense`.
- Theme colors live under `[data-theme="..."]` CSS variable scopes,
  never inline in components.
- Fonts are loaded per-route via <svelte:head> — never globally.
  Karasuno: Anton + Barlow Condensed. Student Life: Hind Siliguri + Atma.
- Backend base URLs live in src/lib/config.ts:
  voice → http://127.0.0.1:8080/api/v1
  expense → http://127.0.0.1:8082/api/v1
  Never hardcode a URL in a component.
- Shared primitives (buttons, toasts, icons) live in src/lib/shared/ and
  are theme-neutral. Do NOT import a theme-specific component from
  src/lib/components/ (Karasuno) into any /expense file, or vice versa.
- All expense UI amounts use Bengali numerals (৳১,৫০০). Never ৳1,500.
- All expense UI copy is Bengali. English only for proper nouns (bKash,
  Nagad, CSV) and technical labels.

## Commands
- Type check: cd frontend && npm run check
- Build:      cd frontend && npm run build
- Dev:        cd frontend && npm run dev          (Vite at 127.0.0.1:5173)
- Dev + backend (from repo root): ./scripts/dev.sh
A task is DONE only when npm run check and npm run build both pass.

## Regression rule (apply to EVERY frontend task)
Before finishing, manually confirm BOTH routes still work:
- `/`        loads, theme is Karasuno, voice studio controls render
- `/expense` loads, theme is Student Life (once UI-0.2 is done)
If a task touches shared files (layout, config, shared primitives),
test BOTH routes. If a task is expense-only, still glance at `/` for
theme flash or console errors.

## Workflow
1. Read the task in ROADMAP.md and the design section it references.
2. If ambiguous, ask — do not guess.
3. Implement the smallest change that satisfies the task.
4. Run npm run check and npm run build. Report output.
5. Also open the browser and confirm the routes render (report what you saw).
6. Do NOT commit. I will review, then commit.
7. Do NOT touch files outside the task's scope.

## Do NOT
- Do not modify the Karasuno voice studio behavior (its functionality is done).
- Do not add dependencies without asking.
- Do not add a chart library — reports use tiny inline SVG.
- Do not hardcode Bengali strings in components — use src/lib/i18n/expense.bn.ts.
- Do not add auth, analytics, or outbound network calls.
- Do not refactor unrelated code in the same task.
- Do not skip the verification commands.