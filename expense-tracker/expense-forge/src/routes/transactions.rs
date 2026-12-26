use std::{
    sync::atomic::{AtomicU64, Ordering},
    time::{SystemTime, UNIX_EPOCH},
};

use axum::{
    Json, Router,
    extract::State,
    http::{HeaderMap, StatusCode},
    routing::post,
};
use serde::{Deserialize, Serialize};
use sqlx::{FromRow, SqlitePool};

use crate::error::AppError;

const FIND_BY_IDEMPOTENCY_KEY: &str = r#"
SELECT id, account_id, category_id, amount_minor, kind, occurred_at, note,
       idempotency_key, transfer_group_id, voided_at, voided_reason, created_at
FROM transactions
WHERE idempotency_key = ?
"#;

const INSERT_TRANSACTION: &str = r#"
INSERT INTO transactions (
    id, account_id, category_id, amount_minor, kind, occurred_at, note,
    idempotency_key, created_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
RETURNING id, account_id, category_id, amount_minor, kind, occurred_at, note,
          idempotency_key, transfer_group_id, voided_at, voided_reason, created_at
"#;

#[derive(Debug, Deserialize)]
pub struct CreateTransactionRequest {
    pub amount_minor: i64,
    pub account_id: String,
    #[serde(default)]
    pub category_id: Option<String>,
    pub kind: String,
    pub occurred_at: String,
    #[serde(default)]
    pub note: Option<String>,
}

#[derive(Debug, Serialize, FromRow)]
pub struct Transaction {
    pub id: String,
    pub account_id: String,
    pub category_id: Option<String>,
    pub amount_minor: i64,
    pub kind: String,
    pub occurred_at: String,
    pub note: Option<String>,
    pub idempotency_key: String,
    pub transfer_group_id: Option<String>,
    pub voided_at: Option<String>,
    pub voided_reason: Option<String>,
    pub created_at: String,
}

pub fn router() -> Router<SqlitePool> {
    Router::new().route("/api/v1/transactions", post(create_transaction))
}

async fn create_transaction(
    State(pool): State<SqlitePool>,
    headers: HeaderMap,
    Json(payload): Json<CreateTransactionRequest>,
) -> Result<(StatusCode, Json<Transaction>), AppError> {
    let idempotency_key = read_idempotency_key(&headers)?;
    let (status, transaction) = create_transaction_inner(&pool, &idempotency_key, payload).await?;
    Ok((status, Json(transaction)))
}

fn read_idempotency_key(headers: &HeaderMap) -> Result<String, AppError> {
    let value = headers
        .get("Idempotency-Key")
        .ok_or_else(|| AppError::BadRequest("Idempotency-Key header is required".to_owned()))?;
    let key = value
        .to_str()
        .map_err(|_| AppError::BadRequest("Idempotency-Key header must be valid UTF-8".to_owned()))?
        .trim();

    if key.is_empty() {
        return Err(AppError::BadRequest(
            "Idempotency-Key header must not be empty".to_owned(),
        ));
    }

    Ok(key.to_owned())
}

async fn create_transaction_inner(
    pool: &SqlitePool,
    idempotency_key: &str,
    payload: CreateTransactionRequest,
) -> Result<(StatusCode, Transaction), AppError> {
    if let Some(existing) = fetch_by_idempotency_key(pool, idempotency_key).await? {
        return Ok((StatusCode::OK, existing));
    }

    validate_request(&payload)?;
    ensure_account_exists(pool, &payload.account_id).await?;
    if let Some(category_id) = &payload.category_id {
        ensure_category_exists(pool, category_id).await?;
    }

    let id = new_transaction_id();
    let transaction = sqlx::query_as::<_, Transaction>(INSERT_TRANSACTION)
        .bind(&id)
        .bind(&payload.account_id)
        .bind(&payload.category_id)
        .bind(payload.amount_minor)
        .bind(&payload.kind)
        .bind(&payload.occurred_at)
        .bind(&payload.note)
        .bind(idempotency_key)
        .fetch_one(pool)
        .await
        .map_err(|err| AppError::Internal(format!("failed to create transaction: {err}")))?;

    Ok((StatusCode::CREATED, transaction))
}

async fn fetch_by_idempotency_key(
    pool: &SqlitePool,
    idempotency_key: &str,
) -> Result<Option<Transaction>, AppError> {
    sqlx::query_as::<_, Transaction>(FIND_BY_IDEMPOTENCY_KEY)
        .bind(idempotency_key)
        .fetch_optional(pool)
        .await
        .map_err(|err| AppError::Internal(format!("failed to load transaction: {err}")))
}

fn validate_request(payload: &CreateTransactionRequest) -> Result<(), AppError> {
    if payload.account_id.trim().is_empty() {
        return Err(AppError::BadRequest(
            "account_id must not be empty".to_owned(),
        ));
    }
    if !matches!(payload.kind.as_str(), "expense" | "income" | "transfer") {
        return Err(AppError::BadRequest(
            "kind must be one of: expense, income, transfer".to_owned(),
        ));
    }
    if !is_utc_rfc3339(&payload.occurred_at) {
        return Err(AppError::BadRequest(
            "occurred_at must be a UTC RFC3339 timestamp".to_owned(),
        ));
    }
    if let Some(category_id) = &payload.category_id
        && category_id.trim().is_empty()
    {
        return Err(AppError::BadRequest(
            "category_id must not be empty".to_owned(),
        ));
    }
    Ok(())
}

fn is_utc_rfc3339(value: &str) -> bool {
    let bytes = value.as_bytes();
    if bytes.len() < 20
        || bytes[4] != b'-'
        || bytes[7] != b'-'
        || bytes[10] != b'T'
        || bytes[13] != b':'
        || bytes[16] != b':'
    {
        return false;
    }

    let is_digit = |index: usize| bytes.get(index).is_some_and(|byte| byte.is_ascii_digit());
    for index in [0, 1, 2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 17, 18] {
        if !is_digit(index) {
            return false;
        }
    }

    let number = |start: usize| -> u32 {
        std::str::from_utf8(&bytes[start..start + 2])
            .ok()
            .and_then(|part| part.parse().ok())
            .unwrap_or(0)
    };
    let month = number(5);
    let day = number(8);
    let hour = number(11);
    let minute = number(14);
    let second = number(17);
    if !(1..=12).contains(&month)
        || !(1..=31).contains(&day)
        || hour > 23
        || minute > 59
        || second > 60
    {
        return false;
    }

    let mut index = 19;
    if bytes.get(index) == Some(&b'.') {
        index += 1;
        let fraction_start = index;
        while bytes.get(index).is_some_and(|byte| byte.is_ascii_digit()) {
            index += 1;
        }
        if index == fraction_start {
            return false;
        }
    }

    let timezone = &bytes[index..];
    match timezone {
        b"Z" | b"z" => true,
        _ => {
            timezone.len() == 6
                && (timezone[0] == b'+' || timezone[0] == b'-')
                && timezone[1..3] == *b"00"
                && timezone[3] == b':'
                && timezone[4..6] == *b"00"
        }
    }
}

async fn ensure_account_exists(pool: &SqlitePool, account_id: &str) -> Result<(), AppError> {
    let exists = sqlx::query_scalar::<_, i64>("SELECT 1 FROM accounts WHERE id = ?")
        .bind(account_id)
        .fetch_optional(pool)
        .await
        .map_err(|err| AppError::Internal(format!("failed to load account: {err}")))?;

    if exists.is_none() {
        return Err(AppError::NotFound(format!(
            "account '{account_id}' not found"
        )));
    }
    Ok(())
}

async fn ensure_category_exists(pool: &SqlitePool, category_id: &str) -> Result<(), AppError> {
    let exists = sqlx::query_scalar::<_, i64>("SELECT 1 FROM categories WHERE id = ?")
        .bind(category_id)
        .fetch_optional(pool)
        .await
        .map_err(|err| AppError::Internal(format!("failed to load category: {err}")))?;

    if exists.is_none() {
        return Err(AppError::NotFound(format!(
            "category '{category_id}' not found"
        )));
    }
    Ok(())
}

fn new_transaction_id() -> String {
    static COUNTER: AtomicU64 = AtomicU64::new(0);
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_nanos())
        .unwrap_or_default();
    let sequence = COUNTER.fetch_add(1, Ordering::Relaxed);
    format!("txn_{nanos:x}_{sequence:x}")
}

#[cfg(test)]
mod tests {
    use std::str::FromStr;

    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

    use super::*;

    #[tokio::test]
    async fn create_transaction_is_idempotent() {
        let options = SqliteConnectOptions::from_str("sqlite::memory:").unwrap();
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .connect_with(options)
            .await
            .unwrap();
        sqlx::migrate!("./migrations").run(&pool).await.unwrap();

        let payload = || CreateTransactionRequest {
            amount_minor: -5000,
            account_id: "acc_cash".to_owned(),
            category_id: Some("cat_food".to_owned()),
            kind: "expense".to_owned(),
            occurred_at: "2026-12-26T12:00:00Z".to_owned(),
            note: None,
        };

        let (status, first) = create_transaction_inner(&pool, "test-1", payload())
            .await
            .unwrap();
        assert_eq!(status, StatusCode::CREATED);
        assert_eq!(first.amount_minor, -5000);
        assert_eq!(first.idempotency_key, "test-1");

        let (status, second) = create_transaction_inner(&pool, "test-1", payload())
            .await
            .unwrap();
        assert_eq!(status, StatusCode::OK);
        assert_eq!(second.id, first.id);

        let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM transactions")
            .fetch_one(&pool)
            .await
            .unwrap();
        assert_eq!(count, 1);
    }
}
