# expense-forge — Roadmap

Single-user personal expense tracker. Rust + Axum + SQLx + SQLite. Port 8082.

## How this file is used
Each task is one opencode session and one commit. A task is DONE only when
its verify command passes AND `cargo build`, `cargo test`, `cargo clippy -- -D warnings`
are clean. Do not start the next task until the current one is verified.

---

## Phase 1 — Foundation (server + ledger)

Minimum working system: a server that accepts a transaction and reports balances.

### Task 1.1 — Bootstrap + health endpoint
- Deliverable: Axum server binds to BIND_ADDR; `GET /api/v1/health` returns
  `{"status":"ok"|"degraded","db":bool,"transaction_count":number}`.
  If the `transactions` table does not exist yet, return `db:false` and
  `transaction_count:0` — do not 500.
- Verify: `curl -s localhost:8082/api/v1/health | jq`
- Depends on: nothing
- Status: [x] DONE

### Task 1.2 — Migration 001: accounts, categories, transactions
- Deliverable: sqlx migration creating the three tables; seed default accounts
  (Cash, bKash/Nagad, Bank, Savings) and default categories with bucket
  assignments (needs / savings / wants).
- Verify: `sqlite3 storage/expense_forge.db ".schema"` shows all three tables;
  `SELECT COUNT(*) FROM accounts` >= 4; `SELECT COUNT(*) FROM categories` >= 8.
- Depends on: 1.1
- Status: [x] DONE

### Task 1.3 — Accounts list with derived balance
- Deliverable: `GET /api/v1/accounts` returns accounts; each has a derived
  `balance_minor` (sum of non-voided transactions affecting it — no stored
  balance column).
- Verify: `curl -s localhost:8082/api/v1/accounts | jq` — every account has
  `balance_minor: 0` initially.
- Depends on: 1.2
- Status: [x] DONE

### Task 1.4 — POST transaction + balance endpoint
- Deliverable:
  - `POST /api/v1/transactions` — amount_minor (integer), account_id,
    category_id, kind (`expense`|`income`|`transfer`), occurred_at (UTC RFC3339),
    optional note, required `Idempotency-Key` header. Duplicate key returns the
    original result, creates nothing.
  - `GET /api/v1/balance/:account_id` — derived balance.
- Verify: create one 5000-poisha expense → `GET /balance` reflects -5000;
  re-POST with same key → no second row; `SELECT COUNT(*) FROM transactions` = 1.
- Depends on: 1.2, 1.3
- Status: [x] DONE

### Task 1.5 — Void-and-replace
- Deliverable: `POST /api/v1/transactions/:id/void` — marks the row voided with
  a reason; excluded from all derived sums. Original row stays in the ledger.
  No UPDATE on amount/category/date — corrections are void + new transaction.
- Verify: create → void → balance reverts; `SELECT voided_at FROM transactions`
  is non-null; `SELECT COUNT(*) FROM transactions` unchanged.
- Depends on: 1.4
- Status: [ ] TODO

### Task 1.6 — List transactions with date filter
- Deliverable: `GET /api/v1/transactions?from=&to=&category_id=&account_id=`
  — reverse-chronological list, voided excluded by default.
- Verify: create three transactions on different days → filter by date range
  returns exactly the ones in range.
- Depends on: 1.5
- Status: [ ] TODO

---

## Phase 2 — Categories & 70/20/10 budgets

### Task 2.1 — Categories CRUD
- Deliverable: `GET /api/v1/categories`, `POST /api/v1/categories` (with bucket),
  `PATCH /api/v1/categories/:id` (archive — not delete). Reject delete of a
  category referenced by transactions.
- Verify: list includes seeded categories with buckets; archive hides from
  default list; deleting referenced category returns 409.
- Depends on: 1.2
- Status: [ ] TODO

### Task 2.2 — Monthly allowance + 70/20/10 plan
- Deliverable: `POST /api/v1/allowance` records an income transaction and
  computes the month plan (70/20/10 of that amount by default, overridable
  per month with a split that sums to 100). `GET /api/v1/budgets/:month`
  returns per bucket: planned, spent, remaining.
- Verify: POST allowance 5000 → GET budgets → needs planned 3500, savings 1000,
  wants 500.
- Depends on: 1.4, 2.1
- Status: [ ] TODO

### Task 2.3 — Soft warnings
- Deliverable: transaction response includes a `warnings` array when any bucket
  crosses 80% or 100% of its plan for that month. Warnings never block writes.
- Verify: spend past 80% in a bucket → response `warnings` non-empty.
- Depends on: 2.2
- Status: [ ] TODO

### Task 2.4 — Transfers + savings split
- Deliverable: `POST /api/v1/transfers` (money from account A to account B,
  single row affecting both); one-tap operation moving the 20% savings share
  from the allowance account to the Savings account.
- Verify: transfer 1000 from Cash to Savings → both balances correct;
  idempotency key respected.
- Depends on: 1.4, 2.2
- Status: [ ] TODO

---

## Phase 3 — Recurring bills (rent, wifi, current, mass monthly)

### Task 3.1 — Recurring rule CRUD
- Deliverable: `POST/GET/PATCH /api/v1/recurring` — rule has name, amount_minor,
  category_id, account_id, day_of_month, active flag, last_generated_period.
- Verify: create a rule, list it.
- Depends on: 1.2
- Status: [ ] TODO

### Task 3.2 — Bill generation
- Deliverable: on startup and hourly, generate a transaction for each active
  rule whose due date has passed in the current month, guarded by
  `last_generated_period` so a rule never fires twice per month.
- Verify: insert a rule with day_of_month = today, restart, confirm one
  transaction created; restart again, confirm still one.
- Depends on: 3.1, 1.4
- Status: [ ] TODO

---

## Phase 4 — Measurement period (14-day baseline)

### Task 4.1 — Start/end period
- Deliverable: `POST /api/v1/periods` (name, start_date, default 14 days),
  `POST /api/v1/periods/:id/end` returns baseline report (avg daily spend per
  category and per bucket). Non-overlapping enforced.
- Verify: start, add transactions, end → report numbers match a hand
  calculation on the same data.
- Depends on: 1.4
- Status: [ ] TODO

### Task 4.2 — Auto-tag transactions with active period
- Deliverable: transaction insert auto-sets `period_id` from the active period,
  if any.
- Verify: start a period, create a transaction, `SELECT period_id` is non-null.
- Depends on: 4.1
- Status: [ ] TODO

---

## Phase 5 — Reports

### Task 5.1 — Spend by category
- Deliverable: `GET /api/v1/reports/by-category?from=&to=`
- Verify: two categories with transactions → report shows both with correct sums.
- Depends on: 1.6
- Status: [ ] TODO

### Task 5.2 — Spend by bucket
- Deliverable: `GET /api/v1/reports/by-bucket?from=&to=`
- Verify: groups correctly per bucket.
- Depends on: 5.1
- Status: [ ] TODO

### Task 5.3 — Daily burn rate
- Deliverable: `GET /api/v1/reports/burn-rate?from=&to=` — total / days,
  plus running average.
- Verify: 7 days, 7000 spent → 1000/day.
- Depends on: 5.1
- Status: [ ] TODO

### Task 5.4 — Month-to-date vs plan
- Deliverable: `GET /api/v1/reports/mtd` — current month, per bucket: planned,
  spent, remaining, percent.
- Verify: matches `GET /api/v1/budgets/:month` for the current month.
- Depends on: 2.2, 5.1
- Status: [ ] TODO

### Task 5.5 — CSV export
- Deliverable: `GET /api/v1/transactions/export.csv?from=&to=` — valid CSV,
  header row, voided excluded.
- Verify: header + N rows; opens cleanly in a spreadsheet.
- Depends on: 1.6
- Status: [ ] TODO

---

## Phase 6 — Polish & operations

### Task 6.1 — Backup endpoint
- Deliverable: `POST /api/v1/backup` — copies the SQLite file to a timestamped
  path under `storage/backups/`; returns the path.
- Verify: file exists, size > 0, restore-to-fresh-DB works.
- Depends on: 1.1
- Status: [ ] TODO

### Task 6.2 — Quick-add endpoint
- Deliverable: `POST /api/v1/transactions/quick` with minimal body
  `{amount_minor, category_id}` — fills account=default, occurred_at=now.
- Verify: minimal body → one transaction created with sensible defaults.
- Depends on: 1.4
- Status: [ ] TODO