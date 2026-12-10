import React, { useMemo } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath, getLength, getPointAtLength } from '@remotion/paths';

export interface AnimatedPathProps {
  d: string;
  width: number;
  height: number;
  stroke: string;
  strokeWidth?: number;
  /** Draw-on start time in ms (default: 200). */
  startMs?: number;
  /** Draw-on duration in ms (default: 900). */
  durationMs?: number;
  /** Optional subtle dashed track underneath the active stroke. */
  trackColor?: string;
  /** Number of glowing travelling dots along the path after draw-on. */
  packetCount?: number;
  packetColor?: string;
  packetRadius?: number;
  /** Period in seconds for one full packet traversal (default: 1.8). */
  packetPeriodSec?: number;
  /** Optional arrow head color at the end of path once drawn. */
  showArrowHead?: boolean;
  style?: React.CSSProperties;
}

export const AnimatedPath: React.FC<AnimatedPathProps> = ({
  d,
  width,
  height,
  stroke,
  strokeWidth = 4,
  startMs = 200,
  durationMs = 900,
  trackColor,
  packetCount = 0,
  packetColor = '#0EA5E9',
  packetRadius = 6,
  packetPeriodSec = 1.8,
  showArrowHead = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const currentMs = (frame / Math.max(fps, 1)) * 1000;
  const drawProgress = interpolate(
    currentMs,
    [startMs, startMs + Math.max(durationMs, 1)],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    }
  );

  const totalLength = useMemo(() => getLength(d), [d]);
  const evolved = evolvePath(Math.max(0, Math.min(1, drawProgress)), d);

  const arrowEnd = useMemo(() => {
    if (!showArrowHead || totalLength < 4) {
      return null;
    }
    const tip = getPointAtLength(d, totalLength);
    const prev = getPointAtLength(d, Math.max(0, totalLength - 6));
    if (!tip || !prev) {
      return null;
    }
    const angleDeg =
      (Math.atan2(tip.y - prev.y, tip.x - prev.x) * 180) / Math.PI;
    return { x: tip.x, y: tip.y, angleDeg };
  }, [d, showArrowHead, totalLength]);

  const safePeriodSec = Math.max(packetPeriodSec, 0.05);

  const packets = useMemo(() => {
    if (packetCount <= 0 || drawProgress < 0.7 || totalLength <= 0) {
      return [];
    }
    const timeSec = frame / Math.max(fps, 1);
    const items: Array<{ x: number; y: number; opacity: number }> = [];
    for (let i = 0; i < packetCount; i++) {
      const t = (timeSec / safePeriodSec + i / packetCount) % 1;
      const pt = getPointAtLength(d, t * totalLength);
      if (!pt) {
        continue;
      }
      const edgeFade =
        t < 0.08 ? t / 0.08 : t > 0.92 ? (1 - t) / 0.08 : 1;
      items.push({ x: pt.x, y: pt.y, opacity: edgeFade });
    }
    return items;
  }, [d, drawProgress, fps, frame, packetCount, safePeriodSec, totalLength]);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      style={{ overflow: 'visible', ...style }}
    >
      {trackColor ? (
        <path
          d={d}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray="6 8"
        />
      ) : null}

      <path
        d={d}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={evolved.strokeDasharray}
        strokeDashoffset={evolved.strokeDashoffset}
      />

      {arrowEnd && drawProgress > 0.85 ? (
        <g
          transform={`translate(${arrowEnd.x.toFixed(1)}, ${arrowEnd.y.toFixed(1)}) rotate(${arrowEnd.angleDeg.toFixed(1)})`}
          opacity={interpolate(drawProgress, [0.85, 1], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })}
        >
          <path
            d="M -11 -7 L 2 0 L -11 7"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      {packets.map((pt, idx) => (
        <g key={idx} opacity={pt.opacity}>
          <circle
            cx={pt.x}
            cy={pt.y}
            r={packetRadius * 2.1}
            fill={packetColor}
            opacity={0.22}
          />
          <circle cx={pt.x} cy={pt.y} r={packetRadius} fill={packetColor} />
          <circle
            cx={pt.x}
            cy={pt.y}
            r={packetRadius * 0.45}
            fill="#FFFFFF"
          />
        </g>
      ))}
    </svg>
  );
};
