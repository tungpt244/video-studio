import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { ThemePreset } from '../core/types';

export interface ProgressBarProps {
  accentColor: string;
  theme?: ThemePreset;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  accentColor,
  theme = 'dark-tech',
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];

  const widthPercent = interpolate(
    frame,
    [0, Math.max(durationInFrames - 1, 1)],
    [0, 100],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  return (
    <div
      style={{
        position: 'absolute',
        top: layout.progressTop,
        left: layout.padX,
        right: layout.padX,
        height: layout.progressHeight,
        borderRadius: 999,
        backgroundColor: palette.isLight
          ? 'rgba(15, 23, 42, 0.12)'
          : 'rgba(255, 255, 255, 0.18)',
        overflow: 'hidden',
        zIndex: 30,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: `${widthPercent.toFixed(3)}%`,
          height: '100%',
          backgroundColor: accentColor,
          borderRadius: 999,
        }}
      />
    </div>
  );
};
