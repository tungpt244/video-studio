# GitHub Copilot Instructions — Video Studio

This repository is a cross-platform programmatic video studio (**Remotion 4 + React 19 + TypeScript + Zod**, managed with **`npm`**).

Always read and follow:
- [`.agents/skills/video-producer/SKILL.md`](../.agents/skills/video-producer/SKILL.md) (primary workflow: Setup → Grill & Script → Validate & Preview → Draft/Final Render → Manage/Clear)
- [`.agents/skills/video-producer/references/motion-craft.md`](../.agents/skills/video-producer/references/motion-craft.md) (visual & motion quality standards)
- [`README.md`](../README.md) (CLI commands & model-agnostic agent routing plan)

## Core Guardrails
- **Package manager:** Always use `npm` with `--` before script arguments (`npm run <script> -- <args>`). Never suggest `pnpm`.
- **Mandatory Grill Gate:** Confirm aspect ratio (`16:9`, `9:16`, `1:1`, `4:5`), theme (`clean-light`, `dark-tech`, `editorial-warm`, `cinema`), voice/language, caption style, and scene outline before running `npm run new`.
- **Mandatory Verification:** Run `npm run typecheck`, `npm run validate -- <slug>`, and `npm run preview:frames -- <slug>` before rendering video.
- **Draft-First Policy:** Default to `npm run render:video -- <slug>` (`720p · 30fps`). Run `npm run render:final -- <slug>` (`1080p · 60fps`) only after user approval.
- **Remotion Code Standards:**
  - Use `useSceneDuration()` from `src/core/SceneContext.tsx` inside scenes/primitives (never `useVideoConfig().durationInFrames`).
  - Wrap new scenes in `SceneFrame` (`src/primitives/SceneFrame.tsx`) and read viewport metrics via `useViewportLayout()`.
  - Use `resolveAssetSrc()`, `withAlpha()`, `getContrastTextColor()`, and `THEME_PALETTES[theme]` (no raw `staticFile()`, no hex alpha string concatenation, no hardcoded dark/light colors or hardcoded Vietnamese UI labels).
  - Keep all animations time-based (`frame / fps`); avoid CSS animations, Three.js `useFrame()`, and color emojis.
