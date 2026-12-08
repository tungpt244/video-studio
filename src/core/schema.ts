import { z } from 'zod';
import { zColor } from '@remotion/zod-types';

export const wordTimingSchema = z.object({
  word: z.string(),
  startMs: z.number(),
  endMs: z.number(),
});

export const sfxCueSchema = z.object({
  sound: z.enum(['click', 'pop', 'chime', 'whoosh']),
  atMs: z.number().min(0),
  volume: z.number().min(0).max(1).step(0.05).optional(),
});

export const model3dConfigSchema = z.object({
  modelPath: z.string(),
  specChip: z.string().optional(),
  rotations: z.number().min(0).max(5).step(0.25).optional(),
});

export const videoCutoutConfigSchema = z.object({
  videoPath: z.string(),
  headlineTop: z.string().optional(),
  headlineBottom: z.string().optional(),
  exposure: z.number().min(0.2).max(2).step(0.05).optional(),
  contrast: z.number().min(0.2).max(2).step(0.05).optional(),
  saturation: z.number().min(0).max(2).step(0.05).optional(),
});

export const flowStepItemSchema = z.object({
  label: z.string(),
  description: z.string().optional(),
});

export const compareRowItemSchema = z.object({
  criteria: z.string(),
  before: z.string(),
  after: z.string(),
});

export const sceneItemSchema = z.object({
  id: z.string(),
  type: z.enum([
    'image',
    'kinetic-text',
    'split-compare',
    'flow-steps',
    'model-3d',
    'video-cutout',
    'custom',
    'react-tree-diagram',
    'cosmos-visual',
    'webview-visual',
  ]),
  packId: z.string().optional(),
  visualId: z.string().optional(),
  narration: z.string(),
  headline: z.string().optional(),
  subtext: z.string().optional(),
  badge: z.string().optional(),
  imagePath: z.string().optional(),
  kenBurns: z.enum(['zoom-in', 'zoom-out', 'pan-left', 'pan-right']).optional(),
  transition: z.enum(['fade', 'slide', 'wipe']).optional(),
  hudType: z.enum(['fps-drop', 'fps-boost']).optional(),
  checklist: z.array(z.string()).optional(),
  sfx: z.array(sfxCueSchema).optional(),
  model3d: model3dConfigSchema.optional(),
  videoCutout: videoCutoutConfigSchema.optional(),
  flowSteps: z.array(flowStepItemSchema).optional(),
  compareHeaders: z
    .object({
      before: z.string(),
      after: z.string(),
    })
    .optional(),
  compareRows: z.array(compareRowItemSchema).optional(),
  audioPath: z.string().optional(),
  durationInFrames: z.number().int().min(1),
  words: z.array(wordTimingSchema),
});

export const storyboardSchema = z.object({
  slug: z.string(),
  title: z.string(),
  aspectPreset: z.enum(['16:9', '9:16', '1:1', '4:5']).optional(),
  theme: z
    .enum(['dark-tech', 'clean-light', 'editorial-warm', 'cinema'])
    .optional(),
  captionStyle: z.enum(['karaoke-pill', 'subtitle-bar', 'none']).optional(),
  audioProvider: z.enum(['edge-tts', 'openai', 'custom']).optional(),
  voice: z.string(),
  rate: z.string().optional(),
  pitch: z.string().optional(),
  bgmPath: z.string().optional(),
  bgmVolume: z.number().min(0).max(1).step(0.01).optional(),
  sfxEnabled: z.boolean().optional(),
  fps: z.number().int().min(15).max(60),
  width: z.number().int().min(320),
  height: z.number().int().min(320),
  transitionFrames: z.number().int().min(0),
  accentColor: zColor().optional(),
  scenes: z.array(sceneItemSchema),
});

export type StoryboardSchemaType = z.infer<typeof storyboardSchema>;
