import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { CompareRowItem, ThemePreset } from '../core/types';

interface ComparisonTableProps {
  rows: CompareRowItem[];
  beforeHeader?: string;
  afterHeader?: string;
  theme?: ThemePreset;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  rows,
  beforeHeader = '✕ Trước đây',
  afterHeader = '✓ Giải pháp mới',
  theme = 'dark-tech',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: layout.isLandscape ? 18 : 16,
      }}
    >
      {layout.isLandscape ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '0.7fr 1fr 1.1fr',
            gap: 20,
            padding: '0 12px',
          }}
        >
          <div
            style={{
              color: palette.textMuted,
              fontSize: 18,
              fontWeight: 800,
              textTransform: 'uppercase',
            }}
          >
            Tiêu chí
          </div>
          <div
            style={{
              color: '#FB923C',
              fontSize: 20,
              fontWeight: 800,
              textTransform: 'uppercase',
            }}
          >
            {beforeHeader}
          </div>
          <div
            style={{
              color: '#34D399',
              fontSize: 20,
              fontWeight: 800,
              textTransform: 'uppercase',
            }}
          >
            {afterHeader}
          </div>
        </div>
      ) : null}

      {rows.map((row, idx) => {
        const rowSpring = spring({
          frame: Math.max(0, frame - idx * 16),
          fps,
          config: { damping: 18, stiffness: 140 },
        });
        const translateY = interpolate(rowSpring, [0, 1], [24, 0]);

        return (
          <div
            key={`${row.criteria}-${idx}`}
            style={{
              display: layout.isLandscape ? 'grid' : 'flex',
              gridTemplateColumns: layout.isLandscape
                ? '0.7fr 1fr 1.1fr'
                : undefined,
              flexDirection: layout.isLandscape ? undefined : 'column',
              gap: layout.isLandscape ? 20 : 10,
              alignItems: layout.isLandscape ? 'center' : 'stretch',
              padding: layout.isLandscape ? '20px 24px' : '16px 20px',
              borderRadius: 18,
              backgroundColor: palette.surface,
              border: `1.5px solid ${palette.surfaceBorder}`,
              opacity: rowSpring,
              transform: `translate3d(0, ${translateY.toFixed(1)}px, 0)`,
            }}
          >
            <div
              style={{
                color: palette.textPrimary,
                fontSize: layout.isLandscape ? 22 : 24,
                fontWeight: 800,
              }}
            >
              {row.criteria}
            </div>
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                backgroundColor: 'rgba(249, 115, 22, 0.12)',
                border: '1px solid rgba(249, 115, 22, 0.3)',
                color: '#FED7AA',
                fontSize: layout.isLandscape ? 19 : 20,
                fontWeight: 600,
              }}
            >
              {layout.isLandscape ? row.before : `${beforeHeader}: ${row.before}`}
            </div>
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                backgroundColor: 'rgba(16, 185, 129, 0.14)',
                border: '1px solid rgba(16, 185, 129, 0.45)',
                color: '#A7F3D0',
                fontSize: layout.isLandscape ? 19 : 20,
                fontWeight: 700,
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
