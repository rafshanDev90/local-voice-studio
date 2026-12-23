CREATE TABLE IF NOT EXISTS voices (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    engine TEXT NOT NULL,
    language TEXT NOT NULL,
    ref_audio_path TEXT,
    ref_transcript TEXT,
    default_speed REAL NOT NULL DEFAULT 1.0,
    default_exaggeration REAL NOT NULL DEFAULT 0.5,
    default_cfg_weight REAL NOT NULL DEFAULT 0.5,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    voice_id TEXT NOT NULL REFERENCES voices(id),
    input_text TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('queued','processing','completed','failed')),
    total_chunks INTEGER NOT NULL,
    completed_chunks INTEGER NOT NULL DEFAULT 0,
    output_path TEXT,
    duration_ms INTEGER,
    error_message TEXT,
    created_at TEXT NOT NULL
);