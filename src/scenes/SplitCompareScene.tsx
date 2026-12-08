import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useViewportLayout } from '../core/layout';
import type { SceneItem, ThemePreset } from '../core/types';
import { Backdrop } from '../primitives/Backdrop';
import { ComparisonTable } from '../primitives/ComparisonTable';
import { SceneHeader } from '../primitives/SceneHeader';

interface SplitCompareSceneProps {
  scene: SceneItem;
  accentColor: string;
  theme?: ThemePreset;
}

export const SplitCompareScene: React.FC<SplitCompareSceneProps> = ({
  scene,
  accentColor,
  theme = 'dark-tech',
}) => {
  const layout = useViewportLayout();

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
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ComparisonTable
          rows={scene.compareRows ?? []}
          beforeHeader={scene.compareHeaders?.before}
          afterHeader={scene.compareHeaders?.after}
          theme={theme}
        />
      </div>
    </AbsoluteFill>
  );
};
