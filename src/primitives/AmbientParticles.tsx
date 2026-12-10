import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { withAlpha } from '../core/assets';

export interface AmbientParticlesProps {
  accentColor: string;
}

interface ParticleSpec {
  id: number;
  baseXRatio: number;
  baseYRatio: number;
  size: number;
  speedXPerSec: number;
  speedYPerSec: number;
  phase: number;
  opacity: number;
}

const PARTICLES: ParticleSpec[] = Array.from({ length: 14 }, (_, index) => ({
  id: index,
  baseXRatio: (((index * 173) % 900) + 50) / 1000,
  baseYRatio: (((index * 277) % 900) + 50) / 1000,
  size: 4 + (index % 4) * 2.5,
  speedXPerSec: (index % 2 === 0 ? 1 : -1) * (20 + (index % 3) * 14),
  speedYPerSec: -(32 + (index % 4) * 16),
  phase: index * 0.85,
  opacity: 0.16 + (index % 4) * 0.08,
}));

export const AmbientParticles: React.FC<AmbientParticlesProps> = ({
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const timeSec = frame / Math.max(fps, 1);
  const scale = Math.min(width, height) / 1080;

  const sweepPeriodSec = 6;
  const sweepProgress = (timeSec % sweepPeriodSec) / sweepPeriodSec;
  const beamWidth = Math.round(340 * scale);
  const beamX = interpolate(
    sweepProgress,
    [0, 1],
    [-beamWidth * 1.2, width + beamWidth * 0.6],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Soft moving light sweep */}
      <div
        style={{
          position: 'absolute',
          top: -Math.round(height * 0.15),
          left: 0,
          width: beamWidth,
          height: Math.round(height * 1.35),
          background: `linear-gradient(90deg, transparent 0%, ${withAlpha(
            accentColor,
            0.08
          )} 50%, transparent 100%)`,
          transform: `translate3d(${beamX.toFixed(1)}px, 0, 0) rotate(14deg)`,
        }}
      />

      {PARTICLES.map((p) => {
        const dx =
          p.speedXPerSec * timeSec * scale +
          Math.sin(timeSec * 1.8 + p.phase) * 18 * scale;
        const dy = p.speedYPerSec * timeSec * scale;
        const x = (((p.baseXRatio * width + dx) % width) + width) % width;
        const y = (((p.baseYRatio * height + dy) % height) + height) % height;
        const pulse = 0.75 + 0.25 * Math.sin(timeSec * 3.6 + p.phase);
        const dotSize = Math.max(2, p.size * scale);

        return (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: dotSize,
              height: dotSize,
              borderRadius: '50%',
              backgroundColor: accentColor,
              opacity: p.opacity * pulse,
              boxShadow: `0 0 ${(dotSize * 3).toFixed(1)}px ${accentColor}`,
              transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
