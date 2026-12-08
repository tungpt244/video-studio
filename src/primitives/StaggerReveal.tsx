import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface StaggerRevealProps {
  children: React.ReactNode;
  /** Delay in milliseconds (time-based so 30fps Draft & 60fps Final stay in sync). */
  delayMs?: number;
  /** Initial Y offset in pixels (default: 24). */
  fromY?: number;
  /** Initial X offset in pixels (default: 0). */
  fromX?: number;
  /** Initial scale (default: 0.96). */
  fromScale?: number;
  /** Spring damping (default: 18). */
  damping?: number;
  /** Spring stiffness (default: 160). */
  stiffness?: number;
  style?: React.CSSProperties;
}

export const StaggerReveal: React.FC<StaggerRevealProps> = ({
  children,
  delayMs = 0,
  fromY = 24,
  fromX = 0,
  fromScale = 0.96,
  damping = 18,
  stiffness = 160,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const delayFrames = Math.round((delayMs / 1000) * fps);
  const localFrame = Math.max(0, frame - delayFrames);

  const prog = spring({
    frame: localFrame,
    fps,
    config: { damping, stiffness, mass: 0.85 },
  });

  const opacity = interpolate(prog, [0, 0.45], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const translateX = interpolate(prog, [0, 1], [fromX, 0]);
  const translateY = interpolate(prog, [0, 1], [fromY, 0]);
  const scale = interpolate(prog, [0, 1], [fromScale, 1]);

  return (
    <div
      style={{
        opacity,
        transform: `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
