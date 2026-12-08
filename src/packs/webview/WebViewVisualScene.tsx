import React from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import type { SceneItem } from '../../types/storyboard';
import { CameraRig } from '../../primitives/CameraRig';
import { WebViewBackdrop } from './WebViewBackdrop';
import { WebViewHeader } from './WebViewHeader';
import {
  WvBrowserLimitVisual,
  WvBundleLimitVisual,
  WvIntroVisual,
  WvOldLoopVisual,
} from './WebViewScenesA';
import {
  WvHotReloadVisual,
  WvLanBridgeVisual,
  WvScopeSafeVisual,
  WvSummaryVisual,
} from './WebViewScenesB';

interface WebViewVisualSceneProps {
  scene: SceneItem;
  accentColor: string;
}

const renderWebViewVisual = (
  scene: SceneItem,
  accentColor: string,
  sceneDurationSec: number
): React.ReactNode => {
  switch (scene.visualId) {
    case 'wv-intro':
      return (
        <WvIntroVisual
          accentColor={accentColor}
          sceneDurationSec={sceneDurationSec}
        />
      );
    case 'wv-old-loop':
      return (
        <WvOldLoopVisual
          accentColor={accentColor}
          sceneDurationSec={sceneDurationSec}
        />
      );
    case 'wv-browser-limit':
      return (
        <WvBrowserLimitVisual
          accentColor={accentColor}
          sceneDurationSec={sceneDurationSec}
        />
      );
    case 'wv-bundle-limit':
      return (
        <WvBundleLimitVisual
          accentColor={accentColor}
          sceneDurationSec={sceneDurationSec}
        />
      );
    case 'wv-lan-bridge':
      return (
        <WvLanBridgeVisual
          accentColor={accentColor}
          sceneDurationSec={sceneDurationSec}
        />
      );
    case 'wv-hot-reload':
      return (
        <WvHotReloadVisual
          accentColor={accentColor}
          sceneDurationSec={sceneDurationSec}
        />
      );
    case 'wv-scope-safe':
      return (
        <WvScopeSafeVisual
          accentColor={accentColor}
          sceneDurationSec={sceneDurationSec}
        />
      );
    case 'wv-summary':
      return (
        <WvSummaryVisual
          accentColor={accentColor}
          sceneDurationSec={sceneDurationSec}
        />
      );
    default:
      return (
        <WvIntroVisual
          accentColor={accentColor}
          sceneDurationSec={sceneDurationSec}
        />
      );
  }
};

export const WebViewVisualScene: React.FC<WebViewVisualSceneProps> = ({
  scene,
  accentColor,
}) => {
  const { fps } = useVideoConfig();
  const sceneDurationSec = Math.max(
    scene.durationInFrames / Math.max(fps, 1),
    1
  );

  return (
    <AbsoluteFill>
      <WebViewBackdrop accentColor={accentColor} imagePath={scene.imagePath} />

      <WebViewHeader
        badge={scene.badge}
        headline={scene.headline}
        subtext={scene.subtext}
        accentColor={accentColor}
      />

      {/* Safe 16:9 Stage with subtle anti-slideshow CameraRig motion */}
      <div
        style={{
          position: 'absolute',
          top: 196,
          left: 72,
          right: 72,
          height: 730,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CameraRig
          zoomRange={[1, 1.024]}
          driftPx={3.2}
          seed={scene.visualId ?? scene.id}
          sceneDurationInFrames={scene.durationInFrames}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {renderWebViewVisual(scene, accentColor, sceneDurationSec)}
        </CameraRig>
      </div>
    </AbsoluteFill>
  );
};
