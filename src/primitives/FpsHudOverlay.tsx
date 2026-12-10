import React from 'react';
import {
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useSceneContext, useSceneDuration } from '../core/SceneContext';
import { getContrastTextColor, resolveAssetSrc, withAlpha } from '../core/assets';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { HudType, ThemePreset } from '../core/types';

export interface FpsHudOverlayProps {
  mode: HudType;
  accentColor: string;
  checklist?: string[];
  theme?: ThemePreset;
  sfxEnabled?: boolean;
  title?: string;
  subtitle?: string;
}

const FpsDropGauge: React.FC<{
  theme: ThemePreset;
  title?: string;
  subtitle?: string;
}> = ({ theme, title, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneDuration = useSceneDuration();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];
  const scale = layout.scaleFactor;
  const timeSec = frame / Math.max(fps, 1);

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 140 },
  });

  const dropStart = Math.round(fps * 0.35);
  const dropEnd = Math.max(
    dropStart + 1,
    Math.min(sceneDuration - 1, Math.max(Math.round(sceneDuration * 0.55), Math.round(fps * 1.4)))
  );

  const dropProgress = interpolate(frame, [dropStart, dropEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const currentFps = Math.round(interpolate(dropProgress, [0, 1], [60, 18]));
  const isCritical = currentFps <= 28;
  const activeColor = isCritical ? palette.dangerText : '#38BDF8';

  const jitterX = isCritical ? Math.sin(timeSec * 50) * 3.5 * scale : 0;
  const jitterY = isCritical ? Math.cos(timeSec * 62) * 2.5 * scale : 0;
  const alertBlink = isCritical ? 0.68 + 0.32 * Math.sin(timeSec * 20) : 1;

  const gaugeSize = Math.round((layout.isLandscape ? 124 : 148) * scale);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const fillRatio = interpolate(currentFps, [0, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dashOffset = circumference * (1 - fillRatio);

  const bottomOffset =
    layout.captionReserve + Math.round((layout.isLandscape ? 16 : 24) * scale);

  return (
    <div
      style={{
        position: 'absolute',
        left: layout.padX,
        right: layout.padX,
        bottom: bottomOffset,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: enter,
        zIndex: 10,
        transform: `translate3d(${jitterX.toFixed(2)}px, ${(
          interpolate(enter, [0, 1], [32 * scale, 0]) + jitterY
        ).toFixed(2)}px, 0)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: Math.round(28 * scale),
          padding: `${Math.round(22 * scale)}px ${Math.round(32 * scale)}px`,
          borderRadius: Math.round(24 * scale),
          backgroundColor: palette.surface,
          border: `2px solid ${withAlpha(activeColor, 0.52)}`,
          boxShadow: `${palette.shadow}, 0 0 ${Math.round(32 * scale)}px ${withAlpha(
            activeColor,
            0.16
          )}`,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: gaugeSize,
            height: gaugeSize,
            flexShrink: 0,
          }}
        >
          <svg width={gaugeSize} height={gaugeSize} viewBox="0 0 156 156">
            <circle
              cx={78}
              cy={78}
              r={radius}
              fill="none"
              stroke={palette.surfaceBorder}
              strokeWidth={12}
            />
            <circle
              cx={78}
              cy={78}
              r={radius}
              fill="none"
              stroke={activeColor}
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 78 78)"
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontSize: Math.round((layout.isLandscape ? 36 : 42) * scale),
                fontWeight: 800,
                color: activeColor,
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {currentFps}
            </span>
            <span
              style={{
                fontSize: Math.round(16 * scale),
                fontWeight: 700,
                color: palette.textMuted,
                letterSpacing: '0.08em',
                marginTop: Math.round(4 * scale),
              }}
            >
              FPS
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: Math.round(8 * scale),
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: Math.round(10 * scale),
              opacity: alertBlink,
            }}
          >
            <div
              style={{
                width: Math.round(12 * scale),
                height: Math.round(12 * scale),
                borderRadius: '50%',
                backgroundColor: activeColor,
                boxShadow: `0 0 ${Math.round(12 * scale)}px ${activeColor}`,
              }}
            />
            <span
              style={{
                fontSize: Math.round(20 * scale),
                fontWeight: 800,
                letterSpacing: '0.08em',
                color: activeColor,
              }}
            >
              {isCritical ? 'FRAME DROP ALERT' : 'MONITORING'}
            </span>
          </div>

          <div
            style={{
              fontSize: Math.round((layout.isLandscape ? 26 : 30) * scale),
              fontWeight: 700,
              color: palette.textPrimary,
              lineHeight: 1.25,
            }}
          >
            {title ?? (isCritical ? 'Frame Rate Bottleneck' : 'Profiling Performance')}
          </div>
          <div
            style={{
              fontSize: Math.round((layout.isLandscape ? 20 : 22) * scale),
              fontWeight: 500,
              color: palette.textMuted,
            }}
          >
            {subtitle ?? (isCritical ? 'Main thread saturated' : 'Frame Budget Monitor')}
          </div>
        </div>
      </div>
    </div>
  );
};

const FpsBoostHud: React.FC<{
  accentColor: string;
  checklist: string[];
  theme: ThemePreset;
  sfxEnabled: boolean;
}> = ({ accentColor, checklist, theme, sfxEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];
  const scale = layout.scaleFactor;

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const curveLength = 340;
  const curveDraw = interpolate(
    frame,
    [Math.round(fps * 0.2), Math.round(fps * 1.1)],
    [curveLength, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  const displayFps = Math.round(
    interpolate(
      frame,
      [Math.round(fps * 0.2), Math.round(fps * 0.9)],
      [24, 60],
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }
    )
  );

  const items = checklist.slice(0, 3);
  const popIntervalFrames = Math.round(fps * 0.45);
  const popStartBase = Math.round(fps * 0.45);
  const bottomOffset =
    layout.captionReserve + Math.round((layout.isLandscape ? 16 : 24) * scale);
  const checkTextColor = getContrastTextColor(palette.successText);

  return (
    <div
      style={{
        position: 'absolute',
        left: layout.padX,
        right: layout.padX,
        bottom: bottomOffset,
        display: 'flex',
        flexDirection: 'column',
        alignItems: layout.isLandscape ? 'center' : 'stretch',
        gap: Math.round(14 * scale),
        pointerEvents: 'none',
        opacity: cardEnter,
        zIndex: 10,
        transform: `translate3d(0, ${interpolate(
          cardEnter,
          [0, 1],
          [32 * scale, 0]
        ).toFixed(2)}px, 0)`,
      }}
    >
      <div
        style={{
          width: layout.isLandscape ? Math.round(layout.width * 0.62) : '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: Math.round(14 * scale),
        }}
      >
        {/* 60 FPS Steady Graph Card */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: `${Math.round(18 * scale)}px ${Math.round(26 * scale)}px`,
            borderRadius: Math.round(22 * scale),
            backgroundColor: palette.surface,
            border: `2px solid ${palette.afterBorder}`,
            boxShadow: palette.shadow,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span
              style={{
                fontSize: Math.round(18 * scale),
                fontWeight: 800,
                letterSpacing: '0.08em',
                color: palette.successText,
              }}
            >
              OPTIMIZED PIPELINE
            </span>
            <span
              style={{
                fontSize: Math.round((layout.isLandscape ? 38 : 42) * scale),
                fontWeight: 800,
                color: palette.textPrimary,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {displayFps}{' '}
              <span
                style={{
                  fontSize: Math.round(24 * scale),
                  color: palette.successText,
                }}
              >
                FPS
              </span>
            </span>
          </div>

          <svg
            width={Math.round(280 * scale)}
            height={Math.round(74 * scale)}
            viewBox="0 0 320 84"
          >
            <defs>
              <linearGradient id="fpsLineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={accentColor} />
                <stop offset="100%" stopColor={palette.successText} />
              </linearGradient>
            </defs>
            <path
              d="M 10 68 C 70 66, 105 26, 165 22 C 225 18, 260 18, 310 18"
              fill="none"
              stroke={withAlpha(palette.successText, 0.22)}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <path
              d="M 10 68 C 70 66, 105 26, 165 22 C 225 18, 260 18, 310 18"
              fill="none"
              stroke="url(#fpsLineGrad)"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray={curveLength}
              strokeDashoffset={curveDraw}
            />
          </svg>
        </div>

        {/* Checklist Cards with optional Pop SFX */}
        {items.map((item, idx) => {
          const triggerFrame = popStartBase + idx * popIntervalFrames;
          const itemEnter = spring({
            frame: Math.max(0, frame - triggerFrame),
            fps,
            config: { damping: 16, stiffness: 150 },
          });

          return (
            <React.Fragment key={`${item}-${idx}`}>
              {sfxEnabled ? (
                <Sequence
                  from={triggerFrame}
                  durationInFrames={Math.max(8, Math.round(fps * 0.25))}
                >
                  <Audio
                    src={resolveAssetSrc('assets/sfx/pop.wav')}
                    volume={0.16}
                  />
                </Sequence>
              ) : null}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: Math.round(16 * scale),
                  padding: `${Math.round(14 * scale)}px ${Math.round(22 * scale)}px`,
                  borderRadius: Math.round(18 * scale),
                  backgroundColor: palette.surface,
                  border: `1.5px solid ${withAlpha(accentColor, 0.35)}`,
                  boxShadow: palette.shadow,
                  opacity: itemEnter,
                  transform: `translate3d(${interpolate(
                    itemEnter,
                    [0, 1],
                    [-40 * scale, 0]
                  ).toFixed(2)}px, 0, 0)`,
                }}
              >
                <div
                  style={{
                    width: Math.round(32 * scale),
                    height: Math.round(32 * scale),
                    borderRadius: '50%',
                    backgroundColor: palette.successText,
                    color: checkTextColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: Math.round(20 * scale),
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  ✓
                </div>
                <span
                  style={{
                    fontSize: Math.round((layout.isLandscape ? 24 : 26) * scale),
                    fontWeight: 700,
                    color: palette.textPrimary,
                    lineHeight: 1.3,
                  }}
                >
                  {item}
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const FpsHudOverlay: React.FC<FpsHudOverlayProps> = ({
  mode,
  accentColor,
  checklist = [],
  theme: themeProp,
  sfxEnabled: sfxProp,
  title,
  subtitle,
}) => {
  const ctx = useSceneContext();
  const theme = themeProp ?? ctx.theme;
  const sfxEnabled = sfxProp ?? ctx.sfxEnabled;

  if (mode === 'fps-drop') {
    return <FpsDropGauge theme={theme} title={title} subtitle={subtitle} />;
  }
  return (
    <FpsBoostHud
      accentColor={accentColor}
      checklist={checklist}
      theme={theme}
      sfxEnabled={sfxEnabled}
    />
  );
};
