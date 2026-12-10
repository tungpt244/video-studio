import type { z } from 'zod';
import type {
  aspectPresetSchema,
  audioProviderSchema,
  captionStyleSchema,
  compareHeadersSchema,
  compareRowItemSchema,
  flowStepItemSchema,
  hudTypeSchema,
  kenBurnsDirectionSchema,
  model3dConfigSchema,
  sceneItemSchema,
  sceneTransitionTypeSchema,
  sceneTypeSchema,
  sfxCueSchema,
  sfxSoundSchema,
  storyboardSchema,
  themePresetSchema,
  videoCutoutConfigSchema,
  wordTimingSchema,
} from './schema';

export type AspectPreset = z.infer<typeof aspectPresetSchema>;
export type ThemePreset = z.infer<typeof themePresetSchema>;
export type CaptionStyle = z.infer<typeof captionStyleSchema>;
export type AudioProvider = z.infer<typeof audioProviderSchema>;
export type SfxSound = z.infer<typeof sfxSoundSchema>;
export type SceneType = z.infer<typeof sceneTypeSchema>;
export type KenBurnsDirection = z.infer<typeof kenBurnsDirectionSchema>;
export type SceneTransitionType = z.infer<typeof sceneTransitionTypeSchema>;
export type HudType = z.infer<typeof hudTypeSchema>;

export type WordTiming = z.infer<typeof wordTimingSchema>;
export type SfxCue = z.infer<typeof sfxCueSchema>;
export type Model3DConfig = z.infer<typeof model3dConfigSchema>;
export type VideoCutoutConfig = z.infer<typeof videoCutoutConfigSchema>;
export type FlowStepItem = z.infer<typeof flowStepItemSchema>;
export type CompareHeaders = z.infer<typeof compareHeadersSchema>;
export type CompareRowItem = z.infer<typeof compareRowItemSchema>;
export type SceneItem = z.infer<typeof sceneItemSchema>;
export type Storyboard = z.infer<typeof storyboardSchema>;
