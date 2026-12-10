import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { withAlpha } from '../core/assets';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { ThemePreset } from '../core/types';

export interface SceneHeaderProps {
  badge?: string;
  headline?: string;
  subtext?: string;
  accentColor: string;
  theme?: ThemePreset;
  /**
   * When `false`, renders in normal flex flow (used by `SceneFrame` so multi-line
   * headlines never collide with stage content). Defaults to `true` for legacy absolute overlays.
   */
  positioned?: boolean;
  align?: 'left' | 'center';
}

export const SceneHeader: React.FC<SceneHeaderProps> = ({
  badge,
  headline,
  subtext,
  accentColor,
  theme = 'dark-tech',
  positioned = true,
  align = 'left',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];

  if (!badge && !headline && !subtext) {
    return null;
  }

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  const translateY = interpolate(enter, [0, 1], [-18, 0]);
  const scale = layout.scaleFactor;

  const positionStyle: React.CSSProperties = positioned
    ? {
        position: 'absolute',
        top: layout.headerTop,
        left: layout.padX,
        right: layout.padX,
      }
    : {
        position: 'relative',
        width: '100%',
        flexShrink: 0,
      };

  return (
    <div
      style={{
        ...positionStyle,
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        textAlign: align,
        gap: Math.round(8 * scale),
        opacity: enter,
        transform: `translate3d(0, ${translateY.toFixed(2)}px, 0)`,
        pointerEvents: 'none',
        zIndex: 4,
      }}
    >
      {badge ? (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: Math.round(8 * scale),
            padding: `${Math.round(5 * scale)}px ${Math.round(16 * scale)}px`,
            borderRadius: 999,
            backgroundColor: withAlpha(accentColor, palette.isLight ? 0.12 : 0.16),
            border: `1px solid ${withAlpha(accentColor, 0.42)}`,
            color: accentColor,
            fontSize: layout.badgeSize,
            fontWeight: 800,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          <span
            style={{
              width: Math.max(6, Math.round(8 * scale)),
              height: Math.max(6, Math.round(8 * scale)),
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
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            textShadow: palette.textShadow,
            maxWidth: '100%',
            overflowWrap: 'break-word',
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
            lineHeight: 1.35,
            maxWidth: align === 'center' ? '92%' : '100%',
            overflowWrap: 'break-word',
          }}
        >
          {subtext}
        </div>
      ) : null}
    </div>
  );
};
