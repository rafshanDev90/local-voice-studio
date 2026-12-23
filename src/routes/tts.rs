use axum::{extract::State, http::StatusCode, Json};
use serde_json::{json, Value};
use uuid::Uuid;
use crate::{
    error::AppError,
    models::TtsRequest,
    state::AppState,
    text::chunker::{chunk, ChunkerConfig},
};

pub async fn create_tts(
    State(state): State<AppState>,
    Json(req): Json<TtsRequest>,
) -> Result<(StatusCode, Json<Value>), AppError> {
    if req.text.trim().is_empty() {
        return Err(AppError::InvalidInput("text is empty".into()));
    }
    if !matches!(req.format.as_str(), "wav" | "mp3") {
        return Err(AppError::InvalidInput(format!(
            "unsupported format '{}' (expected wav or mp3)",
            req.format
        )));
    }
    if !matches!(req.mode.as_str(), "sync" | "async") {
        return Err(AppError::InvalidInput(format!(
            "unsupported mode '{}' (expected sync or async)",
            req.mode
        )));
    }
    // params are accepted now, honored by the consumer once engines support them.
    let _ = &req.params;

    // Validate the voice and resolve its engine.
    let voice_engine: Option<String> =
        sqlx::query_scalar("SELECT engine FROM voices WHERE id = ?")
            .bind(&req.voice_id)
            .fetch_optional(&state.db)
            .await?;
    let engine_id = voice_engine.unwrap_or_else(|| "kokoro".into());
    let _engine = state
        .engines
        .get(&engine_id)
        .ok_or_else(|| AppError::Engine(format!("engine '{engine_id}' not registered")))?;

    // Chunk now so the 202 response reports an accurate total_chunks.
    let chunks = chunk(&req.text, &ChunkerConfig::default());
    if chunks.is_empty() {
        return Err(AppError::InvalidInput("text produced no chunks".into()));
    }
    let total_chunks = chunks.len() as u32;

    let job_id = format!("job_{}", Uuid::new_v4().simple());
    let now = chrono::Utc::now().to_rfc3339();

    sqlx::query(
        "INSERT INTO jobs (id, voice_id, input_text, status, total_chunks, completed_chunks, created_at)
         VALUES (?, ?, ?, 'queued', ?, 0, ?)",
    )
    .bind(&job_id)
    .bind(&req.voice_id)
    .bind(&req.text)
    .bind(total_chunks as i64)
    .bind(&now)
    .execute(&state.db)
    .await?;

    state
        .job_tx
        .try_send(job_id.clone())
        .map_err(|_| AppError::QueueFull)?;

    Ok((
        StatusCode::ACCEPTED,
        Json(json!({
            "job_id": job_id,
            "status": "queued",
            "total_chunks": total_chunks,
            "events_url": format!("/api/v1/jobs/{job_id}/events"),
            "audio_url": format!("/api/v1/outputs/{job_id}.wav"),
        })),
    ))
}