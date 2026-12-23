use axum::{extract::State, http::StatusCode, Json};
use serde_json::{json, Value};
use uuid::Uuid;
use crate::{error::AppError, models::TtsRequest, state::AppState};

pub async fn create_tts(
    State(state): State<AppState>,
    Json(req): Json<TtsRequest>,
) -> Result<(StatusCode, Json<Value>), AppError> {
    if req.text.trim().is_empty() {
        return Err(AppError::InvalidInput("text is empty".into()));
    }

    // 1) verify voice exists
    let voice_engine: Option<String> =
        sqlx::query_scalar("SELECT engine FROM voices WHERE id = ?")
            .bind(&req.voice_id)
            .fetch_optional(&state.db)
            .await?;

    let engine_id = voice_engine.unwrap_or_else(|| "kokoro".into());
    let engine = state.engines.get(&engine_id)
        .ok_or_else(|| AppError::Engine(format!("engine '{engine_id}' not registered")))?;
    let _caps = engine.capabilities();

    // 2) chunk (placeholder: 1 chunk for now)
    let total_chunks: u32 = 1;

    // 3) insert job row
    let job_id = format!("job_{}", Uuid::new_v4().simple());
    let now = chrono::Utc::now().to_rfc3339();

    sqlx::query(
        "INSERT INTO jobs (id, voice_id, input_text, status, total_chunks, completed_chunks, created_at)
         VALUES (?, ?, ?, 'queued', ?, 0, ?)"
    )
    .bind(&job_id)
    .bind(&req.voice_id)
    .bind(&req.text)
    .bind(total_chunks as i64)
    .bind(&now)
    .execute(&state.db)
    .await?;

    // 4) enqueue
    state.job_tx
        .try_send(job_id.clone())
        .map_err(|_| AppError::QueueFull)?;

    Ok((StatusCode::ACCEPTED, Json(json!({
        "job_id": job_id,
        "status": "queued",
        "total_chunks": total_chunks,
        "events_url": format!("/api/v1/jobs/{job_id}/events"),
        "audio_url": format!("/api/v1/outputs/{job_id}.wav"),
    }))))
}