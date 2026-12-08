import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { SceneItem } from '../types/storyboard';

interface KineticTextSceneProps {
  scene: SceneItem;
  accentColor: string;
}

export const KineticTextScene: React.FC<KineticTextSceneProps> = ({
  scene,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgeSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  const headlineSpring = spring({
    frame: Math.max(0, frame - 5),
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const subtextSpring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 20, stiffness: 110 },
  });

  const orbShift = interpolate(frame, [0, 180], [-40, 40], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 20% 15%, #172554 0%, #090D1A 52%, #04070F 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '120px 72px 420px 72px',
        overflow: 'hidden',
      }}
    >
      {/* Subtle geometric accent glow */}
      <div
        style={{
          position: 'absolute',
          top: 260,
          right: -120,
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentColor}33 0%, transparent 70%)`,
          translate: `0px ${orbShift}px`,
        }}
      />

      {/* Subtle grid texture */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          width: '100%',
          gap: 32,
          padding: '56px 52px',
          borderRadius: 36,
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          border: `2px solid ${accentColor}55`,
          boxShadow: '0 24px 72px rgba(0, 0, 0, 0.45)',
        }}
      >
        {scene.badge ? (
          <div
            style={{
              backgroundColor: accentColor,
              color: '#060A14',
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              padding: '12px 26px',
              borderRadius: 999,
              opacity: badgeSpring,
              scale: `${interpolate(badgeSpring, [0, 1], [0.85, 1])}`,
            }}
          >
            {scene.badge}
          </div>
        ) : null}

        <div
          style={{
            color: '#F8FAFC',
            fontSize: 74,
            fontWeight: 800,
            lineHeight: 1.18,
            opacity: headlineSpring,
            translate: `0px ${interpolate(headlineSpring, [0, 1], [36, 0])}px`,
          }}
        >
          {scene.headline ?? scene.narration}
        </div>

        <div
          style={{
            width: 140,
            height: 8,
            borderRadius: 999,
            backgroundColor: accentColor,
            opacity: headlineSpring,
          }}
        />

        {scene.subtext ? (
          <div
            style={{
              color: '#CBD5E1',
              fontSize: 40,
              fontWeight: 500,
              lineHeight: 1.45,
              opacity: subtextSpring,
              translate: `0px ${interpolate(subtextSpring, [0, 1], [24, 0])}px`,
            }}
          >
            {scene.subtext}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
