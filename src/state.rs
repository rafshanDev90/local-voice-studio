use std::sync::Arc;
use tokio::sync::{broadcast, mpsc, Semaphore};
use sqlx::SqlitePool;
use crate::{config::Config, engines::EngineRegistry, models::JobEvent};

#[derive(Clone)]
pub struct AppState {
    pub db: SqlitePool,
    pub config: Arc<Config>,
    pub engines: Arc<EngineRegistry>,
    pub job_tx: mpsc::Sender<String>,
    pub event_tx: broadcast::Sender<JobEvent>,
    pub gpu_semaphore: Arc<Semaphore>,
}