use std::net::SocketAddr;
use anyhow::Context;

#[derive(Debug, Clone)]
pub struct Config {
    pub bind_addr: SocketAddr,
    pub database_url: String,
    pub storage_dir: std::path::PathBuf,
    pub queue_capacity: usize,
}

impl Config {
    pub fn from_env() -> anyhow::Result<Self> {
        let bind_addr: SocketAddr = std::env::var("BIND_ADDR")
            .unwrap_or_else(|_| "127.0.0.1:8080".into())
            .parse()
            .context("invalid BIND_ADDR")?;

        Ok(Self {
            bind_addr,
            database_url: std::env::var("DATABASE_URL")
                .unwrap_or_else(|_| "sqlite://storage/voice_forge.db".into()),
            storage_dir: std::env::var("STORAGE_DIR")
                .unwrap_or_else(|_| "storage".into())
                .into(),
            queue_capacity: std::env::var("QUEUE_CAPACITY")
                .ok()
                .and_then(|s| s.parse().ok())
                .unwrap_or(50),
        })
    }
}