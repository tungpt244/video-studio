import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';

interface WebViewBackdropProps {
  accentColor: string;
  imagePath?: string;
}

/**
 * Bright, airy Apple/SaaS Clean Light Studio backdrop with organic pastel mesh
 * orbs driven by simplex noise and a subtle architectural dot-grid.
 */
export const WebViewBackdrop: React.FC<WebViewBackdropProps> = ({
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(fps, 1);

  const orb1X = noise2D('light-orb-1x', t * 0.14, 0) * 65;
  const orb1Y = noise2D('light-orb-1y', 0, t * 0.14) * 40;
  const orb2X = noise2D('light-orb-2x', t * 0.12, 3.1) * 75;
  const orb2Y = noise2D('light-orb-2y', 2.4, t * 0.12) * 45;
  const orb3X = noise2D('light-orb-3x', t * 0.1, 7.2) * 55;
  const orb3Y = noise2D('light-orb-3y', 5.8, t * 0.1) * 35;

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(155deg, #FAFCFF 0%, #F2F6FC 52%, #EBF2FC 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Top-right soft sky-blue studio glow */}
      <div
        style={{
          position: 'absolute',
          top: -180,
          right: -120,
          width: 820,
          height: 620,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentColor}26 0%, ${accentColor}0A 48%, transparent 72%)`,
          filter: 'blur(48px)',
          transform: `translate3d(${orb1X.toFixed(1)}px, ${orb1Y.toFixed(1)}px, 0)`,
        }}
      />

      {/* Bottom-left soft indigo pastel wash */}
      <div
        style={{
          position: 'absolute',
          bottom: -200,
          left: -140,
          width: 780,
          height: 580,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, rgba(99, 102, 241, 0.04) 50%, transparent 72%)',
          filter: 'blur(52px)',
          transform: `translate3d(${orb2X.toFixed(1)}px, ${orb2Y.toFixed(1)}px, 0)`,
        }}
      />

      {/* Center-right subtle emerald-mint highlight */}
      <div
        style={{
          position: 'absolute',
          top: 320,
          left: 880,
          width: 620,
          height: 460,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.11) 0%, transparent 68%)',
          filter: 'blur(56px)',
          transform: `translate3d(${orb3X.toFixed(1)}px, ${orb3Y.toFixed(1)}px, 0)`,
        }}
      />

      {/* Subtle architectural Figma/Linear dot-grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(rgba(15, 23, 42, 0.075) 1.25px, transparent 1.25px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Soft white studio top light wash for crisp header legibility */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0) 24%, rgba(241, 245, 249, 0.45) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
