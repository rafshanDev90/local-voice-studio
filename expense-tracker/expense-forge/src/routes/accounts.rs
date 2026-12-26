use axum::{
    Json, Router,
    extract::{Path, State},
    routing::get,
};
use serde::Serialize;
use sqlx::{FromRow, SqlitePool};

use crate::error::AppError;

const ACCOUNTS_QUERY: &str = r#"
SELECT
    a.id,
    a.name,
    a.type AS account_type,
    a.is_savings,
    COALESCE(SUM(t.amount_minor), 0) AS balance_minor
FROM accounts a
LEFT JOIN transactions t
    ON t.account_id = a.id AND t.voided_at IS NULL
GROUP BY a.id
ORDER BY a.is_savings ASC, a.name ASC
"#;

#[derive(Debug, Serialize, PartialEq, Eq)]
pub struct Account {
    pub id: String,
    pub name: String,
    #[serde(rename = "type")]
    pub account_type: String,
    pub is_savings: bool,
    pub balance_minor: i64,
}

#[derive(FromRow)]
struct AccountRow {
    id: String,
    name: String,
    account_type: String,
    is_savings: i64,
    balance_minor: i64,
}

impl From<AccountRow> for Account {
    fn from(row: AccountRow) -> Self {
        Self {
            id: row.id,
            name: row.name,
            account_type: row.account_type,
            is_savings: row.is_savings != 0,
            balance_minor: row.balance_minor,
        }
    }
}

const BALANCE_QUERY: &str = r#"
SELECT
    a.id,
    COALESCE(SUM(t.amount_minor), 0) AS balance_minor
FROM accounts a
LEFT JOIN transactions t
    ON t.account_id = a.id AND t.voided_at IS NULL
WHERE a.id = ?
GROUP BY a.id
"#;

#[derive(FromRow)]
struct BalanceRow {
    id: String,
    balance_minor: i64,
}

#[derive(Debug, Serialize, PartialEq, Eq)]
struct BalanceResponse {
    account_id: String,
    balance_minor: i64,
}

pub fn router() -> Router<SqlitePool> {
    Router::new()
        .route("/api/v1/accounts", get(list_accounts))
        .route("/api/v1/balance/{account_id}", get(get_balance))
}

async fn get_balance(
    Path(account_id): Path<String>,
    State(pool): State<SqlitePool>,
) -> Result<Json<BalanceResponse>, AppError> {
    let row = sqlx::query_as::<_, BalanceRow>(BALANCE_QUERY)
        .bind(&account_id)
        .fetch_optional(&pool)
        .await
        .map_err(|err| AppError::Internal(format!("failed to load balance: {err}")))?
        .ok_or_else(|| AppError::NotFound(format!("account '{account_id}' not found")))?;

    Ok(Json(BalanceResponse {
        account_id: row.id,
        balance_minor: row.balance_minor,
    }))
}

async fn list_accounts(State(pool): State<SqlitePool>) -> Result<Json<Vec<Account>>, AppError> {
    Ok(Json(fetch_accounts(&pool).await?))
}

async fn fetch_accounts(pool: &SqlitePool) -> Result<Vec<Account>, AppError> {
    let rows = sqlx::query_as::<_, AccountRow>(ACCOUNTS_QUERY)
        .fetch_all(pool)
        .await
        .map_err(|err| AppError::Internal(format!("failed to load accounts: {err}")))?;

    Ok(rows.into_iter().map(Account::from).collect())
}

#[cfg(test)]
mod tests {
    use std::{
        str::FromStr,
        time::{SystemTime, UNIX_EPOCH},
    };

    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

    use super::*;

    #[tokio::test]
    async fn accounts_include_derived_balance() {
        let unique = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let db_path = std::env::temp_dir().join(format!(
            "expense-forge-accounts-{}-{unique}.db",
            std::process::id()
        ));
        let database_url = format!("sqlite://{}", db_path.display());

        let options = SqliteConnectOptions::from_str(&database_url)
            .unwrap()
            .create_if_missing(true);
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .connect_with(options)
            .await
            .unwrap();
        sqlx::migrate!("./migrations").run(&pool).await.unwrap();

        sqlx::query(
            "INSERT INTO transactions (
                id, account_id, amount_minor, kind, occurred_at, idempotency_key, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)",
        )
        .bind("txn_test_1")
        .bind("acc_cash")
        .bind(-5000_i64)
        .bind("expense")
        .bind("2026-12-26T00:00:00Z")
        .bind("test-1")
        .bind("2026-12-26T00:00:00Z")
        .execute(&pool)
        .await
        .unwrap();

        let accounts = fetch_accounts(&pool).await.unwrap();

        assert_eq!(accounts.len(), 4);
        let cash = accounts.iter().find(|a| a.id == "acc_cash").unwrap();
        assert_eq!(cash.balance_minor, -5000);
        assert!(!cash.is_savings);
        for account in accounts.iter().filter(|a| a.id != "acc_cash") {
            assert_eq!(account.balance_minor, 0);
        }
        assert_eq!(accounts.last().unwrap().id, "acc_savings");
        assert!(accounts.last().unwrap().is_savings);

        pool.close().await;
        std::fs::remove_file(db_path).ok();
    }
}
