import React from 'react';
import { colorCorrection } from '@remotion/effects/color-correction';
import { Video } from '@remotion/media';
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useViewportLayout } from '../core/layout';
import type { SceneItem, ThemePreset } from '../core/types';
import { Backdrop } from '../primitives/Backdrop';
import { SceneHeader } from '../primitives/SceneHeader';

interface VideoCutoutSceneProps {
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
  const { durationInFrames } = useVideoConfig();
  const layout = useViewportLayout();

  const cfg = scene.videoCutout;
  const ringSize = Math.round(Math.min(layout.width, layout.height) * 0.74);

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
          border: `2px solid ${accentColor}4D`,
          boxShadow: `0 0 90px ${accentColor}2E`,
          transform: `scale(${interpolate(
            frame,
            [0, Math.max(durationInFrames, 1)],
            [0.94, 1.06],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          ).toFixed(4)}) rotate(${interpolate(
            frame,
            [0, Math.max(durationInFrames, 1)],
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
            top: layout.isLandscape ? 180 : 250,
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
                fontSize: layout.isLandscape ? 160 : 176,
                fontWeight: 900,
                lineHeight: 0.9,
                letterSpacing: '-0.05em',
                textTransform: 'uppercase',
                color: 'rgba(248, 250, 252, 0.85)',
                textAlign: 'center',
              }}
            >
              {cfg.headlineTop}
            </div>
          ) : null}
          {cfg.headlineBottom ? (
            <div
              style={{
                fontSize: layout.isLandscape ? 172 : 188,
                fontWeight: 900,
                lineHeight: 0.9,
                letterSpacing: '-0.05em',
                textTransform: 'uppercase',
                color: 'transparent',
                WebkitTextStroke: `3px ${accentColor}8C`,
                textAlign: 'center',
              }}
            >
              {cfg.headlineBottom}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Matted Subject Video Layer */}
      {cfg?.videoPath ? (
        <AbsoluteFill style={{ overflow: 'hidden' }}>
          <Video
            src={staticFile(cfg.videoPath)}
            objectFit="cover"
            muted={Boolean(scene.audioPath)}
            style={{
              width: '100%',
              height: '100%',
              transform: `scale(${interpolate(
                frame,
                [0, Math.max(durationInFrames, 1)],
                [1, 1.05],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
              ).toFixed(4)})`,
            }}
            effects={[
              colorCorrection({
                exposure: cfg.exposure ?? 0.12,
                temperature: 0.06,
                contrast: cfg.contrast ?? 1.12,
                shadows: 0.08,
                highlights: -0.06,
                saturation: cfg.saturation ?? 1.08,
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
