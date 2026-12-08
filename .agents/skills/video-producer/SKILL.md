---
name: video-producer
description: End-to-end Remotion video studio for any topic, aspect ratio (16:9, 9:16, 1:1, 4:5), and format — 2D/UI explainers, product demos, 3D .glb showcases, and AI-matted real-footage edits.
---

# Video Producer (Unified Multi-Format Studio)

Use this skill whenever the user asks to plan, script, customize, or render a video from a topic, `.md` document, 3D `.glb` model, or real video clip in this workspace.

## Studio Architecture

- **Package manager:** `pnpm` (run all commands from the repository root)
- **Shared Assets (`public/assets/`):**
  - `public/assets/bgm/`: Shared background music (`bgm-tech.wav`, `bgm-cosmos.wav`, custom tracks)
  - `public/assets/sfx/`: Shared sound effects (`whoosh.wav`, `pop.wav`, `click.wav`, `chime.wav`)
  - `public/assets/brand/`: Logos, watermarks, avatars
  - `public/assets/footage/`: Reusable B-roll / background video clips
- **Per-Project Assets (`public/projects/<slug>/`):**
  - `storyboard.json`, `images/`, `audio/`, `videos/` (trimmed/matted clips), `models/` (3D `.glb` files)
  - Trim large raw footage before placing into `public/` so Remotion bundling stays fast.
- **Clean 4-Layer Source (`src/`):**
  - `src/core/`: `types.ts`, `schema.ts` (Zod `storyboardSchema` for Remotion Studio Props Panel), `layout.ts` (`useViewportLayout()`, `THEME_PALETTES`, `ASPECT_DIMENSIONS`), `registry.tsx`, `StudioVideo.tsx`
  - `src/projects.ts` & `src/Root.tsx`: registers all `Projects` for live preview & manual UI editing at `http://localhost:3000`
  - `src/primitives/`: `Backdrop`, `SceneHeader`, `Captions`, `ProgressBar`, `AnimatedCursor`, `BeforeAfterSlider`, `ComparisonTable`, `CameraRig`, `StaggerReveal`, `AnimatedPath`
  - `src/scenes/`: Built-in JSON-driven scenes (`image`, `kinetic-text`, `flow-steps`, `split-compare`, `model-3d`, `video-cutout`)
  - `src/packs/`: Project-specific custom visual packs (`webview/`, `cosmos/`, `react-tree/`)

Read `references/motion-craft.md` for Clean Light SaaS, 3D Clay, and anti-slideshow motion standards.

## Customization via `storyboard.json`

Configure any video without touching core code:
- **Aspect Ratio:** `aspectPreset`: `"16:9"` (1920×1080), `"9:16"` (1080×1920), `"1:1"` (1080×1080), `"4:5"` (1080×1350), or explicit `width`/`height` + `fps` (`30` or `60`).
- **Theme:** `"dark-tech"` | `"clean-light"` | `"editorial-warm"` | `"cinema"` + `accentColor`.
- **Captions:** `captionStyle`: `"karaoke-pill"` | `"subtitle-bar"` | `"none"`.
- **Audio Provider:** `audioProvider`: `"edge-tts"` (free `vi-VN-NamMinhNeural` / `vi-VN-HoaiMyNeural`, supports `--scene=<id>` & `.tts-cache.json`), `"openai"` (if `OPENAI_API_KEY` set), or `"custom"` (place local `audio/<scene.id>.mp3|wav` and run `pnpm gen:tts <slug>`).
- **Per-Scene SFX:** `sfx: [{ "sound": "click" | "pop" | "chime" | "whoosh", "atMs": 1500, "volume": 0.25 }]` (`volume` must be a multiple of `0.05`).
- **Built-in Scene Types:** `image`, `kinetic-text`, `flow-steps` (`flowSteps`), `split-compare` (`compareHeaders`, `compareRows`), `model-3d` (`model3d`), `video-cutout` (`videoCutout`), or `custom` (`packId` registered in `src/core/registry.tsx`).

## Pre-Production Grill & Confirmation Gate (MANDATORY)

Before creating `public/projects/<slug>/storyboard.json`, generating images, or running TTS for any new project, **ALWAYS** grill and confirm all unspecified choices with the user first. Group questions concisely into 1–2 turns and wait for explicit sign-off before scaffolding.

Confirm these 6 decision groups:
1. **Aspect Ratio, Platform & Duration:** `16:9` (YouTube/Demo), `9:16` (TikTok/Reels/Shorts), `1:1`, or `4:5`; target length (`short` 20–45s / `medium` 60–90s / `long` 2–3m).
2. **Visual & Animation Style** (`<topic>-<style>` slugs): `tech-explainer` (`clean-light` or `dark-tech`), `meme-fun`, `pixel-game`, `editorial-vox`, `hand-drawn`, `3d-or-footage`, or custom.
3. **Voice, Tone & Audio:** Voice (`vi-VN-NamMinhNeural`, `vi-VN-HoaiMyNeural`, `custom`, or silent), reading rate (`+5%` / `+8%` / `+12%`), script tone, BGM/SFX.
4. **Caption Style:** `subtitle-bar` (recommended for 16:9 explainers), `karaoke-pill` (recommended for 9:16 Shorts), or `none`.
5. **Assets & Content Scope:** Source doc/topic, sections to include/exclude, illustrations / real footage / `.glb` models.
6. **Brief Sign-off:** Show a concise 1-table summary of the locked config + scene outline; proceed only after explicit confirmation.

## 6-Step Production Workflow

1. **Grill & Confirm Brief (MANDATORY):** Lock slug, style, voice, captions, and scene outline.
2. **Scaffold & Write `storyboard.json`:**
   - Run `pnpm new <slug> --aspect=16:9 --theme=clean-light` or edit `public/projects/<slug>/storyboard.json` directly.
   - Add a custom pack under `src/packs/<slug>/` + register in `src/core/registry.tsx` when bespoke animations/mockups are needed.
3. **Prepare Visual Assets:**
   - **Illustrations:** Generate clean, zero-text illustrations under `public/projects/<slug>/images/` or build animated 3D Clay SVG/CSS scenes.
   - **Real Video Matting (if needed):** `pnpm matte:video <input.mp4> public/projects/<slug>/cutout.webm --duration=5 --fps=24 --scale=360:640`.
   - **3D Models (if needed):** Place `.glb` under `public/projects/<slug>/models/`.
4. **Synthesize / Measure Audio:**
   - Full project: `pnpm gen:tts <slug>`
   - Single edited scene: `pnpm gen:tts <slug> --scene=<scene-id>`
5. **Typecheck & Visual QA (MANDATORY before rendering):**
   - `pnpm typecheck`
   - `pnpm preview:frames <slug>` and inspect rendered PNGs in `out/<slug>-preview/`.
6. **Render Draft First (MANDATORY Policy) -> Final Only After Approval:**
   - **Draft (`720p · 30fps`, DEFAULT):** `pnpm render:video <slug>` → `out/<slug>-draft.mp4` (or `pnpm studio` at `http://localhost:3000`).
   - **Final (`1080p · 60fps`):** **ONLY** after explicit user approval → `pnpm render:final <slug>` → `out/<slug>.mp4`.

## Quality Rules

- Never use CSS `transition`/`animation` or Three.js `useFrame()`; drive every motion with `useCurrentFrame()` and time in seconds (`frame / fps`).
- Pass `scene.durationInFrames` (`sceneDurationSec`) into per-scene animations—never use `useVideoConfig().durationInFrames` inside `<TransitionSeries.Sequence>`.
- Avoid color emojis in Linux Chromium renders; use `lucide-react` or inline SVG.
- Always use `useViewportLayout()` inside new scenes/primitives so they adapt across `16:9`, `9:16`, `1:1`, and `4:5`.
