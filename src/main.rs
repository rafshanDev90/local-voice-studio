mod config;
mod db;
mod dsp;
mod engines;
mod error;
mod models;
mod routes;
mod state;

use anyhow::Context;
use axum::Router;
use std::sync::Arc;
use tokio::sync::{broadcast, mpsc, Semaphore};
use tower_http::{cors::CorsLayer, trace::TraceLayer};
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    dotenvy::dotenv().ok();
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| EnvFilter::new("voice_forge=debug,tower_http=info")),
        )
        .init();

    let config = Arc::new(config::Config::from_env().context("load config")?);
    std::fs::create_dir_all(&config.storage_dir)?;

    let db = db::init(&config.database_url)
        .await
        .context("init db + migrations")?;

    let (job_tx, mut job_rx) = mpsc::channel::<String>(config.queue_capacity);
    let (event_tx, _) = broadcast::channel::<models::JobEvent>(256);
    let gpu_semaphore = Arc::new(Semaphore::new(1));
    let engines = Arc::new(engines::EngineRegistry::new());

    // Job consumer placeholder — will process chunks through engines + DSP.
    {
        let event_tx = event_tx.clone();
        let db = db.clone();
        tokio::spawn(async move {
            while let Some(job_id) = job_rx.recv().await {
                tracing::info!(%job_id, "dequeued (stub consumer)");
                let _ = sqlx::query("UPDATE jobs SET status='failed', error_message='not implemented' WHERE id=?")
                    .bind(&job_id)
                    .execute(&db)
                    .await;
                let _ = event_tx.send(models::JobEvent::Failed {
                    job_id,
                    error: "consumer not implemented yet".into(),
                });
            }
        });
    }

    let state = state::AppState {
        db,
        config: config.clone(),
        engines,
        job_tx,
        event_tx,
        gpu_semaphore,
    };

    let app = Router::new()
        .merge(routes::router())
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http())
        .with_state(state);

    let listener = tokio::net::TcpListener::bind(config.bind_addr)
        .await
        .with_context(|| format!("bind {}", config.bind_addr))?;
    tracing::info!("listening on http://{}", config.bind_addr);
    axum::serve(listener, app).await?;
    Ok(())
}