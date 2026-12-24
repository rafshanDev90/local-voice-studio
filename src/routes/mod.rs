pub mod events;
pub mod health;
pub mod outputs;
pub mod tts;
pub mod voices;

use axum::{
    routing::{get, post},
    Router,
};
use crate::state::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/api/v1/health", get(health::health))
        .route("/api/v1/voices", get(voices::list_voices))
        .route("/api/v1/tts", post(tts::create_tts))
        .route("/api/v1/jobs/{id}/events", get(events::job_events))
        .route(
            "/api/v1/outputs/{file}",
            get(outputs::serve).delete(outputs::delete_output),
        )
}