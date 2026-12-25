# Voice generation script — Claude Opus 5.6 & Sonnet 5.6 (60 s)

TTS-ready copy of the voiceover for `docs/video-scrip.md` and the storyboard in `docs/video-design-claude-5-6.md`. No captions are rendered in the video; the creator adds captions in their editor.

## Recommended Voice Forge settings

| Setting | Value | Why |
| --- | --- | --- |
| `voice_id` | `am_michael` | Deep, confident US male — closest match to the script's launch-explainer tone. |
| `format` | `wav` | 24 kHz WAV from the Visual Forge import pipeline. |
| `speed` | `1.3` | Measured from the Karasuno demo takes: `am_michael` @1.3 reads ~169 wpm, so this 155-word script runs ~55 s of speech — leaving ~5 s for the loop hold. |
| `mode` | `async` for the full take, `sync` per block | Full script is 948 characters; the sync endpoint is capped at 800 characters. Each block below is under 200 characters. |

Alternates: `am_onyx` (deep, authoritative), `am_adam` (standard narrator), `am_liam` (younger/light — the Karasuno reel voice), `af_heart` (warm female narrator).

Pace calibration from the existing demo WAVs (`am_michael` at speed 1.3): 42 words in 14.925 s = **~169 wpm**. At speed 1.0 the same voice is roughly **~130 wpm**, so the full script would run ~72 s and no longer fit 60 s.

**Timing note:** generating the 8 blocks separately lets you place each at its exact storyboard time; generate with no leading silence and trim trailing silence. If you generate one continuous take for the cleanest read, cut it at the sentence boundaries using the times in the table.

---

## Full script (single take — paste into async mode)

```text
Anthropic just dropped Claude Opus 5.6 and Sonnet 5.6—and Claude can now build actual 3D-printable objects from a prompt. Here's what actually matters if you write code. Both models are rolling out across Claude apps, the API, and Claude Code with a serious jump in coding performance. Even better? You now get adjustable effort levels—so you can dial down compute for quick edits, or crank it up when you're debugging a nightmare architecture. But the wildest addition is 3D Builds. Instead of just spitting out flat UI widgets, Claude artifacts can now generate full 3D models tailored for 3D printing and physical construction workflows. Think brackets, enclosures, and structural layouts you can inspect right in the browser. Between the two, Sonnet 5.6 is the fast daily driver for most workflows, while Opus 5.6 handles the heavy lifting. Are you testing these in Claude Code first, or trying out 3D Builds? Drop it in the comments—because...
```

948 characters · 155 words · ~55.1 s estimated speech at speed 1.3 (`am_michael`).

---

## Segment blocks for generation and timing

| Block | Storyboard beat | Target start | Words | Chars | Est. @1.3 |
| --- | --- | --- | --- | --- | --- |
| A | Hook (terminal → hero → rotating 3D) | 0.0 s | 19 | 121 | 6.8 s |
| B1 | Core — Claude Code diff + rollout | 6.4 s | 28 | 163 | 10.0 s |
| B2 | Core — Effort slider Low → High | ~16.4 s | 26 | 158 | 9.2 s |
| C1 | 3D Builds reveal + flat → 3D flip | 24.0 s | 31 | 195 | 11.0 s |
| C2 | 3D Builds — brackets / enclosures / layouts | ~35.0 s | 13 | 88 | 4.6 s |
| D | Verdict / talking head | 38.8 s | 20 | 114 | 7.1 s |
| E1 | CTA — A/B choice cards | 46.0 s | 13 | 68 | 4.6 s |
| E2 | CTA — comments + "because..." | ~50.6 s | 5 | 34 | 1.8 s |

Estimated speech total: **55.1 s**. With 0.25–0.35 s gaps between blocks, speech ends around **57–58 s**, leaving the last ~2 s for the loop-shrink beat and seamless restart; for a 60.0 s cut, plan the "because..." tail to land near 54.6 s and hold the rotating artifact until 59.2 s. Conform final scene boundaries to the measured WAV.

### A — Hook (0.0 s)

```text
Anthropic just dropped Claude Opus 5.6 and Sonnet 5.6—and Claude can now build actual 3D-printable objects from a prompt.
```

### B1 — Core upgrade, part 1 (6.4 s)

```text
Here's what actually matters if you write code. Both models are rolling out across Claude apps, the API, and Claude Code with a serious jump in coding performance.
```

### B2 — Core upgrade, part 2 (Effort)

```text
Even better? You now get adjustable effort levels—so you can dial down compute for quick edits, or crank it up when you're debugging a nightmare architecture.
```

### C1 — 3D Builds, part 1

```text
But the wildest addition is 3D Builds. Instead of just spitting out flat UI widgets, Claude artifacts can now generate full 3D models tailored for 3D printing and physical construction workflows.
```

### C2 — 3D Builds, part 2

```text
Think brackets, enclosures, and structural layouts you can inspect right in the browser.
```

### D — Verdict (38.8 s)

```text
Between the two, Sonnet 5.6 is the fast daily driver for most workflows, while Opus 5.6 handles the heavy lifting.
```

### E1 — CTA, part 1 (46.0 s)

```text
Are you testing these in Claude Code first, or trying out 3D Builds?
```

### E2 — CTA, part 2

```text
Drop it in the comments—because...
```

`because...` is meant to trail off and loop directly into the opening "Anthropic just dropped..." of block A. Keep at least 80 ms of tail silence on E2 so the cut doesn't click; do not fade the final word out early.

---

## Pronunciation / TTS-safety swaps

If the generated take misreads any of these, substitute the spelled-out version and regenerate only that block:

| Written | TTS-safe form |
| --- | --- |
| `5.6` (if read "five dot six" or "five six") | `five point six` → e.g. `Claude Opus five point six and Sonnet five point six` |
| `3D` / `3D-printable` (if read oddly) | `three-D` / `three-D printable` |
| `API` (if read as a word) | `A. P. I.` |
| `UI` (if read as "oo-ee") | `U. I.` |
| `Claude` (if mispronounced) | `Clawd` |
| `Anthropic` (if emphasis is off) | `an-THROP-ik` (usually already correct) |

Do not change wording beyond pronunciation; the script is timed to the storyboard beats.

## Commands (when ready to generate)

```bash
# Per-block synchronous WAV (each block is well under the 800-character limit)
curl -X POST http://127.0.0.1:8080/api/v1/tts \
  -H 'content-type: application/json' \
  -d '{"voice_id":"am_michael","text":"Anthropic just dropped Claude Opus 5.6 and Sonnet 5.6—and Claude can now build actual 3D-printable objects from a prompt.","format":"wav","mode":"sync","params":{"speed":1.3}}' \
  --output vo-a-hook.wav
```

For the single full take, use `"mode":"async"` with the full-script text (over 800 characters), then download from `audio_url`. Once a take is selected, copy the WAVs into `visuals/public/media/claude-5-6/voice/` and (after the video scenes exist) import the master with `npm run project:import` in `visuals/`.
