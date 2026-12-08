import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { ThemePreset } from '../core/types';

interface SceneHeaderProps {
  badge?: string;
  headline?: string;
  subtext?: string;
  accentColor: string;
  theme?: ThemePreset;
}

export const SceneHeader: React.FC<SceneHeaderProps> = ({
  badge,
  headline,
  subtext,
  accentColor,
  theme = 'dark-tech',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  const translateY = interpolate(enter, [0, 1], [-18, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: layout.headerTop,
        left: layout.padX,
        right: layout.padX,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 8,
        opacity: enter,
        transform: `translate3d(0, ${translateY.toFixed(2)}px, 0)`,
        pointerEvents: 'none',
      }}
    >
      {badge ? (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 16px',
            borderRadius: 999,
            backgroundColor: `${accentColor}1E`,
            border: `1px solid ${accentColor}66`,
            color: accentColor,
            fontSize: layout.badgeSize,
            fontWeight: 800,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: accentColor,
              display: 'inline-block',
            }}
          />
          {badge}
        </div>
      ) : null}

      {headline ? (
        <div
          style={{
            color: palette.textPrimary,
            fontSize: layout.headlineSize,
            fontWeight: 800,
            lineHeight: 1.14,
            letterSpacing: '-0.02em',
            textShadow:
              theme === 'clean-light'
                ? 'none'
                : '0 6px 24px rgba(0, 0, 0, 0.7)',
          }}
        >
          {headline}
        </div>
      ) : null}

      {subtext ? (
        <div
          style={{
            color: palette.textMuted,
            fontSize: layout.subtextSize,
            fontWeight: 500,
            lineHeight: 1.32,
          }}
        >
          {subtext}
        </div>
      ) : null}
    </div>
  );
};
