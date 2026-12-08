export interface WordTiming {
  word: string;
  startMs: number;
  endMs: number;
}

export type AspectPreset = '16:9' | '9:16' | '1:1' | '4:5';

export type ThemePreset =
  | 'dark-tech'
  | 'clean-light'
  | 'editorial-warm'
  | 'cinema';

export type CaptionStyle = 'karaoke-pill' | 'subtitle-bar' | 'none';

export type AudioProvider = 'edge-tts' | 'openai' | 'custom';

export type SfxSound = 'click' | 'pop' | 'chime' | 'whoosh';

export interface SfxCue {
  sound: SfxSound;
  atMs: number;
  volume?: number;
}

export type SceneType =
  | 'image'
  | 'kinetic-text'
  | 'split-compare'
  | 'flow-steps'
  | 'model-3d'
  | 'video-cutout'
  | 'custom'
  | 'react-tree-diagram'
  | 'cosmos-visual'
  | 'webview-visual';

export type CosmosVisualId =
  | 'cosmos-intro'
  | 'newton-world'
  | 'light-speed-const'
  | 'light-clock'
  | 'length-contraction'
  | 'simultaneity-train'
  | 'twin-paradox'
  | 'spacetime-fabric'
  | 'light-cone'
  | 'cosmos-outro';

export type WebViewVisualId =
  | 'wv-intro'
  | 'wv-old-loop'
  | 'wv-browser-limit'
  | 'wv-bundle-limit'
  | 'wv-lan-bridge'
  | 'wv-hot-reload'
  | 'wv-scope-safe'
  | 'wv-summary';

export type KenBurnsDirection =
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left'
  | 'pan-right';

export type SceneTransitionType = 'fade' | 'slide' | 'wipe';

export type HudType = 'fps-drop' | 'fps-boost';

export interface Model3DConfig {
  modelPath: string;
  specChip?: string;
  rotations?: number;
}

export interface VideoCutoutConfig {
  videoPath: string;
  headlineTop?: string;
  headlineBottom?: string;
  exposure?: number;
  contrast?: number;
  saturation?: number;
}

export interface FlowStepItem {
  label: string;
  description?: string;
}

export interface CompareRowItem {
  criteria: string;
  before: string;
  after: string;
}

export interface SceneItem {
  id: string;
  type: SceneType;
  packId?: string;
  visualId?: CosmosVisualId | WebViewVisualId | string;
  narration: string;
  headline?: string;
  subtext?: string;
  badge?: string;
  imagePath?: string;
  kenBurns?: KenBurnsDirection;
  transition?: SceneTransitionType;
  hudType?: HudType;
  checklist?: string[];
  sfx?: SfxCue[];
  model3d?: Model3DConfig;
  videoCutout?: VideoCutoutConfig;
  flowSteps?: FlowStepItem[];
  compareHeaders?: {
    before: string;
    after: string;
  };
  compareRows?: CompareRowItem[];
  audioPath?: string;
  durationInFrames: number;
  words: WordTiming[];
}

export interface Storyboard {
  slug: string;
  title: string;
  aspectPreset?: AspectPreset;
  theme?: ThemePreset;
  captionStyle?: CaptionStyle;
  audioProvider?: AudioProvider;
  voice: string;
  rate?: string;
  pitch?: string;
  bgmPath?: string;
  bgmVolume?: number;
  sfxEnabled?: boolean;
  fps: number;
  width: number;
  height: number;
  transitionFrames: number;
  accentColor?: string;
  scenes: SceneItem[];
}
