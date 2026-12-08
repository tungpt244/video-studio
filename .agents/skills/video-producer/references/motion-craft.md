# Motion Craft & Clean Light Visual Standards (`video-studio`)

Use these standards to prevent flat "PowerPoint slideshow" videos and achieve Apple Keynote / Linear Light / Stripe-grade motion graphics.

## 1. Anti-Slideshow Motion Rules
- **Continuous Camera Life:** Wrap every scene stage in `src/primitives/CameraRig.tsx` (`zoomRange={[1, 1.024]}`, `driftPx={3.2}`, passing `sceneDurationInFrames={scene.durationInFrames}`) driven by `@remotion/noise` so frames never freeze dead.
- **Time-Based Animation (`t = frame / fps`):** ALWAYS drive animations in seconds or milliseconds (`delayMs`, `startMs`, `frame / fps`) instead of hardcoded 60fps frame indices so **30fps Draft** and **60fps Final** render with identical real-world pacing.
- **Exact Scene Duration:** Inside `<TransitionSeries.Sequence>`, `useVideoConfig().durationInFrames` returns total video duration. Always pass `scene.durationInFrames` (`sceneDurationSec`) into per-scene animations.
- **Beat-Synced Stagger (`StaggerReveal`):** Never dump all UI blocks at `frame 0`. Stagger cards to appear right when the voiceover reaches that point.
- **Animated Connectors (`AnimatedPath` via `@remotion/paths`):** Draw connection lines, LAN bridges, and flow arrows live using `evolvePath()` + travelling glowing light packets (`getPointAtLength()`).
- **Beat-Synced SFX:** Attach subtle `sfx` cues in `storyboard.json` (`pop`, `click`, `chime`, `whoosh`; `volume` in `0.05` steps, typically `0.20–0.30`).

## 2. Clean Light SaaS + 3D Clay Aesthetic
- **Background (`theme: "clean-light"`):** Airy off-white/cool-sky gradient (`#FAFCFF` → `#EEF4FF`) with low-opacity drifting pastel mesh orbs (`@remotion/noise`) and a fine architectural dot-grid (`rgba(15, 23, 42, 0.075)`).
- **Card Depth:** Pure white surfaces (`rgba(255, 255, 255, 0.95)`), crisp light borders (`rgba(148, 163, 184, 0.28)`), multi-layer soft ambient drop shadows (`0 24px 60px -16px rgba(15, 23, 42, 0.12)`).
- **OS UI Accuracy:** Match target OS visuals accurately (Windows 11 titlebar `— □ ✕` for Windows/WPF apps; real Android Tablet bezel + `◁ ○ ▢` nav bar for Android—never macOS traffic-light dots on Windows apps).
- **Illustrations First (Never Dimmed to 20%):** Place 3D isometric clay illustrations or crisp UI mockups as hero visual elements—never bury illustrations at `opacity: 0.22` behind dark overlays.
- **Vector Icons Only:** Use `lucide-react` inside tactile `ClayIconPuck` badges or clean tinted chips; never rely on Linux-broken color emojis.
- **High-Contrast Subtitles:** On `clean-light`, keep `subtitle-bar` in a crisp dark slate pill (`rgba(15, 23, 42, 0.86)`) with white text (`#F8FAFC`).
