import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AmbientParticles } from '../primitives/AmbientParticles';
import { FpsHudOverlay } from '../primitives/FpsHudOverlay';
import type { SceneItem } from '../core/types';

interface ImageSceneProps {
  scene: SceneItem;
  accentColor: string;
}

export const ImageScene: React.FC<ImageSceneProps> = ({ scene, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const direction = scene.kenBurns ?? 'zoom-in';
  const progress = interpolate(frame, [0, Math.max(durationInFrames, 1)], [0, 1], {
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

  switch (direction) {
    case 'zoom-in':
      scale = interpolate(progress, [0, 1], [1.03, 1.15]) + introScaleBoost;
      translateY = interpolate(progress, [0, 1], [10, -10]);
      break;
    case 'zoom-out':
      scale = interpolate(progress, [0, 1], [1.15, 1.03]) + introScaleBoost;
      translateY = interpolate(progress, [0, 1], [-10, 10]);
      break;
    case 'pan-left':
      scale = 1.13 + introScaleBoost;
      translateX = interpolate(progress, [0, 1], [36, -36]);
      break;
    case 'pan-right':
      scale = 1.13 + introScaleBoost;
      translateX = interpolate(progress, [0, 1], [-36, 36]);
      break;
  }

  const headerEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 135 },
  });

  const headerTranslateY = interpolate(headerEnter, [0, 1], [-26, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#090D16', overflow: 'hidden' }}>
      {scene.imagePath ? (
        <Img
          src={staticFile(scene.imagePath)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(
              2
            )}px, 0) scale(${scale.toFixed(4)})`,
          }}
        />
      ) : null}

      {/* Top & bottom cinematic gradient scrim for text legibility */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 10, 20, 0.82) 0%, rgba(6, 10, 20, 0.14) 30%, rgba(6, 10, 20, 0.22) 56%, rgba(6, 10, 20, 0.9) 100%)',
        }}
      />

      <AmbientParticles accentColor={accentColor} />

      {scene.headline ? (
        <div
          style={{
            position: 'absolute',
            top: 130,
            left: 64,
            right: 64,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 14,
            opacity: headerEnter,
            transform: `translate3d(0, ${headerTranslateY.toFixed(2)}px, 0)`,
          }}
        >
          {scene.badge ? (
            <div
              style={{
                backgroundColor: accentColor,
                color: '#060A14',
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                padding: '9px 22px',
                borderRadius: 999,
              }}
            >
              {scene.badge}
            </div>
          ) : null}

          <div
            style={{
              color: '#FFFFFF',
              fontSize: 62,
              fontWeight: 800,
              lineHeight: 1.16,
              textShadow: '0 8px 28px rgba(0, 0, 0, 0.72)',
            }}
          >
            {scene.headline}
          </div>

          {scene.subtext ? (
            <div
              style={{
                color: 'rgba(241, 245, 249, 0.92)',
                fontSize: 32,
                fontWeight: 500,
                lineHeight: 1.35,
                textShadow: '0 4px 16px rgba(0, 0, 0, 0.65)',
              }}
            >
              {scene.subtext}
            </div>
          ) : null}
        </div>
      ) : null}

      {scene.hudType ? (
        <FpsHudOverlay
          mode={scene.hudType}
          accentColor={accentColor}
          checklist={scene.checklist}
        />
      ) : null}
    </AbsoluteFill>
  );
};
