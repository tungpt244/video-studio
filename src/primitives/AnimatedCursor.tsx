import React, { useMemo } from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export interface CursorWaypoint {
  frame: number;
  x: number;
  y: number;
  click?: boolean;
}

export interface AnimatedCursorProps {
  waypoints: CursorWaypoint[];
  rippleColor?: string;
}

export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  waypoints,
  rippleColor = '#F97316',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sortedWaypoints = useMemo(() => {
    const sorted = [...waypoints].sort((a, b) => a.frame - b.frame);
    // Deduplicate strictly equal frames so interpolate() inputRange is strictly monotonic
    const unique: CursorWaypoint[] = [];
    for (const wp of sorted) {
      const prev = unique[unique.length - 1];
      if (prev && prev.frame === wp.frame) {
        unique[unique.length - 1] = wp;
      } else {
        unique.push(wp);
      }
    }
    return unique;
  }, [waypoints]);

  if (sortedWaypoints.length === 0) {
    return null;
  }

  const frames = sortedWaypoints.map((w) => w.frame);
  const xs = sortedWaypoints.map((w) => w.x);
  const ys = sortedWaypoints.map((w) => w.y);

  const x =
    sortedWaypoints.length === 1
      ? xs[0]!
      : interpolate(frame, frames, xs, {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const y =
    sortedWaypoints.length === 1
      ? ys[0]!
      : interpolate(frame, frames, ys, {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const rippleDurationFrames = Math.max(4, Math.round(fps * 0.36));
  const pressDownFrames = Math.max(2, Math.round(fps * 0.08));
  const pressReleaseFrames = Math.max(pressDownFrames + 2, Math.round(fps * 0.2));

  const activeClicks = sortedWaypoints.filter(
    (w) =>
      w.click &&
      frame >= w.frame &&
      frame <= w.frame + rippleDurationFrames
  );

  const latestClick = activeClicks[activeClicks.length - 1];
  const clickScale = latestClick
    ? interpolate(
        frame,
        [
          latestClick.frame,
          latestClick.frame + pressDownFrames,
          latestClick.frame + pressReleaseFrames,
        ],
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
      {activeClicks.map((clickWp, idx) => {
        const rippleProgress = interpolate(
          frame,
          [clickWp.frame, clickWp.frame + rippleDurationFrames],
          [0, 1],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );

        return (
          <div
            key={`${clickWp.frame}-${idx}`}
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
        );
      })}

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
