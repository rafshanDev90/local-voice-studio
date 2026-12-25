use axum::{Json, Router, extract::State, routing::get};
use serde::Serialize;
use sqlx::SqlitePool;

#[derive(Serialize)]
struct HealthResponse {
    status: &'static str,
    db: bool,
    transaction_count: i64,
}

pub fn router() -> Router<SqlitePool> {
    Router::new().route("/api/v1/health", get(health))
}

async fn health(State(pool): State<SqlitePool>) -> Json<HealthResponse> {
    match sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM transactions")
        .fetch_one(&pool)
        .await
    {
        Ok(transaction_count) => Json(HealthResponse {
            status: "ok",
            db: true,
            transaction_count,
        }),
        Err(error) => {
            tracing::warn!(%error, "health check degraded");
            Json(HealthResponse {
                status: "degraded",
                db: false,
                transaction_count: 0,
            })
        }
    }
}
