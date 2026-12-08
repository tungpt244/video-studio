# Video Studio

Multi-format programmatic video studio built with **Remotion 4 + React 19 + TypeScript + Zod**, supporting **16:9, 9:16, 1:1, and 4:5** explainers, UI product demos, 3D `.glb` showcases, and AI-matted real-footage edits from clean JSON storyboards.

Includes a portable AI coding-agent skill at [`.agents/skills/video-producer/SKILL.md`](.agents/skills/video-producer/SKILL.md) (works out-of-the-box with GitHub Copilot, Antigravity, Claude Code, Cursor, and Codex).

## Features

- **JSON-Driven Storyboards + Live Studio Props Panel:** Edit scenes, themes (`clean-light`, `dark-tech`, `editorial-warm`, `cinema`), captions (`subtitle-bar`, `karaoke-pill`, `none`), and SFX directly in Remotion Studio (`http://localhost:3000`).
- **Clean Light SaaS + 3D Clay Motion Primitives:** Built-in `CameraRig` (`@remotion/noise`), `StaggerReveal`, `AnimatedPath` (`@remotion/paths`), `AnimatedCursor`, `BeforeAfterSlider`, `ComparisonTable`, and `lucide-react` icons.
- **Built-in TTS & Procedural Audio Pipeline:**
  - Free **Microsoft Edge TTS** (`vi-VN-NamMinhNeural`, `vi-VN-HoaiMyNeural`, or any Azure Neural voice) with retry, `.tts-cache.json` hash caching, and `--scene=<id>` single-scene regeneration.
  - Optional **OpenAI TTS** (`OPENAI_API_KEY`) or **Custom local `.mp3`/`.wav`** audio drop-in.
  - Procedural **BGM & SFX** generator (`pnpm gen:sfx`).
- **Draft-First Rendering:** `pnpm render:video <slug>` renders a fast `720p · 30fps` scaled draft (`out/<slug>-draft.mp4`); `pnpm render:final <slug>` exports full `1080p · 60fps` (`out/<slug>.mp4`).
- **3D & Real Footage Support:** Built-in `Model3DScene` (`.glb` with Three.js + PBR IBL) and `VideoCutoutScene` (AI background removal via `@remotion/video-matting`).

## Quickstart (Linux / macOS / Windows / WSL2)

### Prerequisites
- **Node.js `>= 20`** and **`pnpm >= 9`** (`npm i -g pnpm`)
- For free Edge TTS (`pnpm gen:tts`): install **[`uv`](https://docs.astral.sh/uv/getting-started/installation/)** *(recommended)* or `pip install "edge-tts>=7.3.0"`
  - macOS / Linux / WSL2: `curl -LsSf https://astral.sh/uv/install.sh | sh`
  - Windows PowerShell: `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`

### Install & Run

```bash
git clone https://github.com/tungpt244/video-studio.git
cd video-studio
pnpm install
pnpm doctor
pnpm studio
```

Open `http://localhost:3000` in your browser to preview all registered projects (`webview-dev-workflow`, `luoc-su-thoi-gian`, `demo-react-tips`).

> **Note:** `pnpm studio` passes `--no-open` so it works reliably on WSL2/headless Linux. On macOS/Windows desktop, you can also run `pnpm studio:open` to auto-launch your browser.

## Create Your First Video

```bash
# 1. Scaffold a new project (auto-registers in src/projects.ts)
pnpm new my-demo --aspect=16:9 --theme=clean-light

# 2. Edit public/projects/my-demo/storyboard.json, then synthesize voiceover + word timings
pnpm gen:tts my-demo

# (Optional) Regenerate TTS for a single edited scene only:
pnpm gen:tts my-demo --scene=scene-2

# 3. Typecheck & render midpoint QA frames
pnpm typecheck
pnpm preview:frames my-demo

# 4. Render fast 720p 30fps Draft -> out/my-demo-draft.mp4
pnpm render:video my-demo

# 5. Render Final 1080p 60fps -> out/my-demo.mp4
pnpm render:final my-demo
```

## CLI Commands

| Command | Purpose |
| :--- | :--- |
| `pnpm doctor` | Verify Node, Remotion CLI, Edge TTS runtime (`uv`/`python`), and generate shared BGM/SFX if missing. |
| `pnpm new <slug>` | Scaffold a starter `storyboard.json` (`--aspect=16:9\|9:16\|1:1\|4:5`, `--theme=clean-light\|dark-tech`). |
| `pnpm studio` | Start Remotion Studio at `http://localhost:3000` (`--no-open`, WSL2-safe). |
| `pnpm studio:open` | Start Remotion Studio and auto-open default browser. |
| `pnpm gen:tts <slug>` | Synthesize narration audio and sync word timestamps (`--scene=<id>` supported). |
| `pnpm gen:sfx` | Regenerate procedural BGM/SFX WAVs into `public/assets/{bgm,sfx}/`. |
| `pnpm matte:video <in> <out>` | Trim & extract transparent foreground `.webm` via `@remotion/video-matting`. |
| `pnpm preview:frames <slug>` | Render midpoint PNG per scene into `out/<slug>-preview/` for visual QA. |
| `pnpm render:video <slug>` | Render fast Draft (`720p · 30fps`) → `out/<slug>-draft.mp4`. |
| `pnpm render:final <slug>` | Render Final (`1080p · 60fps`) → `out/<slug>.mp4`. |
| `pnpm typecheck` | Run TypeScript type checking (`tsc --noEmit`). |

## Project Structure

```text
├── .agents/skills/video-producer/  # Portable AI Agent skill + motion-craft.md
├── public/
│   ├── assets/                     # Shared BGM, SFX, brand, and B-roll library
│   └── projects/<slug>/            # Per-project storyboard.json, images, audio, models
├── scripts/                        # Cross-platform CLI pipeline (doctor, new, tts, sfx, matte, render)
└── src/
    ├── core/                       # Schema, layout, themes, plugin registry, StudioVideo
    ├── primitives/                 # Reusable motion & UI building blocks (CameraRig, AnimatedPath, etc.)
    ├── scenes/                     # Built-in JSON-driven scene types (2D, 3D GLB, cutout)
    ├── packs/                      # Custom visual packs (webview, cosmos, react-tree)
    ├── projects.ts                 # Registered Studio compositions
    └── Root.tsx                    # Remotion Root
```

## AI Agent Optimization Plan (Model & Subagent Routing)

AI coding agents (GitHub Copilot, Claude Code, Antigravity, Cursor, Codex) working in this repository should follow this **model-agnostic** routing plan to maximize visual quality while minimizing token / AI Credit consumption.

### 1. Capability-Tier Routing by Phase

Select the lightest model tier that fits each phase (instead of using a top-tier reasoning model for the entire pipeline):

| Production Phase | Target Tier | Required Capabilities | Rationale |
| :--- | :--- | :--- | :--- |
| **Pre-production, Script Polish, & New Custom Visual Pack** (`src/packs/<name>/`) | **Frontier / High-Reasoning** | Strong design sense, SVG/React layout math, long-horizon planning | Nails hook pacing, accurate OS/UI mockups, 3D Clay vector craft, and `sceneDurationSec` motion timing in 1–2 passes. |
| **Multi-file Refactor & Visual QA Inspection** (`out/<slug>-preview/*.png`) | **Balanced / Multimodal** | Vision support + solid TypeScript/Remotion accuracy | Reliably inspects rendered frames for overlap/clipping and applies multi-file fixes at moderate cost. |
| **Storyboard JSON Edits & CLI Pipeline** (`storyboard.json`, TTS, Render, Typecheck) | **Fast / Low-Cost** | Fast tool calling + strict JSON/schema adherence | Orders of magnitude cheaper for copy tweaks, SFX timing, `pnpm new`, `pnpm gen:tts`, `pnpm typecheck`, and `pnpm render:video`. |

### 2. Subagent Delegation Rules

Use subagents only when they reduce main-thread context bloat or parallelize independent work:

- **Codebase / Asset Research Subagent** *(Fast / read-only tier)*: Explore `src/core/schema.ts`, `src/primitives/`, `src/packs/`, and `public/assets/` and return a compact summary instead of dumping full files into the main context.
- **Parallel Pack Builder Subagents** *(Balanced or Frontier tier)*: When creating a large custom visual pack (6+ unique scenes), split independent scene modules (e.g., `ScenesA.tsx` and `ScenesB.tsx`) across parallel subagents sharing a strict prop contract (`sceneDurationSec`, `theme`, `accentColor`).
- **Image / Media Subagent** *(Dedicated image-generation model)*: Invoke only when genuine raster photography/illustrations are needed. For SaaS/UI explainers, prefer animated vector 3D Clay + `lucide-react` icons (zero external API latency, crisp at any scale).
- **Do NOT spawn subagents for:** Single CLI commands (`pnpm gen:tts`, `pnpm render:video`, `pnpm typecheck`), minor `storyboard.json` edits, or 1-file fixes — execute directly to avoid subagent startup overhead.

### 3. Context & Cost Guardrails

1. **One Video = One Fresh Chat:** Start a new session per video (or compact before context reaches **`80k–100k` tokens**). Staying below long-context thresholds avoids steep pricing jumps on fast models and prevents cache-read inflation on high-reasoning models.
2. **Draft-First Gate:** Always render `pnpm render:video <slug>` (`720p · 30fps`) and inspect only 2–4 key midpoint frames from `out/<slug>-preview/` before ever running `pnpm render:final <slug>` (`1080p · 60fps`).
3. **Incremental TTS:** Rely on `.tts-cache.json` or pass `--scene=<id>` (`pnpm gen:tts <slug> --scene=scene-2`) when editing individual scenes.
4. **Keep Command Output Lean:** TTS, SFX generation, typecheck, and Remotion rendering run locally (`0` LLM tokens). Only inspect error tails when a command exits non-zero.
5. **Recommended Hybrid Workflow:** Use a **Frontier / High-Reasoning** model for Step 1 (script + custom TSX pack design) → switch to a **Balanced** model for Visual QA → use a **Fast / Low-Cost** model for Step 2 (JSON copy/SFX tuning, TTS, Draft render, and minor fixes).

## License

- Studio source code is licensed under the **MIT License** (see [`LICENSE`](./LICENSE)).
- **Remotion License Notice:** This project depends on [Remotion](https://www.remotion.dev), which is free for individuals and companies with up to 3 employees. Larger organizations require a [Remotion Company License](https://www.remotion.dev/docs/license/pricing).
