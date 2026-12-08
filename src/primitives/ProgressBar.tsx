import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { useViewportLayout } from '../core/layout';
import type { ThemePreset } from '../core/types';

interface ProgressBarProps {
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
        backgroundColor:
          theme === 'clean-light'
            ? 'rgba(15, 23, 42, 0.1)'
            : 'rgba(255, 255, 255, 0.18)',
        overflow: 'hidden',
        zIndex: 30,
      }}
    >
      <div
        style={{
          width: `${widthPercent}%`,
          height: '100%',
          backgroundColor: accentColor,
          borderRadius: 999,
        }}
      />
    </div>
  );
};
