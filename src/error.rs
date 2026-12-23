use axum::{
    http::StatusCode,
    response::{IntoResponse, Response},
    Json,
};
use serde_json::json;

#[derive(Debug, thiserror::Error)]
pub enum AppError {
    #[error("invalid input: {0}")]
    InvalidInput(String),
    #[error("engine error: {0}")]
    Engine(String),
    #[error("queue is full")]
    QueueFull,
    #[error("job not found: {0}")]
    JobNotFound(String),
    #[error("database error: {0}")]
    Database(#[from] sqlx::Error),
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, message) = match &self {
            AppError::InvalidInput(message) => (StatusCode::BAD_REQUEST, message.as_str()),
            AppError::Engine(message) => (StatusCode::INTERNAL_SERVER_ERROR, message.as_str()),
            AppError::QueueFull => (StatusCode::SERVICE_UNAVAILABLE, "queue is full"),
            AppError::JobNotFound(message) => (StatusCode::NOT_FOUND, message.as_str()),
            AppError::Database(error) => {
                tracing::error!(%error, "database operation failed");
                (StatusCode::INTERNAL_SERVER_ERROR, "database error")
            }
        };

        (status, Json(json!({ "error": message }))).into_response()
    }
}