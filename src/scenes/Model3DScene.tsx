import React, { Suspense, useEffect, useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useSceneContext, useSceneDuration } from '../core/SceneContext';
import { resolveAssetSrc } from '../core/assets';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { SceneItem, ThemePreset } from '../core/types';
import { Backdrop } from '../primitives/Backdrop';
import { SceneHeader } from '../primitives/SceneHeader';

const StudioEnvironment: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnvironment = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
    const previousEnv = scene.environment;
    scene.environment = envTarget.texture;

    return () => {
      scene.environment = previousEnv;
      envTarget.dispose();
      roomEnvironment.dispose();
      pmremGenerator.dispose();
    };
  }, [gl, scene]);

  return null;
};

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const materials = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];
      for (const mat of materials) {
        if (mat && typeof mat.dispose === 'function') {
          mat.dispose();
        }
      }
    }
  });
}

const GlbModel: React.FC<{
  modelPath: string;
  rotations: number;
  offsetX: number;
  sceneDuration: number;
}> = ({ modelPath, rotations, offsetX, sceneDuration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const modelUrl = resolveAssetSrc(modelPath);
  const gltf = useLoader(GLTFLoader, modelUrl);

  const modelScene = useMemo(() => {
    const root = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    const normalizedScale = 2.2 / maxAxis;

    root.position.set(
      -center.x * normalizedScale,
      -center.y * normalizedScale,
      -center.z * normalizedScale
    );
    root.scale.setScalar(normalizedScale);

    return root;
  }, [gltf.scene]);

  useEffect(() => {
    return () => {
      disposeObject3D(modelScene);
    };
  }, [modelScene]);

  const entranceScale = interpolate(
    frame,
    [0, Math.max(1, 1.2 * fps)],
    [0.65, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.spring({ damping: 180 }),
    }
  );

  const rotationY = interpolate(
    frame,
    [0, Math.max(sceneDuration, 1)],
    [-0.4, -0.4 + Math.PI * 2 * rotations],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const timeSec = frame / Math.max(fps, 1);
  const rotationX = 0.08 + Math.sin(timeSec * 0.9) * 0.06;
  const floatY = Math.sin(timeSec * 1.4) * 0.05;

  return (
    <group
      position={[offsetX, floatY, 0]}
      rotation={[rotationX, rotationY, 0]}
      scale={[entranceScale, entranceScale, entranceScale]}
    >
      <primitive object={modelScene} />
    </group>
  );
};

export interface Model3DSceneProps {
  scene: SceneItem;
  accentColor: string;
  theme?: ThemePreset;
}

export const Model3DScene: React.FC<Model3DSceneProps> = ({
  scene,
  accentColor,
  theme = 'dark-tech',
}) => {
  const layout = useViewportLayout();
  const sceneDuration = useSceneDuration();
  const ctx = useSceneContext();
  const palette = THEME_PALETTES[theme];
  const scale = layout.scaleFactor;

  const modelPath = scene.model3d?.modelPath;
  const rotations = scene.model3d?.rotations ?? 1;

  // Pull camera further back on portrait/square so 3D models never clip horizontally
  const cameraZ = layout.isLandscape ? 4.1 : layout.isSquare ? 4.7 : 5.6;
  const hasCaptions = ctx.captionStyle !== 'none';
  const chipBottom = hasCaptions
    ? layout.captionReserve + Math.round(16 * scale)
    : Math.round(layout.padX * 0.9);

  return (
    <AbsoluteFill>
      <Backdrop
        accentColor={accentColor}
        theme={theme}
        imagePath={scene.imagePath}
      />

      {modelPath ? (
        <ThreeCanvas
          width={layout.width}
          height={layout.height}
          camera={{ position: [0, 0.1, cameraZ], fov: 38 }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <StudioEnvironment />
          <ambientLight intensity={palette.isLight ? 0.65 : 0.45} />
          <hemisphereLight
            args={[
              palette.isLight ? '#FFFFFF' : '#E0F2FE',
              palette.isLight ? '#CBD5E1' : '#0F172A',
              0.65,
            ]}
          />
          <directionalLight position={[4, 5, 4]} intensity={1.8} />
          <pointLight
            position={[-3, 2, 2]}
            intensity={1.4}
            color={accentColor}
          />
          <pointLight position={[3, -2, -2]} intensity={1.2} color="#6366F1" />
          <Suspense fallback={null}>
            <GlbModel
              modelPath={modelPath}
              rotations={rotations}
              offsetX={layout.isLandscape ? 0.85 : 0}
              sceneDuration={sceneDuration}
            />
          </Suspense>
        </ThreeCanvas>
      ) : null}

      <SceneHeader
        badge={scene.badge}
        headline={scene.headline}
        subtext={scene.subtext}
        accentColor={accentColor}
        theme={theme}
      />

      {scene.model3d?.specChip ? (
        <div
          style={{
            position: 'absolute',
            left: layout.padX,
            bottom: chipBottom,
            maxWidth: `calc(100% - ${layout.padX * 2}px)`,
            padding: `${Math.round(10 * scale)}px ${Math.round(20 * scale)}px`,
            borderRadius: Math.round(12 * scale),
            backgroundColor: palette.surface,
            border: `1px solid ${palette.surfaceBorder}`,
            boxShadow: palette.shadow,
            color: palette.textMuted,
            fontSize: Math.round(20 * scale),
            fontWeight: 600,
            zIndex: 5,
          }}
        >
          {scene.model3d.specChip}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
