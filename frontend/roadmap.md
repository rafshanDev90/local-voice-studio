# Frontend ROADMAP

Each task is one opencode session and one commit. Done = npm run check +
npm run build pass AND both routes render correctly in the browser.
Do not start a task until its dependencies (backend endpoints) are DONE
in expense-tracker/roadmap.md.

---

## Stage 0 — Shared infrastructure (do first, no expense features yet)

### Task UI-0.1 — Root layout + nav + theme prelude
- Deliverable:
  - src/routes/+layout.svelte — top nav strip (48px) with two tabs:
    ভয়েস (→ /) and খরচ (→ /expense). Active tab highlighted.
  - src/app.html — inline <script> that sets document.body.dataset.theme
    from location.pathname BEFORE first paint (prevents theme flash):
    pathname starts with /expense → "student-life", else "karasuno".
  - src/lib/config.ts — exports VOICE_API_BASE and EXPENSE_API_BASE
    from env with the defaults above.
- Verify:
  - npm run check, npm run build pass.
  - `/` still renders Karasuno (dark, Hinata, roster, studio — unchanged).
  - Nav strip visible on `/`, both tabs present, খরচ tab links to /expense.
  - Clicking খরচ → 404 (route doesn't exist yet) — expected for this task.
- Depends on: nothing.
- Status: [ ] TODO

### Task UI-0.2 — Empty /expense route with theme + fonts
- Deliverable:
  - src/routes/expense/+layout.svelte — sets data-theme="student-life"
    in onMount; injects Bengali fonts via <svelte:head>.
  - src/routes/expense/+page.svelte — placeholder: Bengali heading
    "খরচের হিসাব" + a note that features are coming.
  - src/app.css — add [data-theme="student-life"] { --bg: cream;
    --fg: charcoal; --accent: marigold; ... } — Student Life palette.
  - Self-host fonts in src/static/fonts/ (Hind Siliguri, Atma) and
    declare @font-face under the student-life scope only.
- Verify:
  - npm run check, npm run build pass.
  - `/expense` renders with warm cream background, Bengali heading in
    Hind Siliguri, no Karasuno dark palette visible.
  - `/` is completely unchanged (still Karasuno, same fonts, same layout).
  - Reload `/expense` twice — no theme flash (prelude script from UI-0.1).
  - Network tab: visiting `/` does NOT download Bengali fonts;
    visiting `/expense` does NOT download Anton/Barlow Condensed.
- Depends on: UI-0.1.
- Status: [ ] TODO

---

## Stage 1 — Expense route using endpoints that exist today

Backend endpoints available: health (1.1), accounts (1.3),
POST transactions + balance (1.4).

### Task UI-1.1 — Bengali numeral helper + i18n module
- Deliverable:
  - src/lib/i18n/expense.bn.ts — months, categories, accounts, buckets,
    error-code map, relative times (Section 2.2 of the design).
  - src/lib/format.ts — toBengaliNumerals(n), formatTaka(minor) →
    "৳১,৫০০", formatBengaliDate(iso), formatRelative(iso).
  - Unit tests for the helpers (vitest or node --test — pick whichever
    the project already has; if none, add a minimal vitest config).
- Verify: npm run check, npm run build, tests pass.
  toBengaliNumerals(1500) === "১৫০০"; formatTaka(150000) === "৳১,৫০০".
- Depends on: UI-0.2.
- Status: [ ] TODO

### Task UI-1.2 — Expense shell layout
- Deliverable: src/routes/expense/+layout.svelte renders the shell —
  header with month name (Bengali), the active-screen title, and a
  slot for page content. No features yet — just chrome.
- Verify: /expense shows the Bengali header; / unaffected.
- Depends on: UI-0.2, UI-1.1.
- Status: [ ] TODO

### Task UI-1.3 — Health banner + global error handling
- Deliverable:
  - onMount fetch /api/v1/health from EXPENSE_API_BASE
  - persistent banner if status !== "ok" or db === false:
    "সার্ভার সংযুক্ত নয়" + retry button
  - toast system in src/lib/shared/Toast.svelte (theme-neutral) +
    error-code → Bengali map from UI-1.1
- Verify:
  - With backend running: no banner.
  - Stop expense backend → banner appears within 30s (or on mount).
  - Restart backend → retry clears banner.
  - / unaffected.
- Depends on: UI-1.2, backend Task 1.1 (health).
- Status: [ ] TODO

### Task UI-1.4 — Accounts panel (derived balances)
- Deliverable: /expense shows an accounts panel — two groups:
  হাতে খরচ (Cash, bKash/Nagad, Bank) and সঞ্চয়ের ঘর (Savings).
  Each account: name (Bengali), balance in Bengali numerals (৳১০,০০০).
  Data from GET /api/v1/accounts.
- Verify:
  - Backend has 4 accounts, all balance 0 → panel shows ৳০ for all four.
  - POST a 5000-poisha expense via curl to acc_cash → refresh /expense
    → Cash shows ৳-৫০ (negative, correct).
  - / unaffected.
- Depends on: UI-1.3, backend Task 1.3 (accounts).
- Status: [ ] TODO

### Task UI-1.5 — Quick-add (presets)
- Deliverable:
  - Preset chips on /expense: বাস ভাড়া (cat_transport), চা (cat_food),
    বিরিয়ানি (cat_food), দোকান (cat_food) — each chip opens an inline
    Bengali amount input.
  - Submit → POST /api/v1/transactions with a client-generated
    Idempotency-Key (crypto.randomUUID with prefix "qk-"), account =
    acc_cash, kind = expense, occurred_at = now UTC.
  - On success: toast "যোগ হয়েছে", form resets, accounts panel refetches.
  - On failure: inline Bengali error from the error-code map, retry button
    (retry uses the SAME idempotency key).
- Verify:
  - Tap চা → enter 30 → submit → toast → accounts panel Cash shows
    decreased balance.
  - Tap চা → enter 30 → submit while backend down → error shown →
    restart backend → click retry → ONE transaction created (not two).
  - Check via curl: sqlite COUNT(*) transactions increased by 1 per
    successful submit.
  - / unaffected.
- Depends on: UI-1.4, backend Task 1.4 (POST transactions).
- Status: [ ] TODO

### Task UI-1.6 — Custom add form
- Deliverable: a "কাস্টম যোগ করুন" button opens a full form — account,
  category, amount, kind (expense/income), occurred-at, note. Same
  submit/idempotency flow as UI-1.5.
- Verify: create an income transaction 10000 into acc_cash → accounts
  panel shows +৳১০০; create a negative amount → 400 → Bengali message
  "টাকার পরিমাণ ধনাত্মক হতে হবে".
- Depends on: UI-1.5.
- Status: [ ] TODO

---

## Stage 2+ — Gated on backend phases (do not start until backend DONE)

| Frontend task | Blocked by backend task |
|---|---|
| UI-2.1 Ledger list + filters | Task 1.6 (GET transactions) |
| UI-2.2 Void dialog | Task 1.5 (void endpoint) |
| UI-2.3 Categories roster (character cards) | Phase 2.1 (categories) |
| UI-2.4 Bucket health bars (70/20/10) | Phase 2.2 (allowance + budgets) |
| UI-2.5 Allowance flow + "move 20%" | Phase 2.2, 2.4 |
| UI-2.6 Recurring panel | Phase 3.1 |
| UI-2.7 Measurement period + reveal | Phase 4.1 |
| UI-2.8 Reports + charts | Phase 5.x |
| UI-2.9 Impact frames + activity feed | After at least 3 stages above |
| UI-2.10 Bengali font polish + a11y pass | Any time after Stage 1 |