import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

interface BeforeAfterSliderProps {
  before: React.ReactNode;
  after: React.ReactNode;
  width: number;
  height: number;
  startFrame?: number;
  endFrame?: number;
  label?: string;
  accentColor?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  before,
  after,
  width,
  height,
  startFrame = 0,
  endFrame = 180,
  label = 'TRƯỚC | SAU',
  accentColor = '#38BDF8',
}) => {
  const frame = useCurrentFrame();

  const sliderPos = interpolate(frame, [startFrame, endFrame], [20, 86], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.25, 1, 0.5, 1),
  });

  return (
    <div style={{ position: 'relative', width, height }}>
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
          backgroundColor: accentColor,
          boxShadow: `0 0 18px ${accentColor}`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: -68,
            transform: 'translateY(-50%)',
            padding: '6px 14px',
            borderRadius: 999,
            backgroundColor: '#0F172A',
            border: `2px solid ${accentColor}`,
            color: '#F8FAFC',
            fontSize: 14,
            fontWeight: 800,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
};
