import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useSceneContext } from '../core/SceneContext';
import { useViewportLayout } from '../core/layout';
import type { CaptionStyle, ThemePreset } from '../core/types';
import { Backdrop } from './Backdrop';
import { SceneHeader } from './SceneHeader';

export interface SceneFrameProps {
  badge?: string;
  headline?: string;
  subtext?: string;
  accentColor?: string;
  theme?: ThemePreset;
  imagePath?: string;
  captionStyle?: CaptionStyle;
  headerAlign?: 'left' | 'center';
  hideBackdrop?: boolean;
  hideHeader?: boolean;
  /** Optional custom background layer rendered behind the flex frame (e.g. AmbientParticles, 3D canvas). */
  backgroundLayer?: React.ReactNode;
  stageStyle?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Responsive flex shell for scenes:
 * ProgressBar safe top -> SceneHeader (normal flow, zero collision on multi-line wrap)
 * -> Stage (`flex: 1; minHeight: 0`) -> Dynamic bottom caption reserve.
 */
export const SceneFrame: React.FC<SceneFrameProps> = ({
  badge,
  headline,
  subtext,
  accentColor: accentProp,
  theme: themeProp,
  imagePath,
  captionStyle: captionStyleProp,
  headerAlign = 'left',
  hideBackdrop = false,
  hideHeader = false,
  backgroundLayer,
  stageStyle,
  children,
}) => {
  const ctx = useSceneContext();
  const layout = useViewportLayout();

  const accentColor = accentProp ?? ctx.accentColor;
  const theme = themeProp ?? ctx.theme;
  const captionStyle = captionStyleProp ?? ctx.captionStyle;

  const hasCaptions = captionStyle !== 'none';
  const bottomPadding = hasCaptions
    ? layout.captionReserve
    : Math.round(layout.padX * 0.85);

  return (
    <AbsoluteFill>
      {!hideBackdrop ? (
        <Backdrop
          accentColor={accentColor}
          theme={theme}
          imagePath={imagePath}
        />
      ) : null}

      {backgroundLayer}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          paddingTop: layout.headerTop,
          paddingLeft: layout.padX,
          paddingRight: layout.padX,
          paddingBottom: bottomPadding,
          gap: layout.stageGap,
          boxSizing: 'border-box',
          zIndex: 2,
        }}
      >
        {!hideHeader ? (
          <SceneHeader
            badge={badge}
            headline={headline}
            subtext={subtext}
            accentColor={accentColor}
            theme={theme}
            positioned={false}
            align={headerAlign}
          />
        ) : null}

        <div
          style={{
            flex: 1,
            minHeight: 0,
            width: '100%',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            ...stageStyle,
          }}
        >
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};
