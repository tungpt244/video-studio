import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { useSceneContext } from '../core/SceneContext';
import { THEME_PALETTES } from '../core/layout';
import type { ThemePreset } from '../core/types';

export interface BeforeAfterSliderProps {
  before: React.ReactNode;
  after: React.ReactNode;
  width: number;
  height: number;
  /** Time-based start in milliseconds (preferred over startFrame). */
  startMs?: number;
  /** Time-based end in milliseconds (preferred over endFrame). */
  endMs?: number;
  startFrame?: number;
  endFrame?: number;
  label?: string;
  accentColor?: string;
  theme?: ThemePreset;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  before,
  after,
  width,
  height,
  startMs,
  endMs,
  startFrame,
  endFrame,
  label = 'BEFORE | AFTER',
  accentColor: accentProp,
  theme: themeProp,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ctx = useSceneContext();
  const accentColor = accentProp ?? ctx.accentColor;
  const palette = THEME_PALETTES[themeProp ?? ctx.theme];

  const resolvedStartFrame =
    startMs !== undefined
      ? Math.round((startMs / 1000) * fps)
      : (startFrame ?? 0);
  const resolvedEndFrame =
    endMs !== undefined
      ? Math.round((endMs / 1000) * fps)
      : (endFrame ?? Math.round(fps * 3));

  const safeEndFrame = Math.max(resolvedStartFrame + 1, resolvedEndFrame);

  const sliderPos = interpolate(
    frame,
    [resolvedStartFrame, safeEndFrame],
    [20, 86],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.25, 1, 0.5, 1),
    }
  );

  return (
    <div style={{ position: 'relative', width, height, overflow: 'hidden' }}>
      {after}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: `inset(0 ${(100 - sliderPos).toFixed(1)}% 0 0)`,
        }}
      >
        {before}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${sliderPos.toFixed(1)}%`,
          width: 4,
          marginLeft: -2,
          backgroundColor: accentColor,
          boxShadow: `0 0 18px ${accentColor}`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            padding: '6px 14px',
            borderRadius: 999,
            backgroundColor: palette.captionBg,
            border: `2px solid ${accentColor}`,
            color: palette.captionText,
            fontSize: 14,
            fontWeight: 800,
            whiteSpace: 'nowrap',
            boxShadow: palette.shadow,
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
};
