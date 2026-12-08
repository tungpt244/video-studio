import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { SceneItem } from '../../types/storyboard';
import { CosmosBackdrop } from './CosmosBackdrop';
import { CosmosHeader } from './CosmosHeader';
import {
  CosmosIntroVisual,
  LengthContractionVisual,
  LightClockVisual,
  LightSpeedConstVisual,
  NewtonWorldVisual,
} from './CosmosRelativityScenesA';
import {
  CosmosOutroVisual,
  LightConeVisual,
  SimultaneityTrainVisual,
  SpacetimeFabricVisual,
  TwinParadoxVisual,
} from './CosmosRelativityScenesB';

interface CosmosVisualSceneProps {
  scene: SceneItem;
  accentColor: string;
}

const renderVisual = (scene: SceneItem, accentColor: string): React.ReactNode => {
  switch (scene.visualId) {
    case 'cosmos-intro':
      return <CosmosIntroVisual accentColor={accentColor} />;
    case 'newton-world':
      return <NewtonWorldVisual accentColor={accentColor} />;
    case 'light-speed-const':
      return <LightSpeedConstVisual accentColor={accentColor} />;
    case 'light-clock':
      return <LightClockVisual accentColor={accentColor} />;
    case 'length-contraction':
      return <LengthContractionVisual accentColor={accentColor} />;
    case 'simultaneity-train':
      return <SimultaneityTrainVisual accentColor={accentColor} />;
    case 'twin-paradox':
      return <TwinParadoxVisual accentColor={accentColor} />;
    case 'spacetime-fabric':
      return <SpacetimeFabricVisual accentColor={accentColor} />;
    case 'light-cone':
      return <LightConeVisual accentColor={accentColor} />;
    case 'cosmos-outro':
      return (
        <CosmosOutroVisual
          accentColor={accentColor}
          checklist={scene.checklist ?? []}
        />
      );
    default:
      return <CosmosIntroVisual accentColor={accentColor} />;
  }
};

export const CosmosVisualScene: React.FC<CosmosVisualSceneProps> = ({
  scene,
  accentColor,
}) => {
  return (
    <AbsoluteFill>
      <CosmosBackdrop />

      <CosmosHeader
        badge={scene.badge}
        headline={scene.headline}
        subtext={scene.subtext}
        accentColor={accentColor}
      />

      {/* Safe SVG Stage: top=390..1310 (below header, well above bottom=220 captions) */}
      <div
        style={{
          position: 'absolute',
          top: 390,
          left: 44,
          right: 44,
          height: 920,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {renderVisual(scene, accentColor)}
      </div>
    </AbsoluteFill>
  );
};
