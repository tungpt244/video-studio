import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';
import { useSceneDuration } from '../core/SceneContext';

export interface CameraRigProps {
  children: React.ReactNode;
  /** Subtle continuous push-in scale from start to end of scene (default: [1, 1.028]). */
  zoomRange?: [number, number];
  /** Organic handheld micro-drift amplitude in pixels (default: 4). */
  driftPx?: number;
  /** Optional deterministic seed for noise drift. */
  seed?: string;
  /** Optional subtle pan [fromX, toX] in pixels. */
  panX?: [number, number];
  /** Optional subtle pan [fromY, toY] in pixels. */
  panY?: [number, number];
  /** Optional explicit duration override (defaults to active scene duration). */
  sceneDurationInFrames?: number;
  style?: React.CSSProperties;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  children,
  zoomRange = [1, 1.028],
  driftPx = 4,
  seed = 'camera-rig',
  panX = [0, 0],
  panY = [0, 0],
  sceneDurationInFrames,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const activeSceneDuration = useSceneDuration();
  const effectiveDuration = Math.max(
    sceneDurationInFrames ?? activeSceneDuration,
    1
  );

  const progress = interpolate(frame, [0, effectiveDuration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  const scale = interpolate(progress, [0, 1], zoomRange);
  const baseX = interpolate(progress, [0, 1], panX);
  const baseY = interpolate(progress, [0, 1], panY);

  const timeSec = frame / Math.max(fps, 1);
  const driftX =
    driftPx > 0 ? noise2D(`${seed}-x`, timeSec * 0.25, 0) * driftPx : 0;
  const driftY =
    driftPx > 0 ? noise2D(`${seed}-y`, 0, timeSec * 0.25) * driftPx : 0;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        transformOrigin: 'center center',
        transform: `translate3d(${(baseX + driftX).toFixed(2)}px, ${(baseY + driftY).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
