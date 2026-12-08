import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';

/**
 * Tactile 3D Clay Icon Badge — gives any Lucide icon a soft Apple/SaaS 3D clay
 * puck with inner highlight and colored ambient drop shadow.
 */
export const ClayIconPuck: React.FC<{
  children: React.ReactNode;
  from: string;
  to: string;
  shadowColor: string;
  size?: number;
}> = ({ children, from, to, shadowColor, size = 54 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: Math.round(size * 0.3),
      background: `linear-gradient(145deg, ${from} 0%, ${to} 100%)`,
      boxShadow: `0 12px 24px -6px ${shadowColor}, inset 0 2px 3px rgba(255, 255, 255, 0.65), inset 0 -3px 6px rgba(15, 23, 42, 0.14)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#FFFFFF',
      flexShrink: 0,
    }}
  >
    {children}
  </div>
);

/**
 * 3D Clay Isometric Sealed Package Cube (for "file web đóng gói cố định" / bundle)
 */
export const ClayCubeIllustration: React.FC<{
  size?: number;
  variant?: 'sky' | 'coral' | 'indigo';
  floatSeed?: string;
}> = ({ size = 140, variant = 'coral', floatSeed = 'clay-cube' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(fps, 1);
  const floatY = noise2D(floatSeed, t * 0.6, 0) * 6;

  const colors =
    variant === 'sky'
      ? { top: '#7DD3FC', left: '#0EA5E9', right: '#0284C7', band: '#E0F2FE', shadow: 'rgba(14, 165, 233, 0.25)' }
      : variant === 'indigo'
        ? { top: '#A5B4FC', left: '#6366F1', right: '#4F46E5', band: '#E0E7FF', shadow: 'rgba(99, 102, 241, 0.25)' }
        : { top: '#FDBA74', left: '#FB923C', right: '#EA580C', band: '#FFEDD5', shadow: 'rgba(249, 115, 22, 0.28)' };

  return (
    <div style={{ width: size, height: size, position: 'relative' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 160 160"
        fill="none"
        style={{
          overflow: 'visible',
          transform: `translate3d(0, ${floatY.toFixed(1)}px, 0)`,
          filter: `drop-shadow(0 18px 22px ${colors.shadow})`,
        }}
      >
        <defs>
          <linearGradient id={`top-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor={colors.top} />
          </linearGradient>
        </defs>
        {/* Top isometric face */}
        <path
          d="M80 18 L138 50 L80 82 L22 50 Z"
          fill={colors.top}
        />
        <path
          d="M80 18 L138 50 L80 82 L22 50 Z"
          fill={`url(#top-${variant})`}
          opacity={0.5}
        />
        {/* Left face */}
        <path d="M22 50 L80 82 L80 142 L22 110 Z" fill={colors.left} />
        {/* Right face */}
        <path d="M138 50 L80 82 L80 142 L138 110 Z" fill={colors.right} />
        {/* Glossy tape ribbon across top & front */}
        <path d="M51 34 L109 66 L97 72 L39 40 Z" fill={colors.band} opacity={0.85} />
        <path d="M97 72 L109 66 L109 98 L97 104 Z" fill={colors.band} opacity={0.72} />
        {/* Crisp highlight ridge */}
        <path
          d="M22 50 L80 82 L138 50"
          stroke="#FFFFFF"
          strokeWidth={2.5}
          strokeOpacity={0.55}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

/**
 * 3D Clay Interlocking Spinning Gears + Hourglass SVG for Slow Rebuild Loop
 */
export const ClayBuildGears: React.FC<{ size?: number }> = ({ size = 148 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(fps, 1);
  const angleA = (t * 48) % 360;
  const angleB = (-t * 64) % 360;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      style={{
        overflow: 'visible',
        filter: 'drop-shadow(0 16px 24px rgba(249, 115, 22, 0.24))',
      }}
    >
      <defs>
        <linearGradient id="gearCoral" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="gearSlate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>

      {/* Big Coral Clay Gear */}
      <g transform={`translate(62 84) rotate(${angleA.toFixed(1)})`}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <rect
            key={deg}
            x={-9}
            y={-48}
            width={18}
            height={20}
            rx={5}
            fill="url(#gearCoral)"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx={0} cy={0} r={36} fill="url(#gearCoral)" />
        <circle cx={0} cy={0} r={16} fill="#FFF7ED" />
      </g>

      {/* Small Slate Clay Gear */}
      <g transform={`translate(116 52) rotate(${angleB.toFixed(1)})`}>
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <rect
            key={deg}
            x={-7}
            y={-32}
            width={14}
            height={16}
            rx={4}
            fill="url(#gearSlate)"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx={0} cy={0} r={24} fill="url(#gearSlate)" />
        <circle cx={0} cy={0} r={10} fill="#F8FAFC" />
      </g>
    </svg>
  );
};

/**
 * 3D Clay Developer Laptop Illustration for LAN Bridge (Scene 5)
 */
export const ClayDevLaptop: React.FC<{ width?: number }> = ({ width = 260 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(fps, 1);
  const floatY = Math.sin(t * 1.8) * 4;
  const height = Math.round(width * 0.68);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 280 190"
      fill="none"
      style={{
        overflow: 'visible',
        transform: `translate3d(0, ${floatY.toFixed(1)}px, 0)`,
        filter: 'drop-shadow(0 22px 30px rgba(14, 165, 233, 0.2))',
      }}
    >
      <defs>
        <linearGradient id="lidGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>

      {/* Screen Bezel */}
      <rect
        x={38}
        y={14}
        width={204}
        height={128}
        rx={16}
        fill="url(#lidGrad)"
        stroke="#CBD5E1"
        strokeWidth={2}
      />
      {/* Active Code Screen */}
      <rect x={48} y={24} width={184} height={108} rx={10} fill="url(#screenGrad)" />

      {/* Crisp Abstract Code Lines */}
      <circle cx={62} cy={36} r={3.5} fill="#F87171" />
      <circle cx={74} cy={36} r={3.5} fill="#FBBF24" />
      <circle cx={86} cy={36} r={3.5} fill="#34D399" />

      <rect x={60} y={50} width={54} height={8} rx={4} fill="#38BDF8" />
      <rect x={122} y={50} width={72} height={8} rx={4} fill="#34D399" />
      <rect x={74} y={66} width={96} height={8} rx={4} fill="#818CF8" opacity={0.85} />
      <rect x={74} y={82} width={126} height={8} rx={4} fill="#475569" />
      <rect x={60} y={98} width={84} height={8} rx={4} fill="#34D399" />
      <rect x={152} y={98} width={44} height={8} rx={4} fill="#38BDF8" opacity={0.8} />

      {/* Laptop Base Deck */}
      <path
        d="M16 146 L264 146 L252 168 C249 173 243 176 236 176 L44 176 C37 176 31 173 28 168 Z"
        fill="url(#baseGrad)"
        stroke="#CBD5E1"
        strokeWidth={2}
      />
      <rect x={112} y={150} width={56} height={5} rx={2.5} fill="#94A3B8" opacity={0.55} />
    </svg>
  );
};
