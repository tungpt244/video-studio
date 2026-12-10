import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useSceneDuration } from '../core/SceneContext';
import { getContrastTextColor, withAlpha } from '../core/assets';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { SceneItem, ThemePreset } from '../core/types';
import { SceneFrame } from '../primitives/SceneFrame';

export interface KineticTextSceneProps {
  scene: SceneItem;
  accentColor: string;
  theme?: ThemePreset;
}

export const KineticTextScene: React.FC<KineticTextSceneProps> = ({
  scene,
  accentColor,
  theme = 'dark-tech',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneDuration = useSceneDuration();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];
  const scale = layout.scaleFactor;

  const headlineDelay = Math.round(fps * 0.08);
  const subtextDelay = Math.round(fps * 0.2);

  const badgeSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  const headlineSpring = spring({
    frame: Math.max(0, frame - headlineDelay),
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const subtextSpring = spring({
    frame: Math.max(0, frame - subtextDelay),
    fps,
    config: { damping: 20, stiffness: 110 },
  });

  const orbOffset = Math.round(44 * scale);
  const orbShift = interpolate(
    frame,
    [0, sceneDuration],
    [-orbOffset, orbOffset],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const badgeTextColor = getContrastTextColor(accentColor);
  const headlineSize = Math.round(
    (layout.isLandscape ? 58 : layout.isTallPortrait ? 66 : 54) * scale
  );
  const subtextSize = Math.round(
    (layout.isLandscape ? 28 : layout.isTallPortrait ? 34 : 28) * scale
  );
  const badgeFontSize = Math.round((layout.isLandscape ? 20 : 24) * scale);

  return (
    <SceneFrame
      hideHeader
      accentColor={accentColor}
      theme={theme}
      imagePath={scene.imagePath}
      backgroundLayer={
        <div
          style={{
            position: 'absolute',
            top: layout.isLandscape ? '10%' : '14%',
            right: -Math.round(110 * scale),
            width: Math.round(480 * scale),
            height: Math.round(480 * scale),
            borderRadius: '50%',
            background: `radial-gradient(circle, ${withAlpha(
              accentColor,
              palette.isLight ? 0.16 : 0.22
            )} 0%, transparent 70%)`,
            transform: `translate3d(0, ${orbShift.toFixed(1)}px, 0)`,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
      }
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          width: '100%',
          maxWidth: layout.isLandscape ? Math.round(layout.width * 0.78) : '100%',
          gap: Math.round((layout.isLandscape ? 24 : 28) * scale),
          padding: `${Math.round((layout.isLandscape ? 44 : 48) * scale)}px ${Math.round(
            (layout.isLandscape ? 52 : 44) * scale
          )}px`,
          borderRadius: Math.round(32 * scale),
          backgroundColor: palette.surface,
          border: `2px solid ${withAlpha(accentColor, palette.isLight ? 0.35 : 0.38)}`,
          boxShadow: palette.shadow,
          boxSizing: 'border-box',
        }}
      >
        {scene.badge ? (
          <div
            style={{
              backgroundColor: accentColor,
              color: badgeTextColor,
              fontSize: badgeFontSize,
              fontWeight: 800,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              padding: `${Math.round(9 * scale)}px ${Math.round(22 * scale)}px`,
              borderRadius: 999,
              opacity: badgeSpring,
              transform: `scale(${interpolate(badgeSpring, [0, 1], [0.85, 1]).toFixed(4)})`,
            }}
          >
            {scene.badge}
          </div>
        ) : null}

        <div
          style={{
            color: palette.textPrimary,
            fontSize: headlineSize,
            fontWeight: 800,
            lineHeight: 1.16,
            letterSpacing: '-0.02em',
            opacity: headlineSpring,
            transform: `translate3d(0, ${interpolate(
              headlineSpring,
              [0, 1],
              [30 * scale, 0]
            ).toFixed(2)}px, 0)`,
            overflowWrap: 'break-word',
            maxWidth: '100%',
          }}
        >
          {scene.headline ?? scene.narration}
        </div>

        <div
          style={{
            width: Math.round(128 * scale),
            height: Math.max(5, Math.round(7 * scale)),
            borderRadius: 999,
            backgroundColor: accentColor,
            opacity: headlineSpring,
          }}
        />

        {scene.subtext ? (
          <div
            style={{
              color: palette.textMuted,
              fontSize: subtextSize,
              fontWeight: 500,
              lineHeight: 1.42,
              opacity: subtextSpring,
              transform: `translate3d(0, ${interpolate(
                subtextSpring,
                [0, 1],
                [22 * scale, 0]
              ).toFixed(2)}px, 0)`,
              overflowWrap: 'break-word',
              maxWidth: '100%',
            }}
          >
            {scene.subtext}
          </div>
        ) : null}
      </div>
    </SceneFrame>
  );
};
