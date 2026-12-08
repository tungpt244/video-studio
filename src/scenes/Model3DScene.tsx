import React, { useEffect, useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useViewportLayout } from '../core/layout';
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

const GlbModel: React.FC<{
  modelPath: string;
  rotations: number;
  offsetX: number;
}> = ({ modelPath, rotations, offsetX }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const gltf = useLoader(GLTFLoader, staticFile(modelPath));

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

  const entranceScale = interpolate(frame, [0, 1.2 * fps], [0.65, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.spring({ damping: 180 }),
  });

  const rotationY = interpolate(
    frame,
    [0, Math.max(durationInFrames, 1)],
    [-0.4, -0.4 + Math.PI * 2 * rotations],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const rotationX = 0.08 + Math.sin((frame / Math.max(fps, 1)) * 0.9) * 0.06;
  const floatY = Math.sin((frame / Math.max(fps, 1)) * 1.4) * 0.05;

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

interface Model3DSceneProps {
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
  const modelPath = scene.model3d?.modelPath;
  const rotations = scene.model3d?.rotations ?? 1;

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
          camera={{ position: [0, 0.1, 4.1], fov: 38 }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <StudioEnvironment />
          <ambientLight intensity={0.45} />
          <hemisphereLight args={['#E0F2FE', '#0F172A', 0.6]} />
          <directionalLight position={[4, 5, 4]} intensity={1.8} />
          <pointLight position={[-3, 2, 2]} intensity={1.4} color={accentColor} />
          <pointLight position={[3, -2, -2]} intensity={1.2} color="#6366F1" />
          <GlbModel
            modelPath={modelPath}
            rotations={rotations}
            offsetX={layout.isLandscape ? 0.85 : 0}
          />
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
            bottom: layout.captionBottom + 96,
            padding: '10px 20px',
            borderRadius: 12,
            backgroundColor: 'rgba(15, 23, 42, 0.78)',
            border: '1px solid rgba(148, 163, 184, 0.24)',
            color: '#94A3B8',
            fontSize: 20,
            fontWeight: 600,
          }}
        >
          {scene.model3d.specChip}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
