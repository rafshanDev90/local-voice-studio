//! Background job consumer.
//!
//! Pulls job IDs from the bounded channel, re-chunks the input, synthesizes
//! each chunk through the engine under the GPU semaphore, stitches PCM,
//! writes a WAV, updates the DB, and emits JobEvents on the broadcast channel.

use std::sync::Arc;
use std::time::Instant;
use sqlx::SqlitePool;
use tokio::sync::{broadcast, mpsc, Semaphore};
use crate::{
    cache,
    config::Config,
    dsp,
    engines::{traits::ChunkRequest, EngineRegistry},
    models::JobEvent,
    text::chunker::{chunk, ChunkerConfig},
};

#[derive(Clone)]
pub struct JobContext {
    pub db: SqlitePool,
    pub config: Arc<Config>,
    pub engines: Arc<EngineRegistry>,
    pub gpu_semaphore: Arc<Semaphore>,
    pub event_tx: broadcast::Sender<JobEvent>,
}

pub async fn run(mut rx: mpsc::Receiver<String>, ctx: JobContext) {
    while let Some(job_id) = rx.recv().await {
        tracing::debug!(%job_id, "dequeued");
        if let Err(e) = process_job(&job_id, &ctx).await {
            tracing::error!(%job_id, error=%e, "job failed");
            let _ = mark_failed(&ctx.db, &job_id, &e.to_string()).await;
            let _ = ctx.event_tx.send(JobEvent::Failed {
                job_id,
                error: e.to_string(),
            });
        }
    }
    tracing::info!("job consumer stopped");
}

async fn process_job(job_id: &str, ctx: &JobContext) -> anyhow::Result<()> {
    let started = Instant::now();

    // 1) Load job
    let row: Option<(String, String)> = sqlx::query_as(
        "SELECT voice_id, input_text FROM jobs WHERE id = ?"
    )
    .bind(job_id)
    .fetch_optional(&ctx.db)
    .await?;
    let (voice_id, input_text) = row.ok_or_else(|| anyhow::anyhow!("job row missing"))?;

    // 2) Resolve engine, voice name, and speed for this voice
    let voice_row: Option<(String, String, f64)> = sqlx::query_as(
        "SELECT engine, name, default_speed FROM voices WHERE id = ?"
    )
    .bind(&voice_id)
    .fetch_optional(&ctx.db)
    .await?;
    let (engine_id, voice_name, default_speed) = voice_row
        .unwrap_or_else(|| ("kokoro".into(), "af_heart".into(), 1.0));

    let engine = ctx.engines.get(&engine_id)
        .ok_or_else(|| anyhow::anyhow!("engine '{engine_id}' not registered"))?;
    let sr = engine.capabilities().sample_rate;
    // 3) Chunk + persist totals
    let chunks = chunk(&input_text, &ChunkerConfig::default());
    let total = chunks.len() as u32;
    sqlx::query("UPDATE jobs SET status='processing', total_chunks=?, completed_chunks=0 WHERE id=?")
        .bind(total as i64)
        .bind(job_id)
        .execute(&ctx.db)
        .await?;

    // 4) Synthesize each chunk under a per-chunk GPU permit
    let mut all_samples: Vec<f32> = Vec::new();
    for (idx, chunk_text) in chunks.iter().enumerate() {
        let permit = ctx.gpu_semaphore.acquire().await?;
        let cache_path = cache::chunk_path(
            &ctx.config.storage_dir.join("cache"),
            &voice_name,
            chunk_text,
            default_speed as f32,
        );
        let mut pcm = match cache::read_pcm(&cache_path) {
            Ok(pcm) => pcm,
            Err(_) => {
                let req = ChunkRequest {
                    text: chunk_text.clone(),
                    voice_id: voice_id.clone(),
                    voice: voice_name.clone(),
                    speed: default_speed as f32,
                    exaggeration: 0.5,
                    cfg_weight: 0.5,
                };
                let mut pcm = engine.synthesize(&req).await?;
                dsp::peak_normalize(&mut pcm, -1.0)?;
                if let Err(error) = cache::write_pcm(&cache_path, &pcm) {
                    tracing::warn!(%error, path = %cache_path.display(), "failed to write PCM chunk cache");
                }
                pcm
            }
        };
        dsp::peak_normalize(&mut pcm, -1.0)?;
        all_samples.extend_from_slice(&pcm);
        drop(permit);

        let completed = (idx + 1) as u32;
        sqlx::query("UPDATE jobs SET completed_chunks=? WHERE id=?")
            .bind(completed as i64)
            .bind(job_id)
            .execute(&ctx.db)
            .await?;
        let _ = ctx.event_tx.send(JobEvent::Progress {
            job_id: job_id.to_string(),
            completed_chunks: completed,
            total_chunks: total,
        });
    }

    // 5) Final peak normalize over the concatenated buffer
    dsp::peak_normalize(&mut all_samples, -1.0)?;

    // 6) Write WAV
    let outputs = ctx.config.storage_dir.join("outputs");
    std::fs::create_dir_all(&outputs)?;
    let filename = format!("{job_id}.wav");
    let path = outputs.join(&filename);
    dsp::write_wav_mono16(&path, &all_samples, sr)?;

    let duration_ms = (all_samples.len() as u64 * 1000) / sr as u64;

    // 7) Mark complete
    let rel = format!("outputs/{filename}");
    sqlx::query("UPDATE jobs SET status='completed', output_path=?, duration_ms=? WHERE id=?")
        .bind(&rel)
        .bind(duration_ms as i64)
        .bind(job_id)
        .execute(&ctx.db)
        .await?;

    tracing::info!(
        %job_id,
        chunks = total,
        duration_ms,
        elapsed_ms = started.elapsed().as_millis() as u64,
        "job completed"
    );

    let _ = ctx.event_tx.send(JobEvent::Completed {
        job_id: job_id.to_string(),
        audio_url: format!("/api/v1/outputs/{filename}"),
        duration_ms: duration_ms as u32,
    });

    Ok(())
}

async fn mark_failed(db: &SqlitePool, job_id: &str, err: &str) -> anyhow::Result<()> {
    sqlx::query("UPDATE jobs SET status='failed', error_message=? WHERE id=?")
        .bind(err)
        .bind(job_id)
        .execute(db)
        .await?;
    Ok(())
}