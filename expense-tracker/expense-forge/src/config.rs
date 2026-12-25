use std::{env, fs, net::SocketAddr, path::PathBuf};

use crate::error::AppError;

const DEFAULT_BIND_ADDR: &str = "127.0.0.1:8082";
const DEFAULT_DATABASE_URL: &str = "sqlite://storage/expense_forge.db";
const DEFAULT_STORAGE_DIR: &str = "storage";

#[derive(Debug, Clone)]
pub struct Config {
    pub bind_addr: SocketAddr,
    pub database_url: String,
    pub storage_dir: PathBuf,
}

impl Config {
    pub fn from_env() -> Result<Self, AppError> {
        let bind_addr_raw = env::var("BIND_ADDR").unwrap_or_else(|_| DEFAULT_BIND_ADDR.to_owned());
        let bind_addr = bind_addr_raw.parse::<SocketAddr>().map_err(|err| {
            AppError::Internal(format!("invalid BIND_ADDR '{bind_addr_raw}': {err}"))
        })?;

        let database_url =
            env::var("DATABASE_URL").unwrap_or_else(|_| DEFAULT_DATABASE_URL.to_owned());
        let storage_dir = PathBuf::from(
            env::var("STORAGE_DIR").unwrap_or_else(|_| DEFAULT_STORAGE_DIR.to_owned()),
        );

        fs::create_dir_all(&storage_dir).map_err(|err| {
            AppError::Internal(format!(
                "failed to create storage directory '{}': {err}",
                storage_dir.display()
            ))
        })?;

        Ok(Self {
            bind_addr,
            database_url,
            storage_dir,
        })
    }
}
