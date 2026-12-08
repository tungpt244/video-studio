import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface WebViewHeaderProps {
  badge?: string;
  headline?: string;
  subtext?: string;
  accentColor: string;
}

export const WebViewHeader: React.FC<WebViewHeaderProps> = ({
  badge,
  headline,
  subtext,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgeSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 170 },
  });

  const titleSpring = spring({
    frame: Math.max(0, frame - Math.round(fps * 0.06)),
    fps,
    config: { damping: 20, stiffness: 160 },
  });

  const subSpring = spring({
    frame: Math.max(0, frame - Math.round(fps * 0.14)),
    fps,
    config: { damping: 20, stiffness: 150 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 40,
        left: 72,
        right: 72,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 8,
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      {badge ? (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 16px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: `1.5px solid ${accentColor}38`,
            boxShadow: '0 4px 14px rgba(15, 23, 42, 0.06)',
            color: accentColor,
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            opacity: badgeSpring,
            transform: `translate3d(0, ${interpolate(badgeSpring, [0, 1], [-12, 0]).toFixed(1)}px, 0)`,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: accentColor,
              boxShadow: `0 0 8px ${accentColor}88`,
              display: 'inline-block',
            }}
          />
          {badge}
        </div>
      ) : null}

      {headline ? (
        <div style={{ overflow: 'hidden', paddingBottom: 4 }}>
          <div
            style={{
              color: '#0F172A',
              fontSize: 44,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.025em',
              opacity: interpolate(titleSpring, [0, 0.35], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
              transform: `translate3d(0, ${interpolate(titleSpring, [0, 1], [34, 0]).toFixed(1)}px, 0)`,
            }}
          >
            {headline}
          </div>
        </div>
      ) : null}

      {subtext ? (
        <div
          style={{
            color: '#475569',
            fontSize: 21,
            fontWeight: 500,
            lineHeight: 1.35,
            opacity: subSpring,
            transform: `translate3d(0, ${interpolate(subSpring, [0, 1], [12, 0]).toFixed(1)}px, 0)`,
          }}
        >
          {subtext}
        </div>
      ) : null}
    </div>
  );
};
