import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { THEME_PALETTES } from '../core/layout';
import type { ThemePreset } from '../core/types';

interface BackdropProps {
  accentColor: string;
  theme?: ThemePreset;
  imagePath?: string;
}

export const Backdrop: React.FC<BackdropProps> = ({
  accentColor,
  theme = 'dark-tech',
  imagePath,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const palette = THEME_PALETTES[theme];

  const imgScale = interpolate(
    frame,
    [0, Math.max(durationInFrames, 1)],
    [1.02, 1.09],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const glowX = interpolate(
    frame,
    [0, Math.max(durationInFrames, 1)],
    [-40, 40],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, ${palette.bgSecondary} 0%, ${palette.bgPrimary} 72%)`,
        overflow: 'hidden',
      }}
    >
      {imagePath ? (
        <Img
          src={staticFile(imagePath)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: theme === 'clean-light' ? 0.14 : 0.22,
            transform: `scale(${imgScale.toFixed(4)})`,
          }}
        />
      ) : null}

      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${palette.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${palette.gridColor} 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: -160,
          left: '30%',
          width: 700,
          height: 440,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentColor}26 0%, transparent 70%)`,
          filter: 'blur(60px)',
          transform: `translate3d(${glowX.toFixed(1)}px, 0, 0)`,
        }}
      />

      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${palette.scrimTop} 0%, transparent 30%, transparent 72%, ${palette.scrimBottom} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
