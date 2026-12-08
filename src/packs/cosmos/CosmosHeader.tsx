import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface CosmosHeaderProps {
  badge?: string;
  headline?: string;
  subtext?: string;
  accentColor: string;
}

export const CosmosHeader: React.FC<CosmosHeaderProps> = ({
  badge,
  headline,
  subtext,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 135 },
  });

  if (!headline && !badge) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 118,
        left: 60,
        right: 60,
        maxHeight: 250,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 12,
        opacity: enter,
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [-22, 0]).toFixed(2)}px, 0)`,
      }}
    >
      {badge ? (
        <div
          style={{
            backgroundColor: accentColor,
            color: '#050816',
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            padding: '8px 20px',
            borderRadius: 999,
          }}
        >
          {badge}
        </div>
      ) : null}

      {headline ? (
        <div
          style={{
            color: '#FFFFFF',
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.15,
            textShadow: '0 6px 24px rgba(0, 0, 0, 0.7)',
          }}
        >
          {headline}
        </div>
      ) : null}

      {subtext ? (
        <div
          style={{
            color: '#CBD5E1',
            fontSize: 28,
            fontWeight: 500,
            lineHeight: 1.32,
          }}
        >
          {subtext}
        </div>
      ) : null}
    </div>
  );
};
