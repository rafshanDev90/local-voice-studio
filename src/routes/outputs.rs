use axum::{
    extract::{Path, State},
    http::{header, HeaderMap, StatusCode},
    response::{IntoResponse, Response},
};
use std::path::PathBuf;
use tokio::fs::File;
use tokio::io::{AsyncReadExt, AsyncSeekExt, SeekFrom};
use crate::state::AppState;

pub async fn delete_output(
    State(state): State<AppState>,
    Path(file): Path<String>,
) -> Response {
    if file.is_empty() || file.contains('/') || file.contains("..") {
        return (StatusCode::BAD_REQUEST, "invalid filename").into_response();
    }

    let path = state.config.storage_dir.join("outputs").join(&file);
    match tokio::fs::remove_file(&path).await {
        Ok(()) => {}
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
        Err(error) => {
            tracing::error!(%error, path = %path.display(), "failed to delete output file");
            return (StatusCode::INTERNAL_SERVER_ERROR, "delete failed").into_response();
        }
    }

    let rel = format!("outputs/{file}");
    if let Err(error) = sqlx::query("DELETE FROM jobs WHERE output_path = ?")
        .bind(rel)
        .execute(&state.db)
        .await
    {
        tracing::warn!(%error, file, "failed to delete job row for output");
    }

    StatusCode::NO_CONTENT.into_response()
}

pub async fn serve(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(file): Path<String>,
) -> Response {
    if file.contains('/') || file.contains("..") {
        return (StatusCode::BAD_REQUEST, "invalid filename").into_response();
    }

    let path: PathBuf = state.config.storage_dir.join("outputs").join(&file);
    let meta = match tokio::fs::metadata(&path).await {
        Ok(m) => m,
        Err(_) => return (StatusCode::NOT_FOUND, "not found").into_response(),
    };
    let total = meta.len();
    let content_type = if file.ends_with(".mp3") { "audio/mpeg" } else { "audio/wav" };

    let range = headers
        .get(header::RANGE)
        .and_then(|v| v.to_str().ok())
        .and_then(parse_range);

    serve_range(&path, total, content_type, range).await
}

#[derive(Debug, Clone, Copy)]
struct ByteRange {
    start: u64,
    end: u64,
}

fn parse_range(h: &str) -> Option<ByteRange> {
    let rest = h.strip_prefix("bytes=")?;
    let (s, e) = rest.split_once('-')?;
    let start: u64 = s.parse().ok()?;
    let end: u64 = if e.is_empty() { u64::MAX } else { e.parse().ok()? };
    if start > end {
        return None;
    }
    Some(ByteRange { start, end })
}

async fn serve_range(
    path: &PathBuf,
    total: u64,
    content_type: &str,
    range: Option<ByteRange>,
) -> Response {
    let (status, start, end) = match range {
        Some(ByteRange { start, end }) if start < total => (
            StatusCode::PARTIAL_CONTENT,
            start,
            end.min(total - 1),
        ),
        _ => (StatusCode::OK, 0, total.saturating_sub(1)),
    };

    let len = if total == 0 { 0 } else { end - start + 1 };

    let mut file = match File::open(path).await {
        Ok(f) => f,
        Err(_) => return (StatusCode::INTERNAL_SERVER_ERROR, "open failed").into_response(),
    };
    if start > 0 {
        if file.seek(SeekFrom::Start(start)).await.is_err() {
            return (StatusCode::INTERNAL_SERVER_ERROR, "seek failed").into_response();
        }
    }

    let mut buf = vec![0u8; len as usize];
    if file.read_exact(&mut buf).await.is_err() {
        return (StatusCode::INTERNAL_SERVER_ERROR, "read failed").into_response();
    }

    let mut resp = buf.into_response();
    *resp.status_mut() = status;
    let h = resp.headers_mut();
    h.insert(
        header::CONTENT_TYPE,
        header::HeaderValue::from_str(content_type).unwrap(),
    );
    h.insert(header::ACCEPT_RANGES, header::HeaderValue::from_static("bytes"));
    h.insert(
        header::CONTENT_LENGTH,
        header::HeaderValue::from_str(&len.to_string()).unwrap(),
    );
    if status == StatusCode::PARTIAL_CONTENT {
        h.insert(
            header::CONTENT_RANGE,
            header::HeaderValue::from_str(&format!("bytes {start}-{end}/{total}")).unwrap(),
        );
    }
    resp
}