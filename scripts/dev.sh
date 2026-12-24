#!/usr/bin/env bash
# Run the Voice Forge backend and Vite frontend together in one terminal.
# The backend is reused if it is already healthy on port 8080.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

API_URL="http://127.0.0.1:8080"
FRONTEND_URL="http://127.0.0.1:5173"
BACKEND_LOG="${VOICE_FORGE_DEV_LOG:-/tmp/voice-forge-dev-backend.log}"
backend_pid=""

health_ok() {
	curl -fsS --max-time 1 "$API_URL/api/v1/health" 2>/dev/null | grep -q '"status":"ok"' &&
		curl -fsS --max-time 1 "$API_URL/api/v1/voices" 2>/dev/null | grep -q '"kokoro_name"'
}

cleanup() {
	local status=$?
	trap - EXIT INT TERM
	if [[ -n "$backend_pid" ]] && kill -0 "$backend_pid" 2>/dev/null; then
		kill "$backend_pid" 2>/dev/null || true
		wait "$backend_pid" 2>/dev/null || true
	fi
	exit "$status"
}
trap cleanup EXIT INT TERM

if health_ok; then
	echo "✓ Backend already healthy at $API_URL (leaving it running)"
else
	if command -v ss >/dev/null 2>&1 && ss -H -ltn 'sport = :8080' | grep -q .; then
		echo "✗ Port 8080 is in use, but the Voice Forge backend on it is unhealthy or outdated." >&2
		echo "  Stop the existing process and retry:" >&2
		echo "  ss -ltnp | grep :8080" >&2
		exit 1
	fi

	: >"$BACKEND_LOG"
	echo "Starting backend at $API_URL (logs: $BACKEND_LOG)"
	"$ROOT/scripts/run-cuda.sh" >"$BACKEND_LOG" 2>&1 &
	backend_pid=$!

	printf 'Waiting for backend health'
	deadline=$((SECONDS + 90))
	until health_ok; do
		if ! kill -0 "$backend_pid" 2>/dev/null; then
			echo
			echo "✗ Backend exited before becoming healthy. Last log lines:" >&2
			tail -n 30 "$BACKEND_LOG" >&2 || true
			backend_pid=""
			exit 1
		fi
		if ((SECONDS >= deadline)); then
			echo
			echo "✗ Backend did not become healthy within 90s. See $BACKEND_LOG" >&2
			tail -n 30 "$BACKEND_LOG" >&2 || true
			exit 1
		fi
		printf '.'
		sleep 0.5
	done
	echo " ready"
fi

echo "Starting frontend at $FRONTEND_URL"
echo "Vite proxies /api requests to $API_URL"
echo "Press Ctrl-C to stop both."
cd "$ROOT/frontend"
npm run dev
