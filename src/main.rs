mod config;
mod db;
mod dsp;
mod engines;
mod error;
mod jobs;
mod models;
mod routes;
mod state;
mod text;
mod cache;
mod voices;

use anyhow::Context;
use axum::Router;
use std::sync::Arc;
use tokio::sync::{broadcast, mpsc, Semaphore};
use tower_http::{
    cors::CorsLayer,
    services::{ServeDir, ServeFile},
    trace::TraceLayer,
};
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
    voices::seed_catalog(&db)
        .await
        .context("seed kokoro voice catalog")?;

    let (job_tx, job_rx) = mpsc::channel::<String>(config.queue_capacity);
    let (event_tx, _) = broadcast::channel::<models::JobEvent>(256);
    let gpu_semaphore = Arc::new(Semaphore::new(1));
    let engines = Arc::new(engines::EngineRegistry::new().await?);
    // Job consumer
    {
        let ctx = jobs::JobContext {
            db: db.clone(),
            config: config.clone(),
            engines: engines.clone(),
            gpu_semaphore: gpu_semaphore.clone(),
            event_tx: event_tx.clone(),
        };
        tokio::spawn(jobs::run(job_rx, ctx));
    }

    let state = state::AppState {
        db,
        config: config.clone(),
        engines,
        job_tx,
        event_tx,
        gpu_semaphore,
    };

    let frontend = ServeDir::new("frontend/build")
        .fallback(ServeFile::new("frontend/build/index.html"));

    let app = Router::new()
        .merge(routes::router())
        .fallback_service(frontend)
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