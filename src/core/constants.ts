export const ASPECT_PRESETS = ['16:9', '9:16', '1:1', '4:5'] as const;
export type AspectPresetValue = (typeof ASPECT_PRESETS)[number];

export const THEME_PRESETS = [
  'dark-tech',
  'clean-light',
  'editorial-warm',
  'cinema',
] as const;
export type ThemePresetValue = (typeof THEME_PRESETS)[number];

export const ASPECT_DIMENSIONS: Record<
  AspectPresetValue,
  { width: number; height: number }
> = {
  '16:9': { width: 1920, height: 1080 },
  '9:16': { width: 1080, height: 1920 },
  '1:1': { width: 1080, height: 1080 },
  '4:5': { width: 1080, height: 1350 },
};

export const REQUIRED_SHARED_ASSETS = [
  'public/assets/bgm/bgm-tech.wav',
  'public/assets/bgm/bgm-cosmos.wav',
  'public/assets/sfx/whoosh.wav',
  'public/assets/sfx/pop.wav',
  'public/assets/sfx/click.wav',
  'public/assets/sfx/chime.wav',
] as const;

export const DEFAULT_VOICE_BY_LANG = {
  vi: 'vi-VN-NamMinhNeural',
  en: 'en-US-AndrewNeural',
} as const;

export type SupportedLang = keyof typeof DEFAULT_VOICE_BY_LANG;
