use anyhow::Context;
use serde::{Deserialize, Serialize};
use sqlx::SqlitePool;

const CATALOG_JSON: &str = include_str!("../data/kokoro_voices.json");

#[derive(Debug, Deserialize)]
struct CatalogVoice {
    kokoro_name: String,
    display_name: String,
    gender: String,
    language: String,
    accent: String,
    description: String,
    featured: bool,
    sort_order: i64,
}

#[derive(Debug, Clone, Serialize, sqlx::FromRow)]
pub struct VoiceCatalogItem {
    pub id: String,
    pub kokoro_name: String,
    pub display_name: String,
    pub gender: String,
    pub language: String,
    pub accent: String,
    pub description: String,
    pub featured: bool,
    pub engine: String,
    pub sort_order: i64,
}

/// Loads `data/kokoro_voices.json` and upserts every voice into the `voices`
/// table. Running it on every startup keeps the database in sync with the
/// checked-in catalog without inserting duplicate rows.
pub async fn seed_catalog(pool: &SqlitePool) -> anyhow::Result<()> {
    let catalog: Vec<CatalogVoice> =
        serde_json::from_str(CATALOG_JSON).context("parse data/kokoro_voices.json")?;

    for voice in &catalog {
        sqlx::query(
            "INSERT INTO voices (
                id, name, engine, language, default_speed,
                display_name, gender, accent, description, featured, sort_order, created_at
             ) VALUES (?, ?, 'kokoro', ?, 1.3, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
                name = excluded.name,
                engine = excluded.engine,
                language = excluded.language,
                default_speed = excluded.default_speed,
                display_name = excluded.display_name,
                gender = excluded.gender,
                accent = excluded.accent,
                description = excluded.description,
                featured = excluded.featured,
                sort_order = excluded.sort_order",
        )
        .bind(&voice.kokoro_name)
        .bind(&voice.kokoro_name)
        .bind(&voice.language)
        .bind(&voice.display_name)
        .bind(&voice.gender)
        .bind(&voice.accent)
        .bind(&voice.description)
        .bind(i64::from(voice.featured))
        .bind(voice.sort_order)
        .bind(chrono::Utc::now().to_rfc3339())
        .execute(pool)
        .await
        .with_context(|| format!("upsert voice {}", voice.kokoro_name))?;
    }

    tracing::info!(count = catalog.len(), "kokoro voice catalog seeded");
    Ok(())
}

pub async fn list_catalog(pool: &SqlitePool) -> Result<Vec<VoiceCatalogItem>, sqlx::Error> {
    sqlx::query_as(
        "SELECT
            id,
            name AS kokoro_name,
            COALESCE(display_name, name) AS display_name,
            COALESCE(gender, '') AS gender,
            language,
            COALESCE(accent, '') AS accent,
            COALESCE(description, '') AS description,
            COALESCE(featured, 0) AS featured,
            engine,
            COALESCE(sort_order, 1000) AS sort_order
         FROM voices
         WHERE id != 'demo'
         ORDER BY sort_order ASC, display_name ASC",
    )
    .fetch_all(pool)
    .await
}
