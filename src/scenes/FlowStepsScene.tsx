import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { SceneItem, ThemePreset } from '../core/types';
import { Backdrop } from '../primitives/Backdrop';
import { SceneHeader } from '../primitives/SceneHeader';

interface FlowStepsSceneProps {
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
  const { fps, durationInFrames } = useVideoConfig();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];

  const steps = scene.flowSteps ?? [];
  const activeIdx =
    steps.length > 0
      ? Math.min(
          steps.length - 1,
          Math.floor((frame / Math.max(durationInFrames - 20, 1)) * steps.length)
        )
      : 0;

  return (
    <AbsoluteFill>
      <Backdrop
        accentColor={accentColor}
        theme={theme}
        imagePath={scene.imagePath}
      />

      <SceneHeader
        badge={scene.badge}
        headline={scene.headline}
        subtext={scene.subtext}
        accentColor={accentColor}
        theme={theme}
      />

      <div
        style={{
          position: 'absolute',
          top: layout.stageTop,
          left: layout.padX,
          right: layout.padX,
          height: layout.stageHeight,
          display: 'flex',
          flexDirection: layout.isLandscape ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: layout.isLandscape ? 22 : 18,
        }}
      >
        {steps.map((step, idx) => {
          const itemEnter = spring({
            frame: Math.max(0, frame - idx * 10),
            fps,
            config: { damping: 18, stiffness: 140 },
          });
          const isCurrent = idx === activeIdx;
          const isPassed = idx < activeIdx;
          const translateY = interpolate(itemEnter, [0, 1], [24, 0]);

          return (
            <React.Fragment key={`${step.label}-${idx}`}>
              <div
                style={{
                  flex: layout.isLandscape ? 1 : undefined,
                  width: layout.isLandscape ? undefined : '100%',
                  height: layout.isLandscape ? 340 : undefined,
                  padding: layout.isLandscape ? 26 : '18px 22px',
                  borderRadius: 18,
                  backgroundColor: isCurrent
                    ? `${accentColor}1E`
                    : palette.surface,
                  border: `2px solid ${
                    isCurrent
                      ? accentColor
                      : isPassed
                        ? `${accentColor}66`
                        : palette.surfaceBorder
                  }`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                  opacity: itemEnter,
                  transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${isCurrent ? '1.03' : '1'})`,
                }}
              >
                <div
                  style={{
                    color: isCurrent ? accentColor : palette.textMuted,
                    fontSize: layout.isLandscape ? 16 : 18,
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                  }}
                >
                  BƯỚC {idx + 1}
                </div>
                <div
                  style={{
                    color: palette.textPrimary,
                    fontSize: layout.isLandscape ? 26 : 28,
                    fontWeight: 800,
                    lineHeight: 1.2,
                  }}
                >
                  {step.label}
                </div>
                {step.description ? (
                  <div
                    style={{
                      color: palette.textMuted,
                      fontSize: layout.isLandscape ? 18 : 20,
                      lineHeight: 1.4,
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
                    fontSize: 28,
                    fontWeight: 900,
                    transform: layout.isLandscape ? 'none' : 'rotate(90deg)',
                  }}
                >
                  →
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
