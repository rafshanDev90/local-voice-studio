# Visual Forge — Phase 0 workspace

Isolated Remotion workspace for building Voice Forge video visualizations. Phase 0 proves the toolchain end to end with a small 1080p30 probe composition; the reusable templates and Director UI come in later phases.

## Verified environment

- Node.js 26.13.1 / npm 11.20.0
- Remotion 4.0.551 (`remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/media`)
- React 19.3.1 / TypeScript 5.9.3
- Remotion Chrome Headless Shell 158 downloaded automatically on the first render
- System Chrome 159 and FFmpeg 8.0.1 available as fallbacks

## Commands

Run from `visuals/`:

```bash
npm install
npm run probe:audio   # generate ignored 24 kHz mono 16-bit test WAV
npm run render:cli    # CLI render -> out/phase0-probe-cli.mp4
npm run probe:render  # bundle + selectComposition + renderMedia -> out/phase0-probe-programmatic.mp4
npm run still         # PNG frame at frame 45 -> out/phase0-poster.png
npm run studio        # Remotion Studio, then open the printed localhost URL
npm run typecheck     # tsc --noEmit
```

`npm run probe` runs the audio generator and programmatic render together. Generated media, `node_modules/`, and `out/` are ignored by `visuals/.gitignore`.

## Phase 0 probe

`Phase0Probe` is registered in `src/Root.tsx`:

- 1920×1080, 30 fps, 90 frames (3 seconds)
- Frame-driven spring/interpolate motion only
- Real `<Audio>` playback from `@remotion/media`
- 24 kHz mono PCM16 probe WAV, matching Voice Forge's WAV sample format
- Output: H.264 `yuv420p` (CRF 18) + AAC, concurrency 1

### Verified results

Both CLI and programmatic outputs decode cleanly and report:

- Video: `h264`, 1920×1080, 30/1 fps, 90 frames
- Audio: `aac`, 48 kHz stereo (Remotion resamples from the 24 kHz mono source)
- Duration: 3.008 s; file size: 873,508 bytes

Render benchmark on this machine (warm browser/bundle cache, single concurrency):

| Path | Wall / total | Bundle | Render | Peak RSS |
| --- | --- | --- | --- | --- |
| CLI (`render:cli`) | 10.01 s | included | included | 833 MB |
| Programmatic (`probe:render`) | 9.28 s | 1.38 s | 7.91 s | 830 MB process (729 MB Node max RSS) |

The first programmatic run also downloaded the 102.5 MB Chrome Headless Shell before rendering. Studio started on a test port and served the Remotion Studio page; a still frame rendered successfully as PNG.

Implication for later phases: rendering 90 frames at 1080p30 took about 8 seconds with one worker and under 1 GB peak RSS. Keep the default render queue at concurrency 1 while Kokoro may also be using CPU/RAM, and avoid parallel renders.

## Before Phase 1 ships

Confirm Remotion license eligibility for the channel's intended use (including monetization): https://www.remotion.dev/docs/license
