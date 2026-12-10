---
name: video-producer
description: End-to-end Remotion video studio for any topic, aspect ratio (16:9, 9:16, 1:1, 4:5), and format — 2D/UI explainers, product demos, 3D .glb showcases, and AI-matted real-footage edits.
---

# Video Producer (Unified Multi-Format Studio)

Use this skill whenever the user asks to set up, plan, script, validate, clean up, customize, or render a video from a topic, `.md` document, 3D `.glb` model, or real video clip in this workspace.

## Studio Architecture (Clean Base Kit)

- **Package Manager:** Standard **`npm`** (`>= 10`, Node.js `>= 20`). Always pass arguments/flags after `--`, e.g. `npm run new -- my-demo --aspect=16:9`.
- **Cross-Platform:** Runs natively on **Windows (PowerShell / CMD), macOS, Linux, and WSL2** (`scripts/lib/exec.ts` invokes local Node/Remotion/Python binaries directly with `shell: false`).
- **Shared Assets (`public/assets/`):**
  - `public/assets/bgm/`: Procedural / custom background music (`bgm-tech.wav`, `bgm-cosmos.wav`)
  - `public/assets/sfx/`: Sound effects (`whoosh.wav`, `pop.wav`, `click.wav`, `chime.wav`)
  - `public/assets/brand/`: Logos, watermarks, avatars
  - `public/assets/footage/`: Reusable B-roll / background video clips
- **Per-Project Workspace (`public/projects/<slug>/`):**
  - Starts clean in the base repository. Each video lives in `public/projects/<slug>/` (`storyboard.json`, `images/`, `audio/`, `videos/`, `models/`).
  - Trim large raw footage before placing into `public/` so Remotion bundling stays fast.
- **4-Layer Source (`src/`):**
  - `src/core/`: `constants.ts` (presets), `schema.ts` (Zod `storyboardSchema`), `types.ts` (`z.infer` single source of truth), `timing.ts` (`calculateTotalFrames`, `getEffectiveTransitionFrames`), `assets.ts` (`resolveAssetSrc`, `withAlpha`, `getContrastTextColor`), `SceneContext.tsx` (`useSceneDuration`, `useSceneContext`), `layout.ts` (`useViewportLayout`, semantic `THEME_PALETTES`, `ASPECT_DIMENSIONS`), `registry.tsx`, `StudioVideo.tsx`.
  - `src/projects.ts` & `src/Root.tsx`: safely registers projects via `registerSafe()` for live preview & Studio Props Panel editing at `http://localhost:3000`.
  - `src/primitives/`: `SceneFrame` (flex anti-overlap shell), `SceneHeader`, `Backdrop`, `Captions`, `ProgressBar`, `CameraRig`, `StaggerReveal`, `AnimatedPath`, `AnimatedCursor`, `BeforeAfterSlider`, `ComparisonTable`, `AmbientParticles`, `FpsHudOverlay`.
  - `src/scenes/`: Built-in JSON-driven scenes (`image`, `kinetic-text`, `flow-steps`, `split-compare`, `model-3d`, `video-cutout`).
  - `src/packs/`: Optional project-specific custom visual packs (`type: "custom"` + `packId` registered in `src/core/registry.tsx`).

Read `references/motion-craft.md` for Clean Light SaaS, 3D Clay, and anti-slideshow motion standards.

## Customization via `storyboard.json`

Configure any video without modifying core code:
- **Aspect Ratio:** `aspectPreset`: `"16:9"` (1920×1080), `"9:16"` (1080×1920), `"1:1"` (1080×1080), `"4:5"` (1080×1350), or explicit `width`/`height` + `fps` (`30` or `60`).
- **Theme:** `"clean-light"` | `"dark-tech"` | `"editorial-warm"` | `"cinema"` + `accentColor`.
- **Captions:** `captionStyle`: `"subtitle-bar"` | `"karaoke-pill"` | `"none"`.
- **Audio Provider:** `audioProvider`: `"edge-tts"` (free Azure Neural TTS via `uv` or `python`/`py -3` + `edge-tts>=7.3.0`, supports `--scene=<id>` & `.tts-cache.json`), `"openai"` (`OPENAI_API_KEY`), or `"custom"` (place local `audio/<scene.id>.mp3|wav` and run `npm run gen:tts -- <slug>`).
- **Per-Scene SFX:** `sfx: [{ "sound": "click" | "pop" | "chime" | "whoosh", "atMs": 1500, "volume": 0.22 }]` (`volume` accepts any number in `0..1`).
- **Built-in Scene Types & Localization Fields:**
  - `kinetic-text`: `badge`, `headline`, `subtext`, optional `imagePath`
  - `image`: `imagePath`, `kenBurns`, optional `hudType` (`fps-drop` | `fps-boost`) + `checklist`
  - `flow-steps`: `flowSteps`, optional `stepPrefix` (defaults to `"STEP"`, e.g. set `"BƯỚC"` for Vietnamese)
  - `split-compare`: `compareHeaders` (`{ criteria?, before, after }`), `compareRows`
  - `model-3d`: `model3d` (`modelPath`, `specChip`, `rotations`)
  - `video-cutout`: `videoCutout` (`videoPath`, `headlineTop`, `headlineBottom`, `exposure`, `contrast`, `saturation`)
  - `custom`: `packId` (must be registered in `src/core/registry.tsx` -> `CUSTOM_PACKS`) + optional `visualId`

## Pre-Production Grill & Confirmation Gate (MANDATORY)

Before creating `public/projects/<slug>/storyboard.json`, generating images, or running TTS for any new project, **ALWAYS** grill and confirm all unspecified choices with the user first. Group questions concisely into 1–2 turns and wait for explicit sign-off before scaffolding.

Confirm these 6 decision groups:
1. **Aspect Ratio, Platform & Duration:** `16:9` (YouTube/Demo), `9:16` (TikTok/Reels/Shorts), `1:1`, or `4:5`; target length (`short` 20–45s / `medium` 60–90s / `long` 2–3m).
2. **Visual & Animation Style:** `clean-light` SaaS/3D Clay, `dark-tech`, `editorial-warm`, `cinema`, or a custom visual pack (`src/packs/<slug>/`).
3. **Language, Voice, Tone & Audio:** Language (`vi` / `en` / other), voice (`vi-VN-NamMinhNeural`, `vi-VN-HoaiMyNeural`, `en-US-AndrewNeural`, `custom`, or silent), reading rate (`+0%` / `+8%` / `+12%`), script tone, BGM/SFX.
4. **Caption Style:** `subtitle-bar` (recommended for 16:9 explainers), `karaoke-pill` (recommended for 9:16 Shorts), or `none`.
5. **Assets & Content Scope:** Source doc/topic, sections to include/exclude, illustrations / real footage / `.glb` models.
6. **Brief Sign-off:** Show a concise 1-table summary of the locked config + scene outline; proceed only after explicit confirmation.

## End-to-End Workflows

### Flow A: First-Time Setup & Health Check
```bash
npm install
npm run doctor
```
`npm run doctor` verifies Node `>= 20`, npm `>= 10`, Remotion CLI, FFmpeg, Edge TTS (`uv` / Python `>= 3.10` + `edge-tts >= 7.3.0`), and auto-generates missing shared WAV assets under `public/assets/{bgm,sfx}/`.

### Flow B: Create & Render a Video (6 Steps)
1. **Grill & Confirm Brief (MANDATORY):** Lock slug, aspect ratio, theme, voice, captions, and scene outline.
2. **Scaffold & Author `storyboard.json`:**
   - `npm run new -- <slug> --aspect=16:9 --theme=clean-light --lang=vi` (or `--lang=en`)
   - Edit `public/projects/<slug>/storyboard.json`.
   - When bespoke diagrams/UI mockups are needed, create a pack in `src/packs/<slug>/` and register it in `src/core/registry.tsx` (`CUSTOM_PACKS`).
3. **Prepare Visual Assets (if needed):**
   - **Illustrations:** Place clean, zero-text visuals under `public/projects/<slug>/images/` or build vector/3D Clay TSX components.
   - **Real Video Matting:** `npm run matte:video -- <input.mp4> public/projects/<slug>/videos/cutout.webm --duration=5 --fps=24 --scale=360:640`
   - **3D Models:** Place `.glb` files under `public/projects/<slug>/models/`.
4. **Synthesize / Sync Audio:**
   - Full project: `npm run gen:tts -- <slug>`
   - Single edited scene: `npm run gen:tts -- <slug> --scene=<scene-id>`
5. **Typecheck, Validate & Visual QA (MANDATORY before rendering):**
   - `npm run typecheck`
   - `npm run validate -- <slug>`
   - `npm run preview:frames -- <slug>` and visually inspect rendered PNGs in `out/<slug>-preview/`.
6. **Render Draft First (MANDATORY Policy) -> Final Only After Approval:**
   - **Draft (`720p · 30fps`, DEFAULT):** `npm run render:video -- <slug>` → `out/<slug>-draft.mp4` (or live preview with `npm run studio` at `http://localhost:3000`).
   - **Final (`1080p · 60fps`):** **ONLY** after explicit user approval → `npm run render:final -- <slug>` → `out/<slug>.mp4`.

### Flow C: Manage, Validate & Clear Projects
- List all projects and registration status: `npm run list`
- Validate registered projects (or all folders): `npm run validate` / `npm run validate -- --all`
- Remove a finished/scratch project (unregisters from `src/projects.ts` + deletes `public/projects/<slug>/`): `npm run remove -- <slug>` (pass `--keep-files` to unregister only)
- Clear rendered MP4s and preview PNGs in `out/`: `npm run clean` (or `npm run clean -- <slug>`)

## Code & Motion Quality Rules

- **Use `useSceneDuration()`:** Never read `useVideoConfig().durationInFrames` inside scenes or per-scene primitives (that returns total video duration). Import `useSceneDuration()` from `src/core/SceneContext.tsx`.
- **Use `SceneFrame` for layout safety:** Wrap new scenes in `src/primitives/SceneFrame.tsx` so multi-line headlines never collide with stage visuals and caption reserve adapts automatically when `captionStyle === 'none'`.
- **Use core helpers:** Always use `resolveAssetSrc()` (never raw `staticFile()`), `withAlpha()` (never `${accentColor}1E` hex string concat), `getContrastTextColor()`, and semantic tokens from `THEME_PALETTES[theme]`.
- **Time-based animations only:** Drive every motion with `useCurrentFrame()` and `frame / fps` (or `ms`). Never use CSS `transition`/`animation`, Three.js `useFrame()`, or color emojis in Linux Chromium renders (use `lucide-react` or inline SVG).
- **Responsive by default:** Always use `useViewportLayout()` inside new scenes/primitives so they adapt across `16:9`, `9:16`, `1:1`, and `4:5`.
