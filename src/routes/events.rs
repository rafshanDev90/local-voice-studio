use axum::{
    extract::{Path, State},
    response::{
        sse::{Event, KeepAlive, Sse},
        IntoResponse, Response,
    },
};
use futures::stream::StreamExt;
use std::convert::Infallible;
use std::time::Duration;
use tokio_stream::wrappers::BroadcastStream;
use crate::{
    error::AppError,
    models::JobEvent,
    state::AppState,
};

/// GET /api/v1/jobs/:id/events
///
/// Emits an initial "snapshot" event reflecting the current DB state,
/// then streams live `JobEvent`s for this job_id until the client
/// disconnects or the job reaches a terminal state.
pub async fn job_events(
    State(state): State<AppState>,
    Path(job_id): Path<String>,
) -> Result<Response, AppError> {
    // Snapshot from DB; 404 if no such job.
    let row: Option<(String, i64, i64)> = sqlx::query_as(
        "SELECT status, completed_chunks, total_chunks FROM jobs WHERE id = ?"
    )
    .bind(&job_id)
    .fetch_optional(&state.db)
    .await?;

    let Some((status, completed, total)) = row else {
        return Err(AppError::JobNotFound(job_id));
    };

    let snapshot = match status.as_str() {
        "completed" => {
            let dur: Option<i64> = sqlx::query_scalar(
                "SELECT duration_ms FROM jobs WHERE id = ?"
            )
            .bind(&job_id)
            .fetch_optional(&state.db)
            .await?;
            Event::default()
                .event("completed")
                .data(
                    serde_json::to_string(&JobEvent::Completed {
                        job_id: job_id.clone(),
                        audio_url: format!("/api/v1/outputs/{job_id}.wav"),
                        duration_ms: dur.unwrap_or(0) as u32,
                    })
                    .unwrap(),
                )
        }
        "failed" => {
            let err: Option<String> = sqlx::query_scalar(
                "SELECT error_message FROM jobs WHERE id = ?"
            )
            .bind(&job_id)
            .fetch_optional(&state.db)
            .await?;
            Event::default()
                .event("failed")
                .data(
                    serde_json::to_string(&JobEvent::Failed {
                        job_id: job_id.clone(),
                        error: err.unwrap_or_else(|| "job failed".into()),
                    })
                    .unwrap(),
                )
        }
        _ => Event::default()
            .event("progress")
            .data(
                serde_json::to_string(&JobEvent::Progress {
                    job_id: job_id.clone(),
                    completed_chunks: completed as u32,
                    total_chunks: total as u32,
                })
                .unwrap(),
            ),
    };

    // Live stream from broadcast::Sender, filtered to this job_id.
    let rx = state.event_tx.subscribe();
    let jid = job_id.clone();
    let live = BroadcastStream::new(rx).filter_map(move |msg| {
        let jid = jid.clone();
        async move {
            match msg {
                Ok(ev) if event_matches(&ev, &jid) => Some(Ok::<_, Infallible>(
                    Event::default()
                        .event(event_name(&ev))
                        .data(serde_json::to_string(&ev).ok()?),
                )),
                _ => None,
            }
        }
    });

    // Prepend snapshot, then live stream.
    let stream = futures::stream::once(async move { Ok::<_, Infallible>(snapshot) })
        .chain(live);

    let sse = Sse::new(stream).keep_alive(
        KeepAlive::new()
            .interval(Duration::from_secs(15))
            .text("keep-alive"),
    );
    Ok(sse.into_response())
}

fn event_matches(ev: &JobEvent, job_id: &str) -> bool {
    match ev {
        JobEvent::Progress { job_id: j, .. }
        | JobEvent::Completed { job_id: j, .. }
        | JobEvent::Failed { job_id: j, .. } => j.as_str() == job_id,
    }
}

fn event_name(ev: &JobEvent) -> &'static str {
    match ev {
        JobEvent::Progress { .. } => "progress",
        JobEvent::Completed { .. } => "completed",
        JobEvent::Failed { .. } => "failed",
    }
}