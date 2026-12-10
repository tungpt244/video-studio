import React from 'react';
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from 'remotion';
import { useSceneDuration } from '../core/SceneContext';
import { resolveAssetSrc, withAlpha } from '../core/assets';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { ThemePreset } from '../core/types';

export interface BackdropProps {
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
  const sceneDuration = useSceneDuration();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];
  const scale = layout.scaleFactor;

  const imgScale = interpolate(frame, [0, sceneDuration], [1.02, 1.09], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const glowShift = Math.round(40 * scale);
  const glowX = interpolate(
    frame,
    [0, sceneDuration],
    [-glowShift, glowShift],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const imgSrc = imagePath ? resolveAssetSrc(imagePath) : '';
  const gridSize = Math.max(32, Math.round(64 * scale));

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, ${palette.bgSecondary} 0%, ${palette.bgPrimary} 72%)`,
        overflow: 'hidden',
      }}
    >
      {imgSrc ? (
        <Img
          src={imgSrc}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: palette.isLight ? 0.14 : 0.22,
            transform: `scale(${imgScale.toFixed(4)})`,
          }}
        />
      ) : null}

      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${palette.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${palette.gridColor} 1px, transparent 1px)`,
          backgroundSize: `${gridSize}px ${gridSize}px`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: -Math.round(160 * scale),
          left: '28%',
          width: Math.round(700 * scale),
          height: Math.round(440 * scale),
          borderRadius: '50%',
          background: `radial-gradient(circle, ${withAlpha(
            accentColor,
            palette.isLight ? 0.14 : 0.18
          )} 0%, transparent 70%)`,
          filter: `blur(${Math.round(60 * scale)}px)`,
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
