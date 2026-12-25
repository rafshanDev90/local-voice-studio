# expense-forge

Personal single-user expense tracker API for a student in Bangladesh.
Built with Rust, Axum, SQLx, and SQLite.

## Run

```bash
cp .env.example .env
cargo run
```

The server binds to `127.0.0.1:8082` by default.

Health check: `curl -s http://127.0.0.1:8082/api/v1/health | jq`
