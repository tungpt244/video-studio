import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useSceneDuration } from '../core/SceneContext';
import { getContrastTextColor, resolveAssetSrc } from '../core/assets';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { SceneItem, ThemePreset } from '../core/types';
import { AmbientParticles } from '../primitives/AmbientParticles';
import { Backdrop } from '../primitives/Backdrop';
import { FpsHudOverlay } from '../primitives/FpsHudOverlay';
import { SceneHeader } from '../primitives/SceneHeader';

export interface ImageSceneProps {
  scene: SceneItem;
  accentColor: string;
  theme?: ThemePreset;
  sfxEnabled?: boolean;
}

export const ImageScene: React.FC<ImageSceneProps> = ({
  scene,
  accentColor,
  theme = 'dark-tech',
  sfxEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneDuration = useSceneDuration();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];
  const scaleFactor = layout.scaleFactor;

  const direction = scene.kenBurns ?? 'zoom-in';
  const progress = interpolate(frame, [0, sceneDuration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  const punchIn = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 120 },
  });
  const introScaleBoost = interpolate(punchIn, [0, 1], [0.035, 0]);

  let scale = 1.04;
  let translateX = 0;
  let translateY = 0;
  const panXAmount = Math.round(36 * scaleFactor);
  const panYAmount = Math.round(10 * scaleFactor);

  switch (direction) {
    case 'zoom-in':
      scale = interpolate(progress, [0, 1], [1.03, 1.14]) + introScaleBoost;
      translateY = interpolate(progress, [0, 1], [panYAmount, -panYAmount]);
      break;
    case 'zoom-out':
      scale = interpolate(progress, [0, 1], [1.14, 1.03]) + introScaleBoost;
      translateY = interpolate(progress, [0, 1], [-panYAmount, panYAmount]);
      break;
    case 'pan-left':
      scale = 1.12 + introScaleBoost;
      translateX = interpolate(progress, [0, 1], [panXAmount, -panXAmount]);
      break;
    case 'pan-right':
      scale = 1.12 + introScaleBoost;
      translateX = interpolate(progress, [0, 1], [-panXAmount, panXAmount]);
      break;
  }

  const headerEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 135 },
  });
  const headerTranslateY = interpolate(
    headerEnter,
    [0, 1],
    [-22 * scaleFactor, 0]
  );

  const imgSrc = scene.imagePath ? resolveAssetSrc(scene.imagePath) : '';
  const badgeTextColor = getContrastTextColor(accentColor);

  return (
    <AbsoluteFill style={{ backgroundColor: palette.bgPrimary, overflow: 'hidden' }}>
      {imgSrc ? (
        <>
          <Img
            src={imgSrc}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(
                2
              )}px, 0) scale(${scale.toFixed(4)})`,
            }}
          />

          {/* Cinematic gradient scrim so overlaid text stays crisp over any photo */}
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(180deg, rgba(6, 10, 20, 0.8) 0%, rgba(6, 10, 20, 0.14) 30%, rgba(6, 10, 20, 0.22) 58%, rgba(6, 10, 20, 0.88) 100%)',
            }}
          />
        </>
      ) : (
        <Backdrop accentColor={accentColor} theme={theme} />
      )}

      <AmbientParticles accentColor={accentColor} />

      {imgSrc ? (
        scene.badge || scene.headline || scene.subtext ? (
          <div
            style={{
              position: 'absolute',
              top: layout.headerTop,
              left: layout.padX,
              right: layout.padX,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: Math.round(12 * scaleFactor),
              opacity: headerEnter,
              transform: `translate3d(0, ${headerTranslateY.toFixed(2)}px, 0)`,
              zIndex: 4,
            }}
          >
            {scene.badge ? (
              <div
                style={{
                  backgroundColor: accentColor,
                  color: badgeTextColor,
                  fontSize: layout.badgeSize,
                  fontWeight: 800,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                  padding: `${Math.round(7 * scaleFactor)}px ${Math.round(
                    18 * scaleFactor
                  )}px`,
                  borderRadius: 999,
                }}
              >
                {scene.badge}
              </div>
            ) : null}

            {scene.headline ? (
              <div
                style={{
                  color: '#FFFFFF',
                  fontSize: layout.headlineSize,
                  fontWeight: 800,
                  lineHeight: 1.15,
                  textShadow: '0 8px 28px rgba(0, 0, 0, 0.72)',
                  maxWidth: '100%',
                  overflowWrap: 'break-word',
                }}
              >
                {scene.headline}
              </div>
            ) : null}

            {scene.subtext ? (
              <div
                style={{
                  color: 'rgba(241, 245, 249, 0.92)',
                  fontSize: layout.subtextSize,
                  fontWeight: 500,
                  lineHeight: 1.35,
                  textShadow: '0 4px 16px rgba(0, 0, 0, 0.65)',
                  maxWidth: '100%',
                  overflowWrap: 'break-word',
                }}
              >
                {scene.subtext}
              </div>
            ) : null}
          </div>
        ) : null
      ) : (
        <SceneHeader
          badge={scene.badge}
          headline={scene.headline}
          subtext={scene.subtext}
          accentColor={accentColor}
          theme={theme}
        />
      )}

      {scene.hudType ? (
        <FpsHudOverlay
          mode={scene.hudType}
          accentColor={accentColor}
          checklist={scene.checklist}
          theme={theme}
          sfxEnabled={sfxEnabled}
        />
      ) : null}
    </AbsoluteFill>
  );
};
