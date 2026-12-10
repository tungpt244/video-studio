# Video Studio

Clean, cross-platform programmatic video studio base kit built with **Remotion 4 + React 19 + TypeScript + Zod** (`npm`), ready to clone on **Windows, macOS, Linux, and WSL2** and produce **16:9, 9:16, 1:1, and 4:5** explainers, UI product demos, 3D `.glb` showcases, and AI-matted real-footage edits from JSON storyboards.

Includes portable AI coding-agent instructions at [`.agents/skills/video-producer/SKILL.md`](.agents/skills/video-producer/SKILL.md), [`AGENTS.md`](AGENTS.md), and [`.github/copilot-instructions.md`](.github/copilot-instructions.md) (works out-of-the-box with GitHub Copilot, Antigravity, Claude Code, Cursor, and Codex).

## Features

- **Clean Base Kit:** Ships with zero demo bloat (`public/projects/` and `src/packs/` start empty), exact-pinned Remotion `4.0.548`, standard `npm` (no extra global package manager required), and full lifecycle CLI (`doctor`, `new`, `list`, `validate`, `remove`, `clean`).
- **Flexible Anti-Overlap Layout Engine:** `SceneFrame` flex shell (multi-line headlines never collide with stage or captions), `SceneContext` (`useSceneDuration()`), semantic `THEME_PALETTES` (`clean-light`, `dark-tech`, `editorial-warm`, `cinema`), WCAG contrast-checked pills (`getContrastTextColor`), and responsive `useViewportLayout()` across `16:9`, `9:16`, `1:1`, and `4:5`.
- **Motion Primitives & Built-in Scenes:** `CameraRig` (`@remotion/noise`), `StaggerReveal`, `AnimatedPath` (`@remotion/paths`), `AnimatedCursor`, `BeforeAfterSlider`, `ComparisonTable`, `AmbientParticles`, `FpsHudOverlay`, plus 6 JSON-driven scenes (`kinetic-text`, `image`, `flow-steps`, `split-compare`, `model-3d`, `video-cutout`) and `custom` visual pack support.
- **Built-in TTS & Procedural Audio Pipeline:**
  - Free **Microsoft Edge TTS** (Vietnamese, English, or any Azure Neural voice) via `uv` or Python (`py -3` / `python3`) with retry, `.tts-cache.json` hash caching, and `--scene=<id>` single-scene regeneration.
  - Optional **OpenAI TTS** (`OPENAI_API_KEY`) or **Custom local `.mp3`/`.wav`** audio drop-in.
  - Procedural **BGM & SFX** generator (`npm run gen:sfx`).
- **Draft-First Rendering:** `npm run render:video -- <slug>` renders a fast `720p · 30fps` scaled draft (`out/<slug>-draft.mp4`); `npm run render:final -- <slug>` exports full `1080p · 60fps` (`out/<slug>.mp4`).

## Quickstart (Windows / macOS / Linux / WSL2)

### Prerequisites
- **Node.js `>= 20`** and **`npm >= 10`** (bundled with Node.js — no `pnpm` required)
- For free Edge TTS (`npm run gen:tts`): install **[`uv`](https://docs.astral.sh/uv/getting-started/installation/)** *(recommended)* or `pip install "edge-tts>=7.3.0"` (Python `>= 3.10`)
  - **Windows PowerShell:** `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
  - **macOS / Linux / WSL2:** `curl -LsSf https://astral.sh/uv/install.sh | sh`

### Install & Verify

```bash
git clone https://github.com/tungpt244/video-studio.git
cd video-studio
npm install
npm run doctor
npm run studio
```

Open `http://localhost:3000` in your browser to preview the built-in `StudioVideo` composition and any projects you create.

> **Notes:**
> - `npm run studio` passes `--no-open` so it works reliably on WSL2/headless Linux. On desktop macOS/Windows you can also run `npm run studio:open`.
> - **Restricted / Corporate Networks:** Remotion downloads Chrome Headless Shell on first render (or via `npx remotion browser ensure`). If `remotion.media` is blocked by your firewall, pass `--browser-executable=<path-to-chrome-or-edge>` to Remotion commands.
> - **npm Argument Separator:** Always place `--` before arguments/flags passed to scripts (e.g. `npm run new -- my-demo --aspect=16:9 --theme=clean-light`).

## End-to-End Video Workflow

```bash
# 1. Scaffold a new project (auto-registers in src/projects.ts)
npm run new -- my-demo --aspect=16:9 --theme=clean-light --lang=en

# 2. Edit public/projects/my-demo/storyboard.json, then synthesize voiceover + word timings
npm run gen:tts -- my-demo

# (Optional) Regenerate TTS for a single edited scene only:
npm run gen:tts -- my-demo --scene=scene-2-flow

# 3. Typecheck, validate storyboard/assets, & render midpoint QA frames
npm run typecheck
npm run validate -- my-demo
npm run preview:frames -- my-demo

# 4. Render fast 720p 30fps Draft -> out/my-demo-draft.mp4
npm run render:video -- my-demo

# 5. Render Final 1080p 60fps -> out/my-demo.mp4 (after reviewing Draft)
npm run render:final -- my-demo

# 6. Manage or clean up projects & render outputs
npm run list
npm run clean -- my-demo
npm run remove -- my-demo
```

## CLI Commands

| Command | Purpose |
| :--- | :--- |
| `npm run doctor` | Verify Node, npm, Remotion CLI, FFmpeg, Edge TTS runtime (`uv`/`py`/`python`), and generate missing shared BGM/SFX. |
| `npm run new -- <slug>` | Scaffold a starter `storyboard.json` (`--aspect=16:9\|9:16\|1:1\|4:5`, `--theme=clean-light\|dark-tech\|editorial-warm\|cinema`, `--lang=vi\|en`). |
| `npm run list` | List all projects in `public/projects/` with aspect, theme, scene count, and registration status. |
| `npm run validate` | Validate registered storyboards & referenced local assets (`npm run validate -- <slug>` or `--all`). |
| `npm run remove -- <slug>` | Unregister a project from `src/projects.ts` and delete `public/projects/<slug>/` (`--keep-files` keeps folder). |
| `npm run clean` | Remove rendered videos and preview PNG folders from `out/` (`npm run clean -- <slug>` for one project). |
| `npm run studio` | Start Remotion Studio at `http://localhost:3000` (`--no-open`, WSL2-safe). |
| `npm run studio:open` | Start Remotion Studio and auto-open default browser. |
| `npm run gen:tts -- <slug>` | Synthesize narration audio and sync word timestamps (`--scene=<id>` supported). |
| `npm run gen:sfx` | Generate procedural BGM/SFX WAVs into `public/assets/{bgm,sfx}/` (`--skip-existing` supported). |
| `npm run matte:video -- <in> <out>` | Trim & extract transparent foreground `.webm` via `@remotion/video-matting`. |
| `npm run preview:frames -- <slug>` | Render midpoint PNG per scene into `out/<slug>-preview/` for visual QA. |
| `npm run render:video -- <slug>` | Render fast Draft (`720p · 30fps`) → `out/<slug>-draft.mp4`. |
| `npm run render:final -- <slug>` | Render Final (`1080p · 60fps`) → `out/<slug>.mp4`. |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`). |

## Project Structure

```text
├── .agents/skills/video-producer/  # Portable AI Agent skill + motion-craft.md
├── .github/copilot-instructions.md # GitHub Copilot repo instructions
├── AGENTS.md                       # Universal AI Agent entrypoint
├── public/
│   ├── assets/                     # Shared BGM, SFX, brand, and B-roll library
│   └── projects/<slug>/            # Your per-project storyboard.json, images, audio, models
├── scripts/
│   ├── lib/                        # Cross-platform exec (shell: false) & project registry helpers
│   └── *.ts / edge_tts_worker.py   # CLI pipeline (doctor, new, list, validate, remove, clean, tts, render)
└── src/
    ├── core/                       # constants, schema, types, timing, assets, SceneContext, layout, registry, StudioVideo
    ├── primitives/                 # SceneFrame, SceneHeader, Backdrop, Captions, CameraRig, AnimatedPath, etc.
    ├── scenes/                     # 6 built-in JSON-driven scene types (2D, 3D GLB, video cutout)
    ├── packs/                      # Optional custom visual packs registered in src/core/registry.tsx
    ├── projects.ts                 # Registered Studio compositions (safeParse protected)
    └── Root.tsx                    # Remotion Root
```

## AI Agent Optimization Plan (Model & Subagent Routing)

AI coding agents (GitHub Copilot, Claude Code, Antigravity, Cursor, Codex) working in this repository should follow this **model-agnostic** routing plan to maximize visual quality while minimizing token / AI Credit consumption.

### 1. Capability-Tier Routing by Phase

Select the lightest model tier that fits each phase (instead of using a top-tier reasoning model for the entire pipeline):

| Production Phase | Target Tier | Required Capabilities | Rationale |
| :--- | :--- | :--- | :--- |
| **Pre-production, Script Polish, & New Custom Visual Pack** (`src/packs/<name>/`) | **Frontier / High-Reasoning** | Strong design sense, SVG/React layout math, long-horizon planning | Nails hook pacing, accurate OS/UI mockups, 3D Clay vector craft, and time-based motion in 1–2 passes. |
| **Multi-file Refactor & Visual QA Inspection** (`out/<slug>-preview/*.png`) | **Balanced / Multimodal** | Vision support + solid TypeScript/Remotion accuracy | Reliably inspects rendered frames for overlap/clipping and applies multi-file fixes at moderate cost. |
| **Storyboard JSON Edits & CLI Pipeline** (`storyboard.json`, TTS, Validate, Render) | **Fast / Low-Cost** | Fast tool calling + strict JSON/schema adherence | Orders of magnitude cheaper for copy tweaks, SFX timing, `npm run new`, `npm run gen:tts`, `npm run validate`, `npm run typecheck`, and `npm run render:video`. |

### 2. Subagent Delegation Rules

Use subagents only when they reduce main-thread context bloat or parallelize independent work:

- **Codebase / Asset Research Subagent** *(Fast / read-only tier)*: Explore `src/core/schema.ts`, `src/primitives/`, `src/packs/`, and `public/assets/` and return a compact summary instead of dumping full files into the main context.
- **Parallel Pack Builder Subagents** *(Balanced or Frontier tier)*: When creating a large custom visual pack (6+ unique scenes), split independent scene modules (e.g., `ScenesA.tsx` and `ScenesB.tsx`) across parallel subagents sharing a strict prop contract (`scene`, `theme`, `accentColor`, `useSceneDuration()`).
- **Image / Media Subagent** *(Dedicated image-generation model)*: Invoke only when genuine raster photography/illustrations are needed. For SaaS/UI explainers, prefer animated vector 3D Clay + `lucide-react` icons (zero external API latency, crisp at any scale).
- **Do NOT spawn subagents for:** Single CLI commands (`npm run gen:tts`, `npm run render:video`, `npm run typecheck`), minor `storyboard.json` edits, or 1-file fixes — execute directly to avoid subagent startup overhead.

### 3. Context & Cost Guardrails

1. **One Video = One Fresh Chat:** Start a new session per video (or compact before context reaches **`80k–100k` tokens**). Staying below long-context thresholds avoids steep pricing jumps on fast models and prevents cache-read inflation on high-reasoning models.
2. **Draft-First Gate:** Always render `npm run render:video -- <slug>` (`720p · 30fps`) and inspect key midpoint frames from `out/<slug>-preview/` before ever running `npm run render:final -- <slug>` (`1080p · 60fps`).
3. **Incremental TTS:** Rely on `.tts-cache.json` or pass `--scene=<id>` (`npm run gen:tts -- <slug> --scene=scene-2`) when editing individual scenes.
4. **Keep Command Output Lean:** TTS, SFX generation, typecheck, validation, and Remotion rendering run locally (`0` LLM tokens). Only inspect error tails when a command exits non-zero.
5. **Recommended Hybrid Workflow:** Use a **Frontier / High-Reasoning** model for Step 1 (script + custom TSX pack design) → switch to a **Balanced** model for Visual QA → use a **Fast / Low-Cost** model for Step 2 (JSON copy/SFX tuning, TTS, Draft render, and minor fixes).

## License

- Studio source code is licensed under the **MIT License** (see [`LICENSE`](./LICENSE)).
- **Remotion License Notice:** This project depends on [Remotion](https://www.remotion.dev), which is free for individuals and companies with up to 3 employees. Larger organizations require a [Remotion Company License](https://www.remotion.dev/docs/license/pricing).
