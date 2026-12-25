CREATE TABLE accounts (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL CHECK (type IN ('cash', 'mobile_wallet', 'bank', 'savings')),
    is_savings INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE TABLE categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    bucket TEXT NOT NULL CHECK (bucket IN ('needs', 'savings', 'wants')),
    is_builtin INTEGER NOT NULL DEFAULT 0,
    archived_at TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE transactions (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL REFERENCES accounts(id),
    category_id TEXT REFERENCES categories(id),
    amount_minor INTEGER NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('expense', 'income', 'transfer')),
    occurred_at TEXT NOT NULL,
    note TEXT,
    idempotency_key TEXT NOT NULL UNIQUE,
    transfer_group_id TEXT,
    voided_at TEXT,
    voided_reason TEXT,
    created_at TEXT NOT NULL
);

CREATE INDEX idx_transactions_occurred ON transactions(occurred_at);
CREATE INDEX idx_transactions_account ON transactions(account_id);
CREATE INDEX idx_transactions_category ON transactions(category_id);

INSERT INTO accounts (id, name, type, is_savings, created_at) VALUES
    ('acc_cash', 'Cash', 'cash', 0, datetime('now')),
    ('acc_bkash', 'bKash/Nagad', 'mobile_wallet', 0, datetime('now')),
    ('acc_bank', 'Bank', 'bank', 0, datetime('now')),
    ('acc_savings', 'Savings', 'savings', 1, datetime('now'))
ON CONFLICT DO NOTHING;

INSERT INTO categories (id, name, bucket, is_builtin, created_at) VALUES
    ('cat_rent', 'Rent', 'needs', 1, datetime('now')),
    ('cat_electricity', 'Electricity', 'needs', 1, datetime('now')),
    ('cat_wifi', 'Wifi', 'needs', 1, datetime('now')),
    ('cat_mobile_data', 'Mobile data', 'needs', 1, datetime('now')),
    ('cat_transport', 'Transport', 'needs', 1, datetime('now')),
    ('cat_food', 'Food', 'needs', 1, datetime('now')),
    ('cat_study', 'Study materials', 'needs', 1, datetime('now')),
    ('cat_wants', 'Wants', 'wants', 1, datetime('now'))
ON CONFLICT DO NOTHING;
