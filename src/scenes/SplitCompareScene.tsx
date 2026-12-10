import React from 'react';
import type { SceneItem, ThemePreset } from '../core/types';
import { ComparisonTable } from '../primitives/ComparisonTable';
import { SceneFrame } from '../primitives/SceneFrame';

export interface SplitCompareSceneProps {
  scene: SceneItem;
  accentColor: string;
  theme?: ThemePreset;
}

export const SplitCompareScene: React.FC<SplitCompareSceneProps> = ({
  scene,
  accentColor,
  theme = 'dark-tech',
}) => {
  return (
    <SceneFrame
      badge={scene.badge}
      headline={scene.headline}
      subtext={scene.subtext}
      accentColor={accentColor}
      theme={theme}
      imagePath={scene.imagePath}
    >
      <ComparisonTable
        rows={scene.compareRows ?? []}
        criteriaHeader={scene.compareHeaders?.criteria}
        beforeHeader={scene.compareHeaders?.before}
        afterHeader={scene.compareHeaders?.after}
        theme={theme}
      />
    </SceneFrame>
  );
};
