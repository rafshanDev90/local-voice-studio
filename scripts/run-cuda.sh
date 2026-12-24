#!/usr/bin/env bash
# Run voice-forge with the locally installed CUDA 12 libraries visible to
# ONNX Runtime's dlopen'd CUDA provider. Build first with --features cuda.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CUDA_LIB="${VOICE_FORGE_CUDA_LIB:-$HOME/.local/share/voice-forge/cuda12/lib}"

if [[ ! -d "$CUDA_LIB" ]]; then
  echo "CUDA lib dir not found: $CUDA_LIB" >&2
  echo "Run scripts/setup-cuda.sh first." >&2
  exit 1
fi

# ort-sys' copy-dylibs puts libonnxruntime_providers_*.so under
# target/<profile>/build; add that plus the CUDA library dir.
export LD_LIBRARY_PATH="$CUDA_LIB:$ROOT/target/debug/build:$ROOT/target/release/build${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"

if [[ -n "${VOICE_FORGE_BIN:-}" ]]; then
  exec "$VOICE_FORGE_BIN" "$@"
elif [[ -x "$ROOT/target/release/voice-forge" ]]; then
  exec "$ROOT/target/release/voice-forge" "$@"
elif [[ -x "$ROOT/target/debug/voice-forge" ]]; then
  exec "$ROOT/target/debug/voice-forge" "$@"
else
  exec cargo run --manifest-path "$ROOT/Cargo.toml" --features cuda -- "$@"
fi
