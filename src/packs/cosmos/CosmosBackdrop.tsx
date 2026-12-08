import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

interface StarSpec {
  id: number;
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  color: string;
}

const STARS: StarSpec[] = Array.from({ length: 36 }, (_, index) => ({
  id: index,
  x: ((index * 197 + 43) % 1020) + 30,
  y: ((index * 313 + 71) % 1840) + 40,
  r: index % 5 === 0 ? 3.2 : index % 2 === 0 ? 2.1 : 1.4,
  speed: index % 3 === 0 ? 0.28 : 0.12,
  phase: index * 0.7,
  color: index % 6 === 0 ? '#FACC15' : index % 4 === 0 ? '#38BDF8' : '#E2E8F0',
}));

export const CosmosBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const nebulaShift = Math.sin(frame * 0.015) * 28;

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 24%, #131B3A 0%, #070B1E 54%, #03050F 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle nebula glow */}
      <div
        style={{
          position: 'absolute',
          top: 260,
          left: -140,
          width: 720,
          height: 720,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(129, 140, 248, 0.16) 0%, transparent 70%)',
          transform: `translate3d(${nebulaShift.toFixed(2)}px, 0, 0)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 240,
          right: -140,
          width: 680,
          height: 680,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.14) 0%, transparent 70%)',
          transform: `translate3d(${(-nebulaShift).toFixed(2)}px, 0, 0)`,
        }}
      />

      {/* Subtle coordinate grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(148, 163, 184, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.045) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      {/* Parallax twinkling starfield */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        {STARS.map((star) => {
          const y = ((star.y - frame * star.speed) % 1920 + 1920) % 1920;
          const opacity = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.07 + star.phase));
          return (
            <circle
              key={star.id}
              cx={star.x}
              cy={y}
              r={star.r}
              fill={star.color}
              opacity={opacity}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
