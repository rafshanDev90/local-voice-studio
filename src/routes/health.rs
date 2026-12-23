use axum::{extract::State, Json};
use serde_json::{json, Value};
use crate::state::AppState;

pub async fn health(State(state): State<AppState>) -> Json<Value> {
    let ok: i64 = sqlx::query_scalar("SELECT 1")
        .fetch_one(&state.db)
        .await
        .unwrap_or(0);
    Json(json!({
        "status": if ok == 1 { "ok" } else { "degraded" },
        "db": ok == 1,
        "queue_capacity": state.config.queue_capacity,
        "gpu_permits": state.gpu_semaphore.available_permits(),
    }))
}