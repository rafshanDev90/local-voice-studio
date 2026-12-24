# Voice Forge Security Review

**Date:** 2026-12-25  
**Scope:** Local Axum/Rust API, Kokoro integration, static Svelte frontend, SQLite, and filesystem output handling  
**Authorization:** Authorized local/loopback assessment  
**Environment:** Voice Forge running on `127.0.0.1:8080`, CUDA Kokoro backend

## Executive Summary

The application is suitable for a trusted local-development environment but should not be exposed without additional controls. Confirmed issues include unrestricted cross-origin access and unauthenticated destructive operations, an async request surface with no application-level text-size limit, and runtime model artifacts that are downloaded without application-level integrity verification. Traversal attempts were rejected, malformed JSON was handled safely, and normal sync limits were enforced.

## Severity Table

| Severity | Count |
|---|---:|
| High | 1 |
| Medium | 2 |
| Low | 2 |

## Findings

### VF-01 - Unauthenticated mutation/destructive operations and permissive CORS

**Severity:** Medium  
**Confidence:** 9/10  
**Status:** Confirmed at runtime

**Affected locations:** [main.rs](/home/rafshan/curies/src/main.rs), [routes/mod.rs](/home/rafshan/curies/src/routes/mod.rs), [outputs.rs](/home/rafshan/curies/src/routes/outputs.rs)

The API has no authentication or authorization. `CorsLayer::permissive()` allows arbitrary origins and wildcard methods/headers. Runtime `OPTIONS` probing returned `access-control-allow-origin: *` and `access-control-allow-methods: *`. `DELETE /api/v1/outputs/{file}` was unauthenticated and removed a known output file while returning `204`.

`POST /api/v1/tts` also succeeded without credentials. This is especially risky if `BIND_ADDR` is changed to a non-loopback interface or the service is deployed behind a proxy without access controls.

**Impact:** Unauthorized TTS consumption, job creation, resource consumption, output access/deletion, and cross-origin abuse.

**Remediation:** Bind loopback by default, require authentication/authorization for all API mutations and data access, restrict CORS to explicitly trusted origins, and add CSRF/origin checks for browser-facing deployments. Treat non-loopback exposure as deployment authorization boundary.

### VF-02 - Runtime model supply-chain artifacts lack application-level integrity verification

**Severity:** High  
**Confidence:** 8/10

**Affected locations:** [Cargo.toml](/home/rafshan/curies/Cargo.toml), [kokoro.rs](/home/rafshan/curies/src/engines/kokoro.rs)

`kokoro-micro 1.3.0` downloads model artifacts from mutable `raw/main` URLs and writes them to cache without application-level size, digest, signature, or provenance verification. Existing cached artifacts were present during testing, so first-run download behavior was not triggered locally.

**Impact:** A compromised delivery channel, upstream repository/ref, or cache could substitute model artifacts used by ONNX Runtime. Integrity guarantees are limited to transport and local cache controls rather than pinning and digest verification.

**Remediation:** Vendor or pre-provision reviewed model artifacts, pin immutable artifact versions, verify cryptographic hashes/signatures, download atomically, protect cache permissions, and fail closed on mismatches.

### VF-03 - Async text input has no application-level upper bound

**Severity:** Medium  
**Confidence:** 7/10

**Affected location:** [tts.rs](/home/rafshan/curies/src/routes/tts.rs)

Sync mode enforces 800 characters, but async mode only rejects empty text. It stores the entire input and later chunks/processes it. Combined with no authentication/rate limiting and a bounded GPU permit, repeated async submissions could create substantial database, queue, memory, disk-cache, CPU/GPU, and WAV-output load.

**Impact:** Availability degradation and resource exhaustion by unauthenticated callers.

**Remediation:** Add explicit async text limits appropriate for the deployment, per-principal or per-IP quotas, queue/job quotas, request-size limits, and backpressure.

### VF-04 - Range requests do not follow HTTP range semantics

**Severity:** Low  
**Confidence:** 9/10

**Affected location:** [outputs.rs](/home/rafshan/curies/src/routes/outputs.rs)

Out-of-bounds and reversed byte ranges returned `200 OK` with the full body instead of `416 Range Not Satisfiable` or a correct partial response.

**Impact:** Client compatibility and caching issues; limited direct security impact.

**Remediation:** Validate ranges, return `416` for unsatisfiable ranges, and add standard `Content-Range` handling.

### VF-05 - Security headers are absent

**Severity:** Low  
**Confidence:** 8/10

`GET /` returned no CSP, frame-ancestors/X-Frame-Options, Referrer-Policy, Permissions-Policy, or HSTS policy (HSTS is applicable only for HTTPS).

**Impact:** Increased exposure to frontend framing and content-injection risk, depending on deployment and CSP needs.

**Remediation:** Add a deployment-appropriate CSP, frame protection, Referrer-Policy, Permissions-Policy, and HTTPS/HSTS at the reverse proxy or application.

## Runtime Test Matrix

| Test | Result |
|---|---|
| Health request | Application reachable on loopback |
| Preflight CORS to trusted/untrusted origin | Wildcard CORS response |
| TTS POST without credentials | Accepted by API |
| DELETE known output | Unauthenticated deletion succeeded (`204`) |
| Encoded traversal variants | Rejected (`400`) |
| Sync text >800 characters | Rejected (`400`) |
| Empty text | Rejected (`400`) |
| Malformed JSON | Rejected (`400`) |
| Invalid/reversed/out-of-bounds range | Full `200` response instead of valid range/`416` |
| Frontend security headers | Missing |

## False Positives / Not Confirmed

- **Arbitrary filesystem read via output route:** traversal variants were rejected.
- **SQL identifier/statement injection:** bindings and parameterized SQL were used in the tested flows.
- **Runtime model download triggered:** cache files existed; the first-run download path could not be safely exercised because it would require removing cached model artifacts or an isolated environment.

## Out of Scope / Not Exhausted

- External-network exposure testing
- GPU-side memory corruption or ONNX parser fuzzing
- Automated dependency CVE/SBOM analysis
- Authenticated multi-tenant abuse, for which no users/tenants are implemented
- Physical host compromise and supply-chain compromise of the Rust toolchain

## Priority Remediation

1. Decide whether this is local-only. If local-only, bind loopback and enforce local access controls; if network-facing, add authentication and authorization.
2. Replace permissive CORS with an allowlist.
3. Pin and integrity-check model artifacts and protect cache files.
4. Bound async text, queue depth, request rate, and storage growth.
5. Correct range handling and add frontend security headers.
