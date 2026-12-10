import { z } from 'zod';
import { zColor } from '@remotion/zod-types';
import { ASPECT_PRESETS, THEME_PRESETS } from './constants';

export const aspectPresetSchema = z.enum(ASPECT_PRESETS);

export const themePresetSchema = z.enum(THEME_PRESETS);

export const captionStyleSchema = z.enum([
  'karaoke-pill',
  'subtitle-bar',
  'none',
]);

export const audioProviderSchema = z.enum(['edge-tts', 'openai', 'custom']);

export const sfxSoundSchema = z.enum(['click', 'pop', 'chime', 'whoosh']);

export const sceneTypeSchema = z.enum([
  'image',
  'kinetic-text',
  'split-compare',
  'flow-steps',
  'model-3d',
  'video-cutout',
  'custom',
]);

export const kenBurnsDirectionSchema = z.enum([
  'zoom-in',
  'zoom-out',
  'pan-left',
  'pan-right',
]);

export const sceneTransitionTypeSchema = z.enum(['fade', 'slide', 'wipe']);

export const hudTypeSchema = z.enum(['fps-drop', 'fps-boost']);

export const wordTimingSchema = z.object({
  word: z.string(),
  startMs: z.number(),
  endMs: z.number(),
});

export const sfxCueSchema = z.object({
  sound: sfxSoundSchema,
  atMs: z.number().min(0),
  volume: z.number().min(0).max(1).optional(),
});

export const model3dConfigSchema = z.object({
  modelPath: z.string(),
  specChip: z.string().optional(),
  rotations: z.number().min(0).max(5).optional(),
});

export const videoCutoutConfigSchema = z.object({
  videoPath: z.string(),
  headlineTop: z.string().optional(),
  headlineBottom: z.string().optional(),
  exposure: z.number().min(-1).max(2).optional(),
  contrast: z.number().min(0).max(3).optional(),
  saturation: z.number().min(0).max(3).optional(),
});

export const flowStepItemSchema = z.object({
  label: z.string(),
  description: z.string().optional(),
});

export const compareHeadersSchema = z.object({
  criteria: z.string().optional(),
  before: z.string(),
  after: z.string(),
});

export const compareRowItemSchema = z.object({
  criteria: z.string(),
  before: z.string(),
  after: z.string(),
});

export const sceneItemSchema = z.object({
  id: z.string(),
  type: sceneTypeSchema,
  packId: z.string().optional(),
  visualId: z.string().optional(),
  narration: z.string(),
  headline: z.string().optional(),
  subtext: z.string().optional(),
  badge: z.string().optional(),
  stepPrefix: z.string().optional(),
  imagePath: z.string().optional(),
  kenBurns: kenBurnsDirectionSchema.optional(),
  transition: sceneTransitionTypeSchema.optional(),
  hudType: hudTypeSchema.optional(),
  checklist: z.array(z.string()).optional(),
  sfx: z.array(sfxCueSchema).optional(),
  model3d: model3dConfigSchema.optional(),
  videoCutout: videoCutoutConfigSchema.optional(),
  flowSteps: z.array(flowStepItemSchema).optional(),
  compareHeaders: compareHeadersSchema.optional(),
  compareRows: z.array(compareRowItemSchema).optional(),
  audioPath: z.string().optional(),
  durationInFrames: z.number().int().min(1),
  words: z.array(wordTimingSchema),
});

export const storyboardSchema = z.object({
  slug: z.string(),
  title: z.string(),
  aspectPreset: aspectPresetSchema.optional(),
  theme: themePresetSchema.optional(),
  captionStyle: captionStyleSchema.optional(),
  audioProvider: audioProviderSchema.optional(),
  voice: z.string(),
  rate: z.string().optional(),
  pitch: z.string().optional(),
  bgmPath: z.string().optional(),
  bgmVolume: z.number().min(0).max(1).optional(),
  sfxEnabled: z.boolean().optional(),
  fps: z.number().int().min(15).max(60),
  width: z.number().int().min(320),
  height: z.number().int().min(320),
  transitionFrames: z.number().int().min(0),
  accentColor: zColor().optional(),
  scenes: z.array(sceneItemSchema),
});

export type StoryboardSchemaType = z.infer<typeof storyboardSchema>;
