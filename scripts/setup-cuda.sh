#!/usr/bin/env bash
# Install the CUDA 12 runtime libraries ONNX Runtime's CUDA provider needs
# into a private prefix (no sudo required) and flatten them into one lib dir.
# The wheels are fetched with curl in parallel (pip's single-connection
# download is much slower on large CUDA wheels).
set -euo pipefail

DEST="${VOICE_FORGE_CUDA_DIR:-$HOME/.local/share/voice-forge/cuda12}"
CACHE="${VOICE_FORGE_CUDA_WHEELS:-$DEST/wheels}"
mkdir -p "$DEST" "$CACHE"

# Resolve pinned wheel URLs and SHA-256 digests from the PyPI JSON API.
WHEELS=$(python3 - <<'PY'
import json, urllib.request
reqs = [
    ("nvidia-cuda-runtime-cu12", "12.8.90"),
    ("nvidia-cublas-cu12", "12.8.5.5"),
    ("nvidia-curand-cu12", "10.3.9.90"),
    ("nvidia-cufft-cu12", "11.3.3.83"),
    ("nvidia-cudnn-cu12", "9.10.2.21"),
    ("nvidia-cuda-nvrtc-cu12", "12.8.93"),
    ("nvidia-nvjitlink-cu12", "12.8.93"),
]
for pkg, ver in reqs:
    with urllib.request.urlopen(f"https://pypi.org/pypi/{pkg}/{ver}/json", timeout=30) as r:
        data = json.load(r)
    for f in data["urls"]:
        n = f["filename"]
        if n.endswith(".whl") and "x86_64" in n and "aarch64" not in n:
            print(f"{n}\t{f['digests']['sha256']}\t{f['url']}")
            break
PY
)

while IFS=$'\t' read -r name sha url; do
  [[ -z "$name" ]] && continue
  path="$CACHE/$name"
  if [[ -f "$path" ]] && [[ "$(sha256sum "$path" | awk '{print $1}')" == "$sha" ]]; then
    continue
  fi
  curl -L --retry 3 --silent --show-error -o "$path" "$url" &
done <<< "$WHEELS"
wait

python3 - "$DEST" "$CACHE" "$WHEELS" <<'PY'
import hashlib, pathlib, sys, zipfile
dest, cache = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
for line in sys.argv[3].splitlines():
    name, sha, _ = line.split("\t")
    p = cache / name
    assert hashlib.sha256(p.read_bytes()).hexdigest() == sha, f"checksum mismatch: {name}"
    with zipfile.ZipFile(p) as z:
        z.extractall(dest)
PY

LIBDIR="$DEST/lib"
mkdir -p "$LIBDIR"
find "$DEST/nvidia" -type f -name '*.so*' -print0 |
  while IFS= read -r -d '' lib; do
    ln -sfn "$lib" "$LIBDIR/$(basename "$lib")"
  done

echo "CUDA libs installed in: $LIBDIR"
echo "Use scripts/run-cuda.sh, or:"
echo "  export LD_LIBRARY_PATH=\"$LIBDIR\${LD_LIBRARY_PATH:+:\$LD_LIBRARY_PATH}\""
