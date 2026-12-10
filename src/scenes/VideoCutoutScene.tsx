import React from 'react';
import { colorCorrection } from '@remotion/effects/color-correction';
import { Video } from '@remotion/media';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { useSceneDuration } from '../core/SceneContext';
import { resolveAssetSrc, withAlpha } from '../core/assets';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { SceneItem, ThemePreset } from '../core/types';
import { Backdrop } from '../primitives/Backdrop';
import { SceneHeader } from '../primitives/SceneHeader';

export interface VideoCutoutSceneProps {
  scene: SceneItem;
  accentColor: string;
  theme?: ThemePreset;
}

export const VideoCutoutScene: React.FC<VideoCutoutSceneProps> = ({
  scene,
  accentColor,
  theme = 'dark-tech',
}) => {
  const frame = useCurrentFrame();
  const sceneDuration = useSceneDuration();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];
  const scale = layout.scaleFactor;

  const cfg = scene.videoCutout;
  const videoSrc = cfg?.videoPath ? resolveAssetSrc(cfg.videoPath) : '';
  const ringSize = Math.round(Math.min(layout.width, layout.height) * 0.72);

  // Responsive giant editorial typography that fits inside portrait, square, and landscape viewports
  const displayTopSize = Math.min(
    Math.round(layout.width * 0.125),
    Math.round(156 * scale)
  );
  const displayBottomSize = Math.min(
    Math.round(layout.width * 0.135),
    Math.round(168 * scale)
  );
  const displayTopOffset = Math.round(
    (layout.isLandscape ? 170 : layout.isTallPortrait ? 260 : 190) * scale
  );

  return (
    <AbsoluteFill>
      <Backdrop
        accentColor={accentColor}
        theme={theme}
        imagePath={scene.imagePath}
      />

      {/* Glowing Studio Halo Ring behind Subject */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '52%',
          width: ringSize,
          height: ringSize,
          marginLeft: -ringSize / 2,
          marginTop: -ringSize / 2,
          borderRadius: '50%',
          border: `2px solid ${withAlpha(accentColor, 0.34)}`,
          boxShadow: `0 0 ${Math.round(90 * scale)}px ${withAlpha(accentColor, 0.2)}`,
          transform: `scale(${interpolate(
            frame,
            [0, sceneDuration],
            [0.94, 1.06],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          ).toFixed(4)}) rotate(${interpolate(
            frame,
            [0, sceneDuration],
            [0, 45],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          ).toFixed(1)}deg)`,
        }}
      />

      {/* Giant Editorial Typography BEHIND the Matted Person */}
      {cfg?.headlineTop || cfg?.headlineBottom ? (
        <div
          style={{
            position: 'absolute',
            top: displayTopOffset,
            left: layout.padX,
            right: layout.padX,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          {cfg.headlineTop ? (
            <div
              style={{
                fontSize: displayTopSize,
                fontWeight: 900,
                lineHeight: 0.92,
                letterSpacing: '-0.05em',
                textTransform: 'uppercase',
                color: withAlpha(
                  palette.textPrimary,
                  palette.isLight ? 0.86 : 0.85
                ),
                textAlign: 'center',
                maxWidth: '100%',
                overflowWrap: 'break-word',
              }}
            >
              {cfg.headlineTop}
            </div>
          ) : null}
          {cfg.headlineBottom ? (
            <div
              style={{
                fontSize: displayBottomSize,
                fontWeight: 900,
                lineHeight: 0.92,
                letterSpacing: '-0.05em',
                textTransform: 'uppercase',
                color: 'transparent',
                WebkitTextStroke: `${Math.max(2, Math.round(3 * scale))}px ${withAlpha(
                  accentColor,
                  palette.isLight ? 0.72 : 0.58
                )}`,
                textAlign: 'center',
                maxWidth: '100%',
                overflowWrap: 'break-word',
              }}
            >
              {cfg.headlineBottom}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Matted Subject Video Layer */}
      {videoSrc ? (
        <AbsoluteFill style={{ overflow: 'hidden' }}>
          <Video
            src={videoSrc}
            objectFit="cover"
            muted={Boolean(scene.audioPath)}
            style={{
              width: '100%',
              height: '100%',
              transform: `scale(${interpolate(
                frame,
                [0, sceneDuration],
                [1, 1.05],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
              ).toFixed(4)})`,
            }}
            effects={[
              colorCorrection({
                exposure: cfg?.exposure ?? 0.12,
                temperature: 0.06,
                contrast: cfg?.contrast ?? 1.12,
                shadows: 0.08,
                highlights: -0.06,
                saturation: cfg?.saturation ?? 1.08,
                vibrance: 0.16,
              }),
            ]}
          />
        </AbsoluteFill>
      ) : null}

      <SceneHeader
        badge={scene.badge}
        headline={scene.headline}
        subtext={scene.subtext}
        accentColor={accentColor}
        theme={theme}
      />
    </AbsoluteFill>
  );
};
