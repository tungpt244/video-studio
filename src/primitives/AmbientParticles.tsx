import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

interface AmbientParticlesProps {
  accentColor: string;
}

interface ParticleSpec {
  id: number;
  baseX: number;
  baseY: number;
  size: number;
  speedX: number;
  speedY: number;
  phase: number;
  opacity: number;
}

const PARTICLES: ParticleSpec[] = Array.from({ length: 14 }, (_, index) => ({
  id: index,
  baseX: ((index * 173) % 960) + 60,
  baseY: ((index * 277) % 1680) + 120,
  size: 4 + (index % 4) * 2.5,
  speedX: ((index % 2 === 0 ? 1 : -1) * (0.35 + (index % 3) * 0.22)),
  speedY: -(0.55 + (index % 4) * 0.25),
  phase: index * 0.85,
  opacity: 0.16 + (index % 4) * 0.08,
}));

export const AmbientParticles: React.FC<AmbientParticlesProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();

  const beamX = interpolate(frame % 360, [0, 360], [-360, 1280], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Soft moving light sweep */}
      <div
        style={{
          position: 'absolute',
          top: -200,
          left: 0,
          width: 340,
          height: 2400,
          background: `linear-gradient(90deg, transparent 0%, ${accentColor}12 50%, transparent 100%)`,
          transform: `translate3d(${beamX}px, 0, 0) rotate(14deg)`,
        }}
      />

      {PARTICLES.map((p) => {
        const dx = p.speedX * frame + Math.sin(frame * 0.03 + p.phase) * 18;
        const dy = p.speedY * frame;
        const x = ((p.baseX + dx) % 1080 + 1080) % 1080;
        const y = ((p.baseY + dy) % 1920 + 1920) % 1920;
        const pulse = 0.75 + 0.25 * Math.sin(frame * 0.06 + p.phase);

        return (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              backgroundColor: accentColor,
              opacity: p.opacity * pulse,
              boxShadow: `0 0 ${p.size * 3}px ${accentColor}`,
              transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
