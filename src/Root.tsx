import React from 'react';
import {
  Composition,
  Folder,
  type CalculateMetadataFunction,
} from 'remotion';
import { StudioVideo, type StudioVideoProps } from './core/StudioVideo';
import { ASPECT_DIMENSIONS } from './core/layout';
import { storyboardSchema } from './core/schema';
import { REGISTERED_PROJECTS } from './projects';

const DEFAULT_STORYBOARD: StudioVideoProps = {
  slug: 'sample',
  title: 'Sample Video Studio',
  aspectPreset: '9:16',
  theme: 'clean-light',
  captionStyle: 'karaoke-pill',
  voice: 'vi-VN-NamMinhNeural',
  rate: '+10%',
  bgmPath: 'assets/bgm/bgm-tech.wav',
  fps: 60,
  width: 1080,
  height: 1920,
  transitionFrames: 20,
  accentColor: '#0284C7',
  scenes: [
    {
      id: 'scene-1',
      type: 'kinetic-text',
      badge: 'VIDEO STUDIO',
      headline: 'Chào mừng đến với Video Studio',
      subtext:
        'Dựng video mọi tỷ lệ (16:9, 9:16, 1:1) từ JSON, 3D GLB, và video quay thật.',
      narration: 'Chào mừng đến với Video Studio.',
      durationInFrames: 180,
      words: [
        { word: 'Chào', startMs: 0, endMs: 400 },
        { word: 'mừng', startMs: 400, endMs: 800 },
        { word: 'đến', startMs: 800, endMs: 1200 },
        { word: 'với', startMs: 1200, endMs: 1600 },
        { word: 'Video', startMs: 1600, endMs: 2200 },
        { word: 'Studio.', startMs: 2200, endMs: 2800 },
      ],
    },
  ],
};

const calculateTotalFrames = (props: StudioVideoProps): number => {
  if (props.scenes.length === 0) {
    return 1;
  }
  const sumFrames = props.scenes.reduce(
    (total, scene) => total + Math.max(scene.durationInFrames, 1),
    0
  );
  const overlap =
    Math.max(props.scenes.length - 1, 0) *
    Math.max(props.transitionFrames, 0);
  return Math.max(sumFrames - overlap, 1);
};

const calculateStudioMetadata: CalculateMetadataFunction<
  StudioVideoProps
> = async ({ props }) => {
  const presetDims = props.aspectPreset
    ? ASPECT_DIMENSIONS[props.aspectPreset]
    : undefined;
  return {
    durationInFrames: calculateTotalFrames(props),
    fps: props.fps || 60,
    width: props.width || presetDims?.width || 1080,
    height: props.height || presetDims?.height || 1920,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Projects">
        {REGISTERED_PROJECTS.map((project) => (
          <Composition
            key={project.id}
            id={project.id}
            component={StudioVideo}
            schema={storyboardSchema}
            durationInFrames={calculateTotalFrames(project.props)}
            fps={project.props.fps}
            width={project.props.width}
            height={project.props.height}
            defaultProps={project.props}
            calculateMetadata={calculateStudioMetadata}
          />
        ))}
      </Folder>

      <Composition
        id="StudioVideo"
        component={StudioVideo}
        schema={storyboardSchema}
        durationInFrames={180}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_STORYBOARD}
        calculateMetadata={calculateStudioMetadata}
      />
      <Composition
        id="ShortVideo"
        component={StudioVideo}
        schema={storyboardSchema}
        durationInFrames={180}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_STORYBOARD}
        calculateMetadata={calculateStudioMetadata}
      />
    </>
  );
};
