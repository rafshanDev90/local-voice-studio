use axum::{
    extract::State,
    http::{header, StatusCode},
    response::{IntoResponse, Response},
    Json,
};
use serde_json::json;
use uuid::Uuid;
use crate::{
    cache,
    dsp,
    error::AppError,
    engines::traits::ChunkRequest,
    models::TtsRequest,
    state::AppState,
    text::chunker::{chunk, ChunkerConfig},
};

pub async fn create_tts(
    State(state): State<AppState>,
    Json(req): Json<TtsRequest>,
) -> Result<Response, AppError> {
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
    // Resolve the voice and its engine.
    let voice_row: Option<(String, String, f64)> = sqlx::query_as(
        "SELECT engine, name, default_speed FROM voices WHERE id = ?",
    )
    .bind(&req.voice_id)
    .fetch_optional(&state.db)
    .await?;
    let (engine_id, voice_name, default_speed) =
        voice_row.unwrap_or_else(|| ("kokoro".into(), "af_heart".into(), 1.0));
    let engine = state
        .engines
        .get(&engine_id)
        .ok_or_else(|| AppError::Engine(format!("engine '{engine_id}' not registered")))?;

    if req.mode == "sync" {
        if req.format != "wav" {
            return Err(AppError::InvalidInput(
                "sync mode supports only wav format".into(),
            ));
        }
        if req.text.len() > 800 {
            return Err(AppError::InvalidInput(
                "sync mode supports text up to 800 characters".into(),
            ));
        }
        let speed = req.params.speed.unwrap_or(default_speed as f32);
        let chunks = chunk(&req.text, &ChunkerConfig::default());
        let mut all_samples = Vec::new();
        for chunk_text in chunks {
            let cache_path = cache::chunk_path(
                &state.config.storage_dir.join("cache"),
                &voice_name,
                &chunk_text,
                speed,
            );
            let mut pcm = match cache::read_pcm(&cache_path) {
                Ok(pcm) => pcm,
                Err(_) => {
                    let permit = state.gpu_semaphore.acquire().await.map_err(|error| {
                        AppError::Engine(format!("GPU semaphore closed: {error}"))
                    })?;
                    let mut pcm = engine
                        .synthesize(&ChunkRequest {
                            text: chunk_text,
                            voice_id: req.voice_id.clone(),
                            voice: voice_name.clone(),
                            speed,
                            exaggeration: req.params.exaggeration.unwrap_or(0.5),
                            cfg_weight: req.params.cfg_weight.unwrap_or(0.5),
                        })
                        .await
                        .map_err(|error| AppError::Engine(error.to_string()))?;
                    drop(permit);
                    dsp::peak_normalize(&mut pcm, -1.0)
                        .map_err(|error| AppError::Engine(error.to_string()))?;
                    if let Err(error) = cache::write_pcm(&cache_path, &pcm) {
                        tracing::warn!(%error, path = %cache_path.display(), "failed to write PCM chunk cache");
                    }
                    pcm
                }
            };
            dsp::peak_normalize(&mut pcm, -1.0)
                .map_err(|error| AppError::Engine(error.to_string()))?;
            all_samples.extend_from_slice(&pcm);
        }
        dsp::peak_normalize(&mut all_samples, -1.0)
            .map_err(|error| AppError::Engine(error.to_string()))?;
        let wav = dsp::wav_mono16_bytes(&all_samples, engine.capabilities().sample_rate)
            .map_err(|error| AppError::Engine(format!("encode WAV: {error}")))?;
        let mut response = wav.into_response();
        response.headers_mut().insert(
            header::CONTENT_TYPE,
            header::HeaderValue::from_static("audio/wav"),
        );
        return Ok(response);
    }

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
    )
        .into_response())
}