import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useSceneDuration } from '../core/SceneContext';
import { withAlpha } from '../core/assets';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { SceneItem, ThemePreset } from '../core/types';
import { SceneFrame } from '../primitives/SceneFrame';

export interface FlowStepsSceneProps {
  scene: SceneItem;
  accentColor: string;
  theme?: ThemePreset;
}

export const FlowStepsScene: React.FC<FlowStepsSceneProps> = ({
  scene,
  accentColor,
  theme = 'dark-tech',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneDuration = useSceneDuration();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];
  const scale = layout.scaleFactor;

  const steps = scene.flowSteps ?? [];
  const tailBufferFrames = Math.round(fps * 0.3);
  const progressWindow = Math.max(sceneDuration - tailBufferFrames, 1);
  const activeIdx =
    steps.length > 0
      ? Math.min(
          steps.length - 1,
          Math.floor((frame / progressWindow) * steps.length)
        )
      : 0;

  const staggerStepFrames = Math.max(1, Math.round(fps * 0.16));
  const stepPrefix = scene.stepPrefix?.trim() || 'STEP';
  const isCompactList = !layout.isLandscape && steps.length >= 4;

  return (
    <SceneFrame
      badge={scene.badge}
      headline={scene.headline}
      subtext={scene.subtext}
      accentColor={accentColor}
      theme={theme}
      imagePath={scene.imagePath}
      stageStyle={{
        flexDirection: layout.isLandscape ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Math.round(
          (layout.isLandscape ? 18 : isCompactList ? 10 : 16) * scale
        ),
      }}
    >
      {steps.map((step, idx) => {
        const itemEnter = spring({
          frame: Math.max(0, frame - idx * staggerStepFrames),
          fps,
          config: { damping: 18, stiffness: 140 },
        });
        const isCurrent = idx === activeIdx;
        const isPassed = idx < activeIdx;
        const translateY = interpolate(
          itemEnter,
          [0, 1],
          [Math.round(24 * scale), 0]
        );

        return (
          <React.Fragment key={`${step.label}-${idx}`}>
            <div
              style={{
                flex: layout.isLandscape ? 1 : undefined,
                width: layout.isLandscape ? undefined : '100%',
                minHeight: layout.isLandscape
                  ? Math.round(260 * scale)
                  : undefined,
                padding: layout.isLandscape
                  ? Math.round(24 * scale)
                  : `${Math.round((isCompactList ? 14 : 18) * scale)}px ${Math.round(
                      22 * scale
                    )}px`,
                borderRadius: Math.round(18 * scale),
                backgroundColor: isCurrent
                  ? withAlpha(accentColor, palette.isLight ? 0.12 : 0.16)
                  : palette.surface,
                border: `2px solid ${
                  isCurrent
                    ? accentColor
                    : isPassed
                      ? withAlpha(accentColor, 0.45)
                      : palette.surfaceBorder
                }`,
                boxShadow: palette.shadow,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: Math.round((isCompactList ? 6 : 10) * scale),
                opacity: itemEnter,
                transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${
                  isCurrent ? '1.025' : '1'
                })`,
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  color: isCurrent ? accentColor : palette.textMuted,
                  fontSize: Math.round((layout.isLandscape ? 16 : 17) * scale),
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                {`${stepPrefix} ${idx + 1}`}
              </div>
              <div
                style={{
                  color: palette.textPrimary,
                  fontSize: Math.round(
                    (layout.isLandscape ? 25 : isCompactList ? 23 : 27) * scale
                  ),
                  fontWeight: 800,
                  lineHeight: 1.2,
                  overflowWrap: 'break-word',
                }}
              >
                {step.label}
              </div>
              {step.description ? (
                <div
                  style={{
                    color: palette.textMuted,
                    fontSize: Math.round(
                      (layout.isLandscape ? 18 : isCompactList ? 17 : 19) * scale
                    ),
                    lineHeight: 1.4,
                    overflowWrap: 'break-word',
                  }}
                >
                  {step.description}
                </div>
              ) : null}
            </div>

            {idx < steps.length - 1 ? (
              <div
                style={{
                  color: accentColor,
                  fontSize: Math.round((isCompactList ? 22 : 28) * scale),
                  fontWeight: 900,
                  lineHeight: 1,
                  flexShrink: 0,
                  transform: layout.isLandscape ? 'none' : 'rotate(90deg)',
                }}
              >
                →
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </SceneFrame>
  );
};
