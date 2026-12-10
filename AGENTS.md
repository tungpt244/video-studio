# Video Studio — AI Agent Guide

Before creating, editing, or rendering any video in this repository, read:
1. [`.agents/skills/video-producer/SKILL.md`](.agents/skills/video-producer/SKILL.md) — complete end-to-end setup, scripting, management, and rendering workflow.
2. [`.agents/skills/video-producer/references/motion-craft.md`](.agents/skills/video-producer/references/motion-craft.md) — motion quality and Clean Light SaaS / 3D Clay standards.
3. [`README.md`](README.md) — CLI reference and model-agnostic capability-tier routing plan.

## Non-Negotiable Rules

1. **Use `npm` (not `pnpm`):** Pass script arguments after `--` (e.g., `npm run new -- my-video --aspect=16:9 --theme=clean-light`). Works identically on Windows, macOS, Linux, and WSL2.
2. **Pre-Production Grill Gate:** Before scaffolding a new project, confirm aspect ratio, duration, visual theme/style, language/voice, caption style, and scene outline with the user.
3. **Validation & Visual QA Gate:** Before rendering MP4s, always run `npm run typecheck`, `npm run validate -- <slug>`, and `npm run preview:frames -- <slug>`, and visually inspect the rendered PNGs in `out/<slug>-preview/`.
4. **Draft-First Render Policy:** Always render `npm run render:video -- <slug>` (`720p · 30fps`) first. Only run `npm run render:final -- <slug>` (`1080p · 60fps`) after explicit user approval.
5. **Scene & Motion Architecture:**
   - Call `useSceneDuration()` from `src/core/SceneContext.tsx` (never `useVideoConfig().durationInFrames` inside scenes or per-scene primitives).
   - Wrap scenes in `src/primitives/SceneFrame.tsx` so headlines, stage, and captions never overlap.
   - Use `resolveAssetSrc()`, `withAlpha()`, `getContrastTextColor()`, and semantic `THEME_PALETTES[theme]` tokens (never raw `staticFile()` or `${accentColor}1E` hex concat).
   - Drive all animations by seconds (`frame / fps`). Never use CSS transitions/animations, R3F `useFrame()`, or color emojis.
6. **Workspace Hygiene:** Use `npm run list`, `npm run clean`, and `npm run remove -- <slug>` to manage or clear projects cleanly. Do not commit generated MP4s, preview PNGs, or temporary test projects.
