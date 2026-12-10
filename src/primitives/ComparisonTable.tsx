import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { CompareRowItem, ThemePreset } from '../core/types';

export interface ComparisonTableProps {
  rows: CompareRowItem[];
  criteriaHeader?: string;
  beforeHeader?: string;
  afterHeader?: string;
  theme?: ThemePreset;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  rows,
  criteriaHeader = 'Criteria',
  beforeHeader = 'Before',
  afterHeader = 'After',
  theme = 'dark-tech',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];
  const scale = layout.scaleFactor;

  const staggerStepFrames = Math.max(1, Math.round(fps * 0.25));

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: Math.round((layout.isLandscape ? 16 : 14) * scale),
      }}
    >
      {layout.isLandscape ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '0.7fr 1fr 1.1fr',
            gap: Math.round(20 * scale),
            padding: `0 ${Math.round(12 * scale)}px`,
          }}
        >
          <div
            style={{
              color: palette.textMuted,
              fontSize: Math.round(18 * scale),
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {criteriaHeader}
          </div>
          <div
            style={{
              color: palette.dangerText,
              fontSize: Math.round(20 * scale),
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {beforeHeader}
          </div>
          <div
            style={{
              color: palette.successText,
              fontSize: Math.round(20 * scale),
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {afterHeader}
          </div>
        </div>
      ) : null}

      {rows.map((row, idx) => {
        const rowSpring = spring({
          frame: Math.max(0, frame - idx * staggerStepFrames),
          fps,
          config: { damping: 18, stiffness: 140 },
        });
        const translateY = interpolate(
          rowSpring,
          [0, 1],
          [Math.round(24 * scale), 0]
        );

        return (
          <div
            key={`${row.criteria}-${idx}`}
            style={{
              display: layout.isLandscape ? 'grid' : 'flex',
              gridTemplateColumns: layout.isLandscape
                ? '0.7fr 1fr 1.1fr'
                : undefined,
              flexDirection: layout.isLandscape ? undefined : 'column',
              gap: Math.round((layout.isLandscape ? 20 : 10) * scale),
              alignItems: layout.isLandscape ? 'center' : 'stretch',
              padding: layout.isLandscape
                ? `${Math.round(18 * scale)}px ${Math.round(24 * scale)}px`
                : `${Math.round(16 * scale)}px ${Math.round(20 * scale)}px`,
              borderRadius: Math.round(18 * scale),
              backgroundColor: palette.surface,
              border: `1.5px solid ${palette.surfaceBorder}`,
              boxShadow: palette.shadow,
              opacity: rowSpring,
              transform: `translate3d(0, ${translateY.toFixed(1)}px, 0)`,
            }}
          >
            <div
              style={{
                color: palette.textPrimary,
                fontSize: Math.round((layout.isLandscape ? 22 : 24) * scale),
                fontWeight: 800,
                lineHeight: 1.25,
              }}
            >
              {row.criteria}
            </div>
            <div
              style={{
                padding: `${Math.round(10 * scale)}px ${Math.round(14 * scale)}px`,
                borderRadius: Math.round(12 * scale),
                backgroundColor: palette.beforeBg,
                border: `1px solid ${palette.beforeBorder}`,
                color: palette.beforeText,
                fontSize: Math.round((layout.isLandscape ? 19 : 20) * scale),
                fontWeight: 600,
                lineHeight: 1.35,
              }}
            >
              {layout.isLandscape ? row.before : `${beforeHeader}: ${row.before}`}
            </div>
            <div
              style={{
                padding: `${Math.round(10 * scale)}px ${Math.round(14 * scale)}px`,
                borderRadius: Math.round(12 * scale),
                backgroundColor: palette.afterBg,
                border: `1px solid ${palette.afterBorder}`,
                color: palette.afterText,
                fontSize: Math.round((layout.isLandscape ? 19 : 20) * scale),
                fontWeight: 700,
                lineHeight: 1.35,
              }}
            >
              {layout.isLandscape ? row.after : `${afterHeader}: ${row.after}`}
            </div>
          </div>
        );
      })}
    </div>
  );
};
