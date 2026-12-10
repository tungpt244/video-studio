import React from 'react';
import { FlowStepsScene } from '../scenes/FlowStepsScene';
import { ImageScene } from '../scenes/ImageScene';
import { KineticTextScene } from '../scenes/KineticTextScene';
import { Model3DScene } from '../scenes/Model3DScene';
import { SplitCompareScene } from '../scenes/SplitCompareScene';
import { VideoCutoutScene } from '../scenes/VideoCutoutScene';
import type { SceneItem, ThemePreset } from './types';

// AUTO-PACK-IMPORTS-START
// AUTO-PACK-IMPORTS-END

export interface SceneRenderContext {
  scene: SceneItem;
  accentColor: string;
  theme: ThemePreset;
  sfxEnabled: boolean;
}

export type SceneRenderer = React.FC<SceneRenderContext>;

export const BUILT_IN_SCENES: Record<string, SceneRenderer> = {
  image: ({ scene, accentColor, theme, sfxEnabled }) => (
    <ImageScene
      scene={scene}
      accentColor={accentColor}
      theme={theme}
      sfxEnabled={sfxEnabled}
    />
  ),
  'kinetic-text': ({ scene, accentColor, theme }) => (
    <KineticTextScene
      scene={scene}
      accentColor={accentColor}
      theme={theme}
    />
  ),
  'flow-steps': ({ scene, accentColor, theme }) => (
    <FlowStepsScene scene={scene} accentColor={accentColor} theme={theme} />
  ),
  'split-compare': ({ scene, accentColor, theme }) => (
    <SplitCompareScene scene={scene} accentColor={accentColor} theme={theme} />
  ),
  'model-3d': ({ scene, accentColor, theme }) => (
    <Model3DScene scene={scene} accentColor={accentColor} theme={theme} />
  ),
  'video-cutout': ({ scene, accentColor, theme }) => (
    <VideoCutoutScene scene={scene} accentColor={accentColor} theme={theme} />
  ),
};

export const CUSTOM_PACKS: Record<string, SceneRenderer> = {
  // AUTO-PACKS-START
  // AUTO-PACKS-END
};

export function resolveSceneRenderer(scene: SceneItem): SceneRenderer {
  if (scene.type === 'custom') {
    if (scene.packId && CUSTOM_PACKS[scene.packId]) {
      return CUSTOM_PACKS[scene.packId]!;
    }
    throw new Error(
      `[video-studio] Scene "${scene.id}" uses type "custom" with unregistered packId "${scene.packId ?? '(missing)'}". Register it in src/core/registry.tsx -> CUSTOM_PACKS.`
    );
  }
  return BUILT_IN_SCENES[scene.type] ?? BUILT_IN_SCENES['kinetic-text']!;
}
