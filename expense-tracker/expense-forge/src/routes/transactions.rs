use std::{
    sync::atomic::{AtomicU64, Ordering},
    time::{SystemTime, UNIX_EPOCH},
};

use axum::{
    Json, Router,
    extract::{Query, State},
    http::{HeaderMap, StatusCode},
    routing::get,
};
use serde::{Deserialize, Serialize};
use sqlx::{FromRow, QueryBuilder, SqlitePool};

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

#[derive(Debug, Default, Deserialize)]
pub struct ListTransactionsQuery {
    pub account_id: Option<String>,
    pub category_id: Option<String>,
    pub from: Option<String>,
    pub to: Option<String>,
    #[serde(default)]
    pub include_voided: bool,
}

#[derive(Debug, Serialize, FromRow, PartialEq)]
pub struct ListedTransaction {
    pub id: String,
    pub account_id: String,
    pub category_id: Option<String>,
    pub amount_minor: i64,
    pub kind: String,
    pub occurred_at: String,
    pub note: Option<String>,
    pub voided_at: Option<String>,
    pub created_at: String,
}

pub fn router() -> Router<SqlitePool> {
    Router::new().route(
        "/api/v1/transactions",
        get(list_transactions).post(create_transaction),
    )
}

async fn list_transactions(
    State(pool): State<SqlitePool>,
    Query(query): Query<ListTransactionsQuery>,
) -> Result<Json<Vec<ListedTransaction>>, AppError> {
    Ok(Json(list_transactions_inner(&pool, query).await?))
}

async fn list_transactions_inner(
    pool: &SqlitePool,
    query: ListTransactionsQuery,
) -> Result<Vec<ListedTransaction>, AppError> {
    if let Some(from) = &query.from
        && !is_iso_date(from)
    {
        return Err(AppError::BadRequest(
            "from must be an ISO date (YYYY-MM-DD)".to_owned(),
        ));
    }
    if let Some(to) = &query.to
        && !is_iso_date(to)
    {
        return Err(AppError::BadRequest(
            "to must be an ISO date (YYYY-MM-DD)".to_owned(),
        ));
    }
    if let (Some(from), Some(to)) = (&query.from, &query.to)
        && from > to
    {
        return Err(AppError::BadRequest(
            "from must be on or before to".to_owned(),
        ));
    }

    let mut sql = QueryBuilder::<sqlx::Sqlite>::new(
        "SELECT id, account_id, category_id, amount_minor, kind, occurred_at, note, \
         voided_at, created_at FROM transactions WHERE 1 = 1",
    );

    if !query.include_voided {
        sql.push(" AND voided_at IS NULL");
    }
    if let Some(account_id) = &query.account_id {
        sql.push(" AND account_id = ").push_bind(account_id);
    }
    if let Some(category_id) = &query.category_id {
        sql.push(" AND category_id = ").push_bind(category_id);
    }
    if let Some(from) = &query.from {
        sql.push(" AND substr(occurred_at, 1, 10) >= ")
            .push_bind(from);
    }
    if let Some(to) = &query.to {
        sql.push(" AND substr(occurred_at, 1, 10) <= ")
            .push_bind(to);
    }
    sql.push(" ORDER BY occurred_at DESC, created_at DESC");

    sql.build_query_as::<ListedTransaction>()
        .fetch_all(pool)
        .await
        .map_err(|err| AppError::Internal(format!("failed to list transactions: {err}")))
}

fn is_iso_date(value: &str) -> bool {
    let bytes = value.as_bytes();
    if bytes.len() != 10
        || bytes[4] != b'-'
        || bytes[7] != b'-'
        || !bytes
            .iter()
            .enumerate()
            .all(|(index, byte)| matches!(index, 4 | 7) || byte.is_ascii_digit())
    {
        return false;
    }

    let year = value[0..4].parse::<i32>();
    let month = value[5..7].parse::<u32>();
    let day = value[8..10].parse::<u32>();
    let (Ok(year), Ok(month), Ok(day)) = (year, month, day) else {
        return false;
    };

    let leap_year = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
    let days = match month {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 => {
            if leap_year {
                29
            } else {
                28
            }
        }
        _ => return false,
    };
    (1..=days).contains(&day)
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

    #[tokio::test]
    async fn list_transactions_returns_two_newest_first() {
        let options = SqliteConnectOptions::from_str("sqlite::memory:").unwrap();
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .connect_with(options)
            .await
            .unwrap();
        sqlx::migrate!("./migrations").run(&pool).await.unwrap();

        create_transaction_inner(
            &pool,
            "list-old",
            CreateTransactionRequest {
                amount_minor: -1000,
                account_id: "acc_cash".to_owned(),
                category_id: Some("cat_food".to_owned()),
                kind: "expense".to_owned(),
                occurred_at: "2026-12-20T12:00:00Z".to_owned(),
                note: Some("old".to_owned()),
            },
        )
        .await
        .unwrap();
        create_transaction_inner(
            &pool,
            "list-new",
            CreateTransactionRequest {
                amount_minor: -2000,
                account_id: "acc_cash".to_owned(),
                category_id: Some("cat_food".to_owned()),
                kind: "expense".to_owned(),
                occurred_at: "2026-12-21T12:00:00Z".to_owned(),
                note: Some("new".to_owned()),
            },
        )
        .await
        .unwrap();

        let transactions = list_transactions_inner(&pool, ListTransactionsQuery::default())
            .await
            .unwrap();

        assert_eq!(transactions.len(), 2);
        assert_eq!(transactions[0].occurred_at, "2026-12-21T12:00:00Z");
        assert_eq!(transactions[1].occurred_at, "2026-12-20T12:00:00Z");
    }
}
