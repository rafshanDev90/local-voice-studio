mod config;
mod db;
mod error;
mod routes;

use config::Config;
use tokio::net::TcpListener;
use tower_http::cors::CorsLayer;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::from_path(".env").ok();
    tracing_subscriber::fmt::init();

    let config = Config::from_env()?;
    let pool = db::connect(&config.database_url).await?;

    tracing::info!(
        bind_addr = %config.bind_addr,
        storage_dir = %config.storage_dir.display(),
        "starting expense-forge"
    );

    let app = axum::Router::new()
        .merge(routes::health::router())
        .merge(routes::accounts::router())
        .merge(routes::transactions::router())
        .layer(CorsLayer::permissive())
        .with_state(pool);

    let listener = TcpListener::bind(config.bind_addr).await?;
    tracing::info!("listening on http://{}", listener.local_addr()?);
    axum::serve(listener, app).await?;

    Ok(())
}
