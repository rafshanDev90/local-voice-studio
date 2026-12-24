#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

(
	cd frontend
	npm run build
)

cuda=false
for arg in "$@"; do
	if [[ "$arg" == "cuda" || "$arg" == "cuda,"* || "$arg" == *"cuda"* ]]; then
		cuda=true
	fi
done

if [[ "$cuda" == true ]]; then
	CUDA_LIB="${VOICE_FORGE_CUDA_LIB:-$HOME/.local/share/voice-forge/cuda12/lib}"
	if [[ ! -d "$CUDA_LIB" ]]; then
		echo "CUDA library directory not found: $CUDA_LIB" >&2
		echo "Set VOICE_FORGE_CUDA_LIB or run scripts/setup-cuda.sh." >&2
		exit 1
	fi

	mkdir -p target/debug/build/deps target/debug/build/examples
	mkdir -p target/release/build/deps target/release/build/examples
	export LD_LIBRARY_PATH="$CUDA_LIB:$ROOT/target/debug/build:$ROOT/target/release/build${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

exec cargo run "$@"
