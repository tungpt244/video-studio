import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export interface CursorWaypoint {
  frame: number;
  x: number;
  y: number;
  click?: boolean;
}

interface AnimatedCursorProps {
  waypoints: CursorWaypoint[];
  rippleColor?: string;
}

export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  waypoints,
  rippleColor = '#F97316',
}) => {
  const frame = useCurrentFrame();

  if (waypoints.length === 0) {
    return null;
  }

  const frames = waypoints.map((w) => w.frame);
  const xs = waypoints.map((w) => w.x);
  const ys = waypoints.map((w) => w.y);

  const x =
    waypoints.length === 1
      ? xs[0]
      : interpolate(frame, frames, xs, {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const y =
    waypoints.length === 1
      ? ys[0]
      : interpolate(frame, frames, ys, {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const activeClick = waypoints.find(
    (w) => w.click && frame >= w.frame && frame <= w.frame + 22
  );

  const rippleProgress = activeClick
    ? interpolate(frame, [activeClick.frame, activeClick.frame + 22], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const clickScale = activeClick
    ? interpolate(
        frame,
        [activeClick.frame, activeClick.frame + 5, activeClick.frame + 12],
        [1, 0.82, 1],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      {activeClick ? (
        <div
          style={{
            position: 'absolute',
            left: -20,
            top: -20,
            width: 40,
            height: 40,
            borderRadius: '50%',
            border: `3px solid ${rippleColor}`,
            opacity: 1 - rippleProgress,
            transform: `scale(${(0.35 + rippleProgress * 1.45).toFixed(3)})`,
          }}
        />
      ) : null}

      <svg
        width={30}
        height={34}
        viewBox="0 0 24 28"
        style={{
          transform: `scale(${clickScale.toFixed(3)})`,
          transformOrigin: 'top left',
          filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.65))',
        }}
      >
        <path
          d="M2 2L2 22L7.5 16.5L12.5 25.5L15.8 23.8L10.8 14.8L18.5 14.8L2 2Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
