# Video design — Claude Opus 5.6 & Sonnet 5.6 (1-minute launch explainer)

Status: **design draft only** — no Remotion scenes, manifest, or scripts started.  
Source script: `docs/video-scrip.md`  
Downloaded assets: `visuals/public/media/claude-5-6/` (see `SOURCES.md` in that folder).

---

## 1. Brief and constraints

- **Format:** 1920×1080 (16:9), 30 fps, target **60.0 s / 1800 frames**, H.264 `yuv420p` + AAC (same output profile as the Visual Forge workspace).
- **No baked-in captions.** The creator will edit the final video and add subtitles/captions in their editor. The animation delivers clean plates with:
  - no subtitle track, no transcript overlay, and no manifest caption cues;
  - a **caption-safe lane** kept clear at the bottom of every shot (see §4).
  - Short, designed **kinetic callouts** from the script (for example "Effort", "Heavy Reasoning", "Daily Driver") are allowed as motion graphics; full spoken lines are never rendered on screen.
- **Talking-head footage is the creator's own medium close-up.** No stock person is used. The Verdict shot is designed around a rounded host window; a labeled placeholder can be used until the clip is supplied.
- **Voiceover:** scratch VO can be generated in Voice Forge at the normal 1.3× pace (deep/confident `am_michael` is a good temp match); final VO can be the creator's own recording or a chosen Voice Forge voice. Music + light UI/whoosh SFX are planned but not created yet.
- **Rights:** the core visuals are official Anthropic/Claude launch media used for news/commentary. The optional 3D-printer B-roll is CC BY 2.0 and needs attribution if published. See `visuals/public/media/claude-5-6/SOURCES.md`.

---

## 2. Creative direction: "Claude Editorial Lab"

A warm, editorial tech-explainer look: Claude cream paper, deep ink, clay/coral accents, hairline grids and floating 3D cards. It deliberately **does not reuse the Karasuno/Anton look** from the earlier Visual Forge demo; it feels like a Claude launch film rather than an anime hype reel.

### Palette

| Role | Color | Use |
| --- | --- | --- |
| Ink | `#141413` | Hook, 3D Builds reveal, loop background |
| Claude paper | `#F0EEE6` | Core upgrade, cards, chat panels |
| Soft white | `#FAF9F5` | UI card surfaces, text on dark |
| Claude coral / clay | `#D97757` | Primary accent, cursor, slider, callouts |
| Deep clay | `#B85C3E` | Secondary accent, gradient shadows |
| Opus green | `#5E7D68` | Opus card, pulled from the hero image's beetle side |
| Sonnet blue | `#3F7FC4` | Sonnet card, pulled from the hero image's leaf side |
| Warm gray | `#6B675F` | Secondary UI text and hairlines |

### Typography

- **Display / headlines:** *Instrument Serif* (OFL) to echo Claude's editorial serif title cards; fallback Georgia.
- **UI / labels:** *Inter* (OFL) for clean modern interface copy.
- **Technical / terminal:** *JetBrains Mono* (already bundled in `visuals/public/fonts/`).
- Note: the existing Karasuno fonts (Anton / Barlow Condensed) are intentionally not used for this video. Instrument Serif + Inter should be downloaded as local WOFF2 with OFL licenses in the build phase.

### Motion language

- Smooth, editorial ease curves; 8–14 frame enters, no frantic bouncing.
- Fast 4–6 frame whip/flash transitions only at the Hook and CTA to match the punchy narration.
- Cards tilt in subtle 3D perspective; parallax background grid; gentle slow push-ins on stills (Ken Burns restrained to 1.00 → 1.06).
- Terminal typing, diff lines, slider ratchet ticks and card flips provide the energy; no neon/gamer glow.
- Subtle paper grain or 1 px grid over cream scenes.

---

## 3. Timing: re-based for the real 155-word script

The script is **155 words** (not ~145), and its section timecodes do not fit the word counts: the Hook alone is 19 words, while the Core section is 54 words in 14 seconds. Treat the script's section timecodes as intent, not fixed cuts.

At Voice Forge's normal **1.3×** pace the take runs about 180–195 wpm: 155 words ≈ **48–52 s of speech**, plus pauses and the loop hold ≈ **60 s total**. A natural human read at 150–165 wpm will run about **63–68 s**; either accept ~64–66 s, trim 10–12 words, or use a slightly faster read.

Target 60.0 s beat map used below:

| Segment | Target time | Frames @30fps | Words | Speech window |
| --- | --- | --- | --- | --- |
| A — Hook | 0.0–6.4 s | 0–192 | 19 | 0.30–6.25 s |
| B — Core upgrade | 6.4–24.0 s | 192–720 | 54 | 6.75–23.55 s |
| C — 3D Builds | 24.0–38.8 s | 720–1164 | 44 | 24.25–38.45 s |
| D — Verdict | 38.8–46.0 s | 1164–1380 | 20 | 39.10–45.35 s |
| E — CTA + loop | 46.0–60.0 s | 1380–1800 | 18 | 46.25–54.60 s, loop hold to 60.0 s |

Final scene boundaries should be conformed to the measured VO file once recorded/generated. Leave breathing room between sections rather than clipping words.

---

## 4. Caption-safe layout (no captions in the render)

- Canvas: 1920×1080. Safe margins: 72 px left/right, 64 px top.
- **Caption lane:** y ≈ **856–1060 px** (bottom ~205 px) stays free of essential graphics, text, faces, and call-to-action arrows in every shot. Editor-added captions can sit there on a clean dark or cream background.
- All main content lives in **y 96–832 px**.
- Leave 80–120 px of negative space around text blocks so editor-added captions/zoom punches do not collide.
- Backgrounds in the lane are intentionally uniform: ink on dark scenes, Claude paper on light scenes; no busy detail behind where captions will go.
- Kinetic labels are short words/phrases, not transcribed narration. No caption styling (no speaker names, no subtitle boxes, no lower-third sentence bars).

---

## 5. Storyboard

### A. Hook — 0.0–6.4 s (frames 0–192)

VO: *"Anthropic just dropped Claude Opus 5.6 and Sonnet 5.6—and Claude can now build actual 3D-printable objects from a prompt."*

| Shot | Time | Visual (assets) | Motion / on-screen labels | Transitions & sound |
| --- | --- | --- | --- | --- |
| **A1 — Cold open terminal** | 0.0–1.2 s | Deep ink background. A single clean terminal/prompt window (built in-scene, not a stock screenshot): Claude spark + `claude` prompt on the left, coral cursor. Typing: `claude "design a wall-mounted LED display case..."` | Fast 1.05 → 1.00 scale settle. Top-left small editorial dateline: `ANTHROPIC // DEC 21 2026`. Blinking coral cursor at 0.5 s. | Hard start on muted music hit; keyboard ticks. |
| **A2 — Model title card** | 1.2–3.0 s | Official split hero image `claude-opus-sonnet-5-6-hero.jpg` fills the frame: green beetle Opus half on the left, blue leaf Sonnet half on the right. | 6-frame coral wipe reveals the hero card with slight upward settle and 1.04 → 1.00 push. Thin coral line draws down the split. The names are already in the image; no extra caption text. | Quick splash cut; low sub thump on "Opus 5.6" / "Sonnet 5.6". |
| **A3 — Rotating 3D object** | 3.0–6.4 s | Official 3D editor clip `claude-3d-builds-unicorn-demo.mp4` (0.0–3.4 s): the winged unicorn rotates on the editor grid. | Slow 1.12 → 1.00 crop/zoom onto the model. Coral pill `PROMPT → 3D MODEL` slides in at upper-left around 3.4 s; small outline chip `STL · 3MF · STEP` slides in near upper-right around 4.6 s. Both stay above the caption lane. | 4-frame whip-pan right into Core. Whoosh + pop. |

**Hook design note:** the title image arrives before the terminal finishes, so the first 6 seconds feel like a launch trailer: terminal → model names → spinning 3D result.

---

### B. Core upgrade — 6.4–24.0 s (frames 192–720)

VO: *"Here's what actually matters if you write code. Both models are rolling out across Claude apps, the API, and Claude Code with a serious jump in coding performance. Even better? You now get adjustable effort levels—so you can dial down compute for quick edits, or crank it up when you're debugging a nightmare architecture."*

| Shot | Time | Visual (assets) | Motion / on-screen labels | Transitions & sound |
| --- | --- | --- | --- | --- |
| **B1 — Refactor terminal** | 6.4–9.4 s | Claude paper background with faint grid. Large clean terminal window left/center (x 84–1240, y 110–820) with three file tabs (`session.ts`, `route.ts`, `retry.ts`) and an animated multi-file diff; coral deleted lines, green added lines, test runner ending `✓ 42 passed`. Official `claude-code-wordmark.jpg` appears briefly top-left as a brand chip. | Terminal lines stream in; diff hunks slide in from the right. Small headline above/beside terminal in Instrument Serif: `Code, upgraded.`; below it a compact rising spark-line card `CODING PERFORMANCE` (no invented numbers). | Hard-ish whip cut settles into cream. Typing + soft UI clicks. |
| **B2 — Rollout chips** | 9.4–14.3 s | Same terminal, shifted slightly left. Right column (x 1290–1820, y 150–760) stacks three rollout cards with icons: `Claude apps`, `API`, `Claude Code`. | Chips pop in sequentially on the VO: Claude apps (~9.9 s), API (~11.0 s), Claude Code (~11.9 s). Each lights coral, then leaves a soft check/glow. Terminal scrolls a benchmark-style "tests green" burst at ~13.0 s; a subtle scale pulse in the terminal. | Continuous shot; no cut. Chime ticks per chip. |
| **B3 — Effort slider** | 14.3–24.0 s | Terminal remains left; a tactile **EFFORT** panel takes the right third (x 1210–1840, y 150–800): big serif word `Effort`, horizontal rail with stops `LOW · MEDIUM · HIGH`, large draggable knob. Small tag cards `QUICK EDITS` and `HEAVY DEBUGGING` sit above the rail ends. | 14.8–17.2 s: knob moves **down** from Medium to Low with ratchet ticks; terminal switches to a tiny quick-edit diff and finishes instantly (`✓ quick edit`). 17.4–20.0 s: knob cranks **Low → High**, coral fill sweeps to the right; at High a "nightmare architecture" module graph unfolds behind/above the terminal (tangled nodes/lines in muted gray/coral), then resolves into a clean tree. 20.0–23.6 s: `✓ architecture stabilized`; Effort stays pinned at High; camera pushes in 1.00 → 1.04. | Ratchet ticks, soft bass riser into High, then a clean "solved" ping. At 23.6–24.0 s the Effort knob snaps and a 6-frame flash/zoom-punch transitions to dark. |

**Caption lane:** all terminal/diff content ends by y 820; bottom strip stays clean Claude paper.

---

### C. 3D Builds — 24.0–38.8 s (frames 720–1164)

VO: *"But the wildest addition is 3D Builds. Instead of just spitting out flat UI widgets, Claude artifacts can now generate full 3D models tailored for 3D printing and physical construction workflows. Think brackets, enclosures, and structural layouts you can inspect right in your browser."*

| Shot | Time | Visual (assets) | Motion / on-screen labels | Transitions & sound |
| --- | --- | --- | --- | --- |
| **C1 — 3D Builds reveal** | 24.0–26.3 s | Deep ink background with coral grid perspective floor. Left: oversized Instrument Serif title `3D Builds` in soft white with a small coral chip `NOW IN BETA`. Right: official `claude-3d-builds-editor-unicorn.png` (or looping clip 0–5.76 s) inside a rounded light window, tilted slightly in 3D and floating. | Title lines rise in staggered; window enters from right/below with a spring tilt (rotateY 8° → 0°). Unicorn slowly rotates inside the window. | Pop + bass drop on "3D Builds". Match-cut into next shot. |
| **C2 — Flat → 3D flip** | 26.3–28.6 s | Left/center: three flat 2D artifact cards (dashboard chart, slide deck, table grid — native vector mockups in Claude cream/pastel). They fold toward the viewer edge-on and extrude into isometric 3D blocks forming a wireframe cube. Right: unicorn editor window stays live. | Three cards flip sequentially (6 frames each), then a coral wireframe cube rotates in and expands. Label `2D ARTIFACTS → 3D BUILDS`. | Card-whoosh ×3; light 3D pop. Ends on a 4-frame zoom into split screen. |
| **C3 — Prompt ↔ 3D split** | 28.6–33.0 s | Split screen on ink/paper: **Left 34%** = Claude paper chat panel (x 72–680, y 120–820) with rounded prompt bubble: *"Design a winged unicorn toy that walks and flaps its wings when pushed. Gears only — home 3D-printer friendly."* Below it three small progress rows: `PARTS`, `PHYSICS`, `PRINT CHECK`, each ticking to a coral check. **Right 60%** = official 3D editor clip (`unicorn-demo.mp4` 0.0–5.5 s, cropped inside a rounded window x 720–1848, y 120–820) with the unicorn rotating. | Prompt types on in two quick lines; checks appear at ~30.0, 30.8, 31.6 s. Editor window has a slow push and 1.5° parallax tilt. Three tiny coral pin markers appear on the model with micro-labels `gears`, `snap-fit`, `wheels` at 31.8–32.6 s. | Continuous clip; gentle UI ticks. No cut until 33.0 s. |
| **C4 — 3D printing / exploded views** | 33.0–36.3 s | Full-width Claude paper studio. Official `claude-3d-builds-led-case-views.png` (finished LED sign top, exploded view lower-left, stress test lower-right) enters as a tilted composite board. Optional 0.7 s flash insert: `broll-3d-printer-makerbot.jpg` or the physical prototype clip (`unicorn-demo.mp4` 24.68–27.6 s). | 33.0–33.9 s: camera pushes onto **finished LED sign**; label `FINISHED DESIGN`. 33.9–34.7 s: whip-pan/crop down to **exploded parts**; label `EXPLODED PARTS`. 34.7–35.6 s: pan right to **stress test**; label `STRESS TEST · 0.886 mm`. 35.6–36.2 s: quick 0.6 s flash insert of the physical unicorn prototype or 3D printer close-up with a `PRINT READY` chip; chips `STL` `3MF` `STEP` line up along the top-right. | Quick camera whooshes; soft servo/print SFX. |
| **C5 — Use-case tags** | 36.3–38.8 s | Back to the official 3D editor unicorn window centered-right on ink, slightly zoomed. Left/overlay: three bold feature tags appear in rhythm: `BRACKETS` (bracket stroke icon), `ENCLOSURES` (case outline icon), `STRUCTURAL LAYOUTS` (grid icon). Small serif line below: `Inspect it in your browser.` | Tags cascade top-to-bottom at 36.5, 37.2, 37.9 s with an underline sweep; icons draw in on stroke. Slow push toward the unicorn. At 38.4–38.8 s the frame splits down the middle into green/blue halves for the Verdict transition. | Three muted stamps + final whoosh/split. |

**Optional B-roll choice:** the official exploded/stress-test image already fulfils "exploded assembly view", so `broll-3d-printer-makerbot.jpg` is optional. If used, keep it to ~0.6–0.8 s and include "3D printer photo: Creative Tools / CC BY 2.0" in the description/credits.

---

### D. Verdict / talking head — 38.8–46.0 s (frames 1164–1380)

VO: *"Between the two, Sonnet 5.6 is the fast daily driver for most workflows, while Opus 5.6 handles the heavy lifting."*

| Shot | Time | Visual (assets) | Motion / on-screen labels | Transitions & sound |
| --- | --- | --- | --- | --- |
| **D1 — Host + model verdict cards** | 38.8–46.0 s | Background split by the official hero colors/textures: left sage/beetle-adjacent dark green, right blue leaf texture (crops from `claude-opus-sonnet-5-6-hero.jpg`). Center: rounded 620×700-ish window (x 650–1270, y 110–810) holding the creator's medium close-up talking-head footage with a thin clay border and soft shadow. Left card (x 84–580): `OPUS 5.6` + pill `HEAVY REASONING` on green-tinted glass. Right card (x 1340–1836): `SONNET 5.6` + pill `DAILY DRIVER` on blue-tinted glass. | Host window settles in by 39.0 s. Both side cards start dim/neutral. On "Sonnet 5.6 is the fast daily driver" (~39.6–41.6 s) the right card illuminates blue, its pill springs in and a small speed-line pulse runs along its top edge. On "while Opus 5.6 handles the heavy lifting" (~42.0–44.4 s) the left card illuminates green with a deeper, heavier settle and a subtle bass pulse. End 44.4–46.0 s with a slow 1.02 push-in on host/cards. | Bass pulse on Opus; airy chime on Sonnet. At 45.5–46.0 s both cards slide inward and fold into the CTA split cards. |

**Host clip guidance (when supplied):** medium close-up, eye line near the top third, subject centered, hands mostly below frame or cropped; 1920×1080 or higher; even key light; no captions/burned text. If the host clip is vertical or needs a cutout, fallback layout: host full-bleed on one side with gradient scrim and both cards stacked on the opposite side, still keeping the bottom caption lane clear.

**Placeholder until footage arrives:** a Claude-paper rounded window with a centered `HOST FOOTAGE` label and small "medium close-up" framing marks — clearly a placeholder, not a stock presenter.

---

### E. CTA and seamless loop — 46.0–60.0 s (frames 1380–1800)

VO: *"Are you testing these in Claude Code first, or trying out 3D Builds? Drop it in the comments—because..."*

| Shot | Time | Visual (assets) | Motion / on-screen labels | Transitions & sound |
| --- | --- | --- | --- | --- |
| **E1 — A/B choice cards** | 46.0–49.5 s | Ink background with warm paper split cards, angled like a choice screen. Left card (x 110–920, y 120–820): dark terminal-style panel with official `claude-code-wordmark.jpg` logo, label `TEST IN CLAUDE CODE`. Right card (x 1000–1810, y 120–820): Claude paper panel with official unicorn editor image/video loop, label `TRY 3D BUILDS`. Center small serif `OR` medallion. | Cards slide in from left/right with small 3D tilt, snap to rest. A coral highlight outline alternates: left pulse 46.8 s, right pulse 47.6 s, left pulse 48.2 s, right pulse 48.8 s — like a playful A/B cursor moving between options. | Two card whooshes; light mechanical click per highlight. |
| **E2 — Comment + "because..."** | 49.5–53.0 s | Both cards slide up to y 96–760 and slightly shrink. Below them (still above caption lane, y ~780–840) a clean coral pill/arrow: `DROP IT IN THE COMMENTS` with a comment-bubble icon. Center overlay on ink: giant Instrument Serif `because...` types out by 50.6 s; coral cursor blinks. | Cards lift/recede; comment pill springs in; `because...` types letter by letter. At 52.6–53.0 s a quick zoom-punch rotates into the full-screen editor. | Typing ticks; soft upward whoosh. |
| **E3 — 3D artifact hold** | 53.0–59.0 s | Full-screen official 3D editor clip `claude-3d-builds-unicorn-demo.mp4` (0.0–5.76 s, looping): the winged unicorn rotates smoothly on the grid, cropped tightly to a clean light canvas. Slow push-in to 1.03 with a gentle parallax. Bottom lane stays clean/uniform light or is covered by a soft ink gradient below y 880. | Keep graphics minimal: no text over the model. Let the rotation breathe and build anticipation for the loop. A small coral loop-ring icon with `FULL LOOP` or a tiny `3D BUILDS` label can sit top-left if desired (optional). | Music filters/sweeps up; subtle rotation whir. |
| **E4 — Loop seam** | 59.0–60.0 s | The editor grid/window shrinks in perspective and match-cuts back to Shot A1's terminal on ink: same terminal location, same prompt text at its start, same cursor blink phase as frame 0. | 8-frame ease-in shrink + coral flash at 59.2 s; terminal prompt resets; final frame (59.93–60.0) matches frame 0 geometry/background/cursor state so looping on YouTube or in an editor is seamless. | "because..." tail blends straight into the opening music hit / first VO word. |

---

## 6. Edit-friendly deliverables (planned, not built)

1. **Master** `out/claude-5-6-1min.mp4` — 1920×1080, 30 fps, 60.0 s, H.264 + AAC, VO + music + SFX baked.
2. **Clean visuals-only master** (no captions) for the creator's own edit/VO swap; same timing.
3. **Optional stems:** VO-only and music/SFX-only mix, if useful for editing.
4. **Cut markers** at the section boundaries above (0.0 / 6.4 / 24.0 / 38.8 / 46.0 / 53.0 / 59.0 s) so the creator can trim/reorder in their editor.

No final video code, manifest, or VO has been created in this pass.

---

## 7. Downloaded asset map

All files are in `visuals/public/media/claude-5-6/` (tracked; not ignored by `.gitignore`):

| Asset | Role in video |
| --- | --- |
| `claude-opus-sonnet-5-6-hero.jpg` | Hook title card (A2); green/blue texture crops for Verdict cards (D1) |
| `claude-3d-builds-unicorn-demo.mp4` | Rotating 3D artifact in Hook (A3), split screen (C3), physical prototype (C4), CTA loop (E3) |
| `claude-3d-builds-editor-unicorn.png` | High-res still for the 3D Builds title window (C1) and fallback for loop hold |
| `claude-3d-builds-led-case-views.png` | Finished sign / exploded parts / stress test sequence (C4) |
| `claude-code-wordmark.jpg` | Brand chip in Core (B1); Claude Code card in CTA (E1) |
| `claude-icon.svg` | Small Claude spark mark in terminal/UI accents |
| `claude-3d-builds-unicorn-rotate.jpg` | Static poster/fallback for the rotating artifact shot |
| `claude-3d-builds-build-it-ui.jpg` | Optional still for print-file / assembly-step callout |
| `claude-3d-builds-unicorn-physical.jpg` | Optional still for the physical prototype beat |
| `broll-3d-printer-makerbot.jpg` | Optional 0.6–0.8 s 3D-printer insert (CC BY 2.0 attribution required) |
| `SOURCES.md` | Full URLs, clip segment map, licenses and attribution notes |

---

## 8. Open decisions before building

1. **Talking-head footage:** confirm whether the creator supplies a 16:9 medium close-up clip (preferred) or a cutout/vertical clip, and whether a placeholder should be shown until then.
2. **Voice:** creator's own VO vs Voice Forge TTS; if TTS, pick the voice (temporary recommendation: `am_michael` at 1.3×). Actual VO duration will set final scene timings.
3. **Runtime tolerance:** keep strict 60.0 s with 1.3× TTS pacing, or allow 63–66 s for a natural human read without trimming words.
4. **Optional 3D-printer insert:** include `broll-3d-printer-makerbot.jpg` with attribution, or stay with only official Anthropic media (exploded/stress-test image + physical unicorn prototype).
5. **Template path:** build this as a dedicated Claude 5.6 project/composition (new manifest + scenes) while leaving the Karasuno `HypeReel`/`VoiceShort` demos and existing Voice Forge app untouched.
