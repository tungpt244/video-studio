import React, { createContext, useContext } from 'react';
import { useVideoConfig } from 'remotion';
import type { CaptionStyle, SceneItem, ThemePreset } from './types';

export interface SceneContextValue {
  scene: SceneItem | null;
  sceneDurationInFrames: number;
  accentColor: string;
  theme: ThemePreset;
  captionStyle: CaptionStyle;
  sfxEnabled: boolean;
}

const SceneContext = createContext<SceneContextValue | null>(null);

export interface SceneProviderProps {
  value: SceneContextValue;
  children: React.ReactNode;
}

export const SceneProvider: React.FC<SceneProviderProps> = ({
  value,
  children,
}) => {
  return (
    <SceneContext.Provider value={value}>{children}</SceneContext.Provider>
  );
};

/**
 * Returns the active scene's duration in frames (NOT the total video duration).
 * Falls back to `useVideoConfig().durationInFrames` if rendered outside `<SceneProvider>`.
 */
export function useSceneDuration(): number {
  const ctx = useContext(SceneContext);
  const { durationInFrames } = useVideoConfig();
  if (ctx) {
    return Math.max(1, ctx.sceneDurationInFrames);
  }
  return Math.max(1, durationInFrames);
}

/**
 * Returns the current scene context with safe defaults when used standalone.
 */
export function useSceneContext(): SceneContextValue {
  const ctx = useContext(SceneContext);
  const { durationInFrames } = useVideoConfig();
  if (ctx) {
    return ctx;
  }
  return {
    scene: null,
    sceneDurationInFrames: Math.max(1, durationInFrames),
    accentColor: '#38BDF8',
    theme: 'dark-tech',
    captionStyle: 'karaoke-pill',
    sfxEnabled: true,
  };
}
