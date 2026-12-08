import React from 'react';
import { CosmosVisualScene } from '../packs/cosmos/CosmosVisualScene';
import { ReactTreeDiagramScene } from '../packs/react-tree/ReactTreeDiagramScene';
import { WebViewVisualScene } from '../packs/webview/WebViewVisualScene';
import { FlowStepsScene } from '../scenes/FlowStepsScene';
import { ImageScene } from '../scenes/ImageScene';
import { KineticTextScene } from '../scenes/KineticTextScene';
import { Model3DScene } from '../scenes/Model3DScene';
import { SplitCompareScene } from '../scenes/SplitCompareScene';
import { VideoCutoutScene } from '../scenes/VideoCutoutScene';
import type { SceneItem, ThemePreset } from './types';

export interface SceneRenderContext {
  scene: SceneItem;
  accentColor: string;
  theme: ThemePreset;
}

export type SceneRenderer = React.FC<SceneRenderContext>;

export const BUILT_IN_SCENES: Record<string, SceneRenderer> = {
  image: ({ scene, accentColor }) => (
    <ImageScene scene={scene} accentColor={accentColor} />
  ),
  'kinetic-text': ({ scene, accentColor }) => (
    <KineticTextScene scene={scene} accentColor={accentColor} />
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
  cosmos: ({ scene, accentColor }) => (
    <CosmosVisualScene scene={scene} accentColor={accentColor} />
  ),
  webview: ({ scene, accentColor }) => (
    <WebViewVisualScene scene={scene} accentColor={accentColor} />
  ),
  'react-tree': ({ scene, accentColor }) => (
    <ReactTreeDiagramScene scene={scene} accentColor={accentColor} />
  ),
};

export function resolveSceneRenderer(scene: SceneItem): SceneRenderer {
  if (scene.type === 'custom' && scene.packId && CUSTOM_PACKS[scene.packId]) {
    return CUSTOM_PACKS[scene.packId]!;
  }
  if (scene.type === 'cosmos-visual') {
    return CUSTOM_PACKS.cosmos!;
  }
  if (scene.type === 'webview-visual') {
    return CUSTOM_PACKS.webview!;
  }
  if (scene.type === 'react-tree-diagram') {
    return CUSTOM_PACKS['react-tree']!;
  }
  return BUILT_IN_SCENES[scene.type] ?? BUILT_IN_SCENES['kinetic-text']!;
}
