use axum::{extract::State, Json};
use crate::{error::AppError, state::AppState, voices::VoiceCatalogItem};

pub async fn list_voices(
    State(state): State<AppState>,
) -> Result<Json<Vec<VoiceCatalogItem>>, AppError> {
    let voices = crate::voices::list_catalog(&state.db).await?;
    Ok(Json(voices))
}
