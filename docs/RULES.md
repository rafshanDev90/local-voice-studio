# Production Application Rules

These rules apply whenever Voice Forge or a derived application is deployed outside a trusted development workstation. They are mandatory for production and recommended for staging.

## 1. Deployment Boundary

- Do not expose a development server directly to the internet.
- Bind to loopback unless a reverse proxy or private network explicitly requires otherwise.
- Place the public listener behind a maintained reverse proxy/load balancer.
- Terminate TLS at the trusted proxy and require modern TLS configuration.
- Keep internal services on private interfaces or isolated networks.
- Maintain separate development, staging, and production configurations.
- Never deploy with debug/development credentials or temporary bypasses.

## 2. Authentication and Authorization

- Authenticate every network-facing API operation unless it is intentionally documented as public.
- Authorize mutations and reads independently; authentication alone is not authorization.
- Protect health details and operational metadata from unauthorized users.
- Require authorization for job deletion, output deletion, voice management, and configuration changes.
- Prefer short-lived, scoped credentials over long-lived shared secrets.
- Store secrets in a secret manager or protected environment; never commit them to source control.
- Add CSRF or explicit origin validation for browser-session authentication.
- Define a 401/403 policy consistently and do not leak resource existence unnecessarily.

## 3. CORS and Browser Security

- Never use permissive CORS for production mutations or sensitive reads.
- Use an explicit origin allowlist for the deployed frontend.
- Permit only required methods and headers.
- Validate `Origin` and `Host` as appropriate.
- Add CSP, frame protection, Referrer-Policy, Permissions-Policy, and HSTS when applicable.
- Review third-party scripts and dependencies for CSP compatibility.

## 4. Input and Resource Limits

- Validate every external value, including JSON shape, length, character set, format, mode, voice ID, and numeric ranges.
- Set application limits for both sync and async text.
- Enforce HTTP body-size limits and reject oversized requests before expensive processing.
- Configure maximum:
  - text length and byte length;
  - chunks per request;
  - jobs per user/IP/API key;
  - queue depth;
  - concurrent synthesis;
  - output/cache size;
  - request duration;
  - request and output rates.
- Apply per-principal and IP quotas/rate limits.
- Use bounded queues and backpressure; do not silently enqueue work that cannot be completed.
- Set timeouts for database, model, proxy, and downstream operations.
- Reject or clean orphaned jobs and temporary files.

## 5. TTS and GPU Safety

- Keep GPU permits and concurrency explicitly bounded.
- Do not expose device configuration or internal backend details unnecessarily.
- Add startup health checks for model, runtime, GPU, cache, and required libraries.
- Fail closed for a required GPU, or clearly select CPU fallback.
- Warm required runtime contexts during controlled startup; do not hide provider fallback.
- Monitor GPU memory, inference duration, queue age, failures, and fallback frequency.
- Prevent unbounded PCM or WAV allocation; stream or spool where practical.
- Remove or expire stale PCM caches and output files under a quota.

## 6. Filesystem and Path Safety

- Treat filenames and paths as untrusted data.
- Prefer allowlisted identifiers and map internal IDs to generated storage names.
- Reject absolute paths, separators, `..`, null bytes, and unexpected encodings.
- Resolve and constrain storage paths; never join attacker data and serve a resolved parent blindly.
- Use least-privilege filesystem permissions.
- Restrict output routes to owned or authorized jobs.
- Implement range requests correctly:
  - validate `start <= end`;
  - return `416` for unsatisfiable ranges;
  - emit correct `Content-Range` and `Content-Length`;
  - handle single-range and multipart-range policy explicitly.
- Ensure deletion cannot remove unrelated files or database records.
- Consider malware/format validation for user-uploaded or externally generated files.

## 7. Database Safety

- Use parameterized queries or a safe query builder; never concatenate identifiers or values.
- Apply least-privilege database credentials.
- Define foreign keys and constraints appropriate to the schema.
- Validate referential cleanup when outputs/jobs are deleted.
- Keep migrations reproducible and reviewed.
- Back up and restore production data; test backup integrity.
- Encrypt sensitive data at rest where required.
- Add indexes and bounded queries for operational endpoints.

## 8. Model and Supply-Chain Integrity

- Pin dependencies and lockfiles for reproducible builds.
- Use immutable, reviewed model artifact versions.
- Verify model artifacts using cryptographic hashes/signatures before loading.
- Download to a temporary file, verify it, and atomically place it in cache.
- Restrict cache permissions and ownership.
- Fail closed on missing or mismatched integrity.
- Record model/runtime provenance and versions.
- Scan dependencies and container images in CI.
- Keep a documented response process for compromised dependencies or artifacts.

## 9. Error Handling and Logging

- Return stable, user-safe error messages.
- Log request/job identifiers and operational context, not secrets or unrestricted user text.
- Include a request correlation ID.
- Protect logs from secret leakage and excessive cardinality.
- Alert on repeated failures, queue growth, latency, 5xx rates, and resource exhaustion.
- Do not disable broad error handling as a way to hide failures.

## 10. Availability and Abuse Resistance

- Set reverse-proxy and application timeouts.
- Limit concurrent connections and expensive requests.
- Implement retry/backoff/circuit-breaker behavior for external/model dependencies.
- Plan graceful degradation: queue, CPU fallback, maintenance mode, or controlled rejection.
- Load test under realistic concurrency and payload sizes.
- Test failure injection for database, filesystem, GPU, runtime, and model-cache outages.
- Ensure process restart and crash recovery cannot duplicate or corrupt jobs.

## 11. SSE and Long-Lived Connections

- Authenticate/authorize SSE subscriptions.
- Terminate streams at terminal states or enforce explicit lifecycle rules.
- Apply heartbeat and idle timeout policies.
- Restrict who can subscribe to which job.
- Bound broadcast buffer/channel behavior and subscriber count.
- Test proxy buffering and disconnect cleanup.

## 12. Frontend Production Rules

- Build and serve reproducible static assets.
- Configure CSP for the deployed asset/API policy.
- Do not trust frontend-only validation; enforce all limits server-side.
- Use secure cookies/SameSite settings if sessions are introduced.
- Avoid logging or displaying secrets.
- Revoke object URLs and clean temporary client resources.
- Test browser, mobile, keyboard, and error states.
- Do not ship source maps or internal error details unless explicitly approved.

## 13. CI/CD and Release

- Run formatting, type checks, unit tests, integration tests, dependency audits, and security tests in CI.
- Build reproducibly and produce attestations/SBOMs where required.
- Require review for dependency, migration, IAM, network, and runtime changes.
- Sign or otherwise verify release artifacts.
- Use minimal container permissions and a read-only root filesystem where practical.
- Run containers as a non-root user and drop unnecessary capabilities.
- Document rollback and incident procedures.

## 14. Required Security Checklist

Before production release, confirm:

- [ ] Listener and proxy exposure are intentional.
- [ ] TLS and HSTS are configured.
- [ ] Authentication and authorization are implemented and tested.
- [ ] CORS and browser headers are allowlisted.
- [ ] Input/body/time/rate/queue/storage limits are enforced.
- [ ] Destructive operations require authorization.
- [ ] Path and file operations are confined and tested.
- [ ] Range handling is standards-compliant.
- [ ] Model/dependency provenance and hashes are verified.
- [ ] Secrets are absent from source and logs.
- [ ] Backups, restore, and retention are tested.
- [ ] Logs, metrics, alerts, and correlation IDs are configured.
- [ ] Load/failure testing has been completed.
- [ ] Dependencies and containers have been scanned.
- [ ] Incident and rollback plans are documented.

## 15. Local Development Exception

Loopback-only development may omit some production controls, but must remain isolated and must not use permissive settings as templates for production. Before exposure:

1. Change deployment bind and proxy configuration.
2. Add authentication and authorization.
3. Replace wildcard CORS.
4. Apply limits and quotas.
5. Complete the checklist above.
