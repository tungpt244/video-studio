# Motion Craft & Clean Light Visual Standards (`video-studio`)

Use these standards to prevent flat "PowerPoint slideshow" videos and achieve Apple Keynote / Linear Light / Stripe-grade motion graphics across all aspect ratios (`16:9`, `9:16`, `1:1`, `4:5`) and themes.

## 1. Anti-Slideshow Motion Rules
- **Continuous Camera Life:** Wrap hero stages in `src/primitives/CameraRig.tsx` (`zoomRange={[1, 1.024]}`, `driftPx={3.2}`) driven by `@remotion/noise` so frames never freeze dead. `CameraRig` automatically reads `useSceneDuration()` from `SceneContext`.
- **Time-Based Animation (`t = frame / fps`):** ALWAYS drive animations in seconds or milliseconds (`delayMs`, `startMs`, `frame / fps`) instead of hardcoded 60fps frame indices so **30fps Draft** and **60fps Final** render with identical real-world pacing.
- **Exact Scene Duration (`useSceneDuration()`):** Inside `<TransitionSeries.Sequence>`, `useVideoConfig().durationInFrames` returns total video duration. Always call `useSceneDuration()` from `src/core/SceneContext.tsx` inside scenes and primitives.
- **Anti-Overlap Flex Shell (`SceneFrame`):** Wrap scenes in `src/primitives/SceneFrame.tsx` so multi-line headlines flow cleanly above the stage and bottom caption reserve automatically adapts to `captionStyle`.
- **Beat-Synced Stagger (`StaggerReveal`):** Never dump all UI blocks at `frame 0`. Stagger cards to appear right when the voiceover reaches that point (`delayMs`).
- **Animated Connectors (`AnimatedPath` via `@remotion/paths`):** Draw connection lines, architecture bridges, and flow arrows live using `evolvePath()` + travelling glowing light packets (`getPointAtLength()`).
- **Beat-Synced SFX:** Attach subtle `sfx` cues in `storyboard.json` (`pop`, `click`, `chime`, `whoosh`; typically `volume: 0.18–0.30`). Always respect `sfxEnabled` from `useSceneContext()`.

## 2. Clean Light SaaS + 3D Clay Aesthetic
- **Theme-Safe Colors (Zero Hardcoded Dark/Light Values):** Use semantic tokens from `THEME_PALETTES[theme]` (`surface`, `surfaceBorder`, `textPrimary`, `textMuted`, `beforeBg/Border/Text`, `afterBg/Border/Text`, `shadow`), `withAlpha(color, opacity)` instead of hex suffix concat, and `getContrastTextColor(bgColor)` for pill/badge labels.
- **Background (`theme: "clean-light"`):** Airy off-white/cool-sky gradient (`#F8FAFC` → `#E2E8F0`) with subtle drifting accent glow and fine architectural grid (`rgba(15, 23, 42, 0.05)`).
- **Card Depth:** Pure white surfaces (`rgba(255, 255, 255, 0.94)`), crisp borders (`rgba(15, 23, 42, 0.14)`), soft ambient elevation (`0 16px 40px rgba(15, 23, 42, 0.1)`).
- **OS UI Accuracy:** Match target OS visuals accurately (Windows 11 titlebar `— □ ✕` for Windows/WPF apps; real Android Tablet bezel + `◁ ○ ▢` nav bar for Android — never macOS traffic-light dots on Windows apps).
- **Illustrations First (Never Dimmed to 20%):** Place 3D isometric clay illustrations or crisp UI mockups as hero visual elements — never bury illustrations at `opacity: 0.22` behind dark overlays.
- **Vector Icons Only:** Use `lucide-react` or inline SVG; never rely on Linux-broken color emojis.
- **High-Contrast Subtitles:** On `clean-light`, both `subtitle-bar` and `karaoke-pill` render inside a crisp dark slate pill (`palette.captionBg`) with contrast-checked active highlights (`getContrastTextColor(accentColor)`).
