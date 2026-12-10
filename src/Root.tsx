import React from 'react';
import {
  Composition,
  Folder,
  type CalculateMetadataFunction,
} from 'remotion';
import { StudioVideo, type StudioVideoProps } from './core/StudioVideo';
import { ASPECT_DIMENSIONS } from './core/layout';
import { storyboardSchema } from './core/schema';
import { calculateTotalFrames } from './core/timing';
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
  sfxEnabled: true,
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
        'Dựng video mọi tỷ lệ (16:9, 9:16, 1:1, 4:5) từ JSON, 3D GLB, và video quay thật.',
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

const calculateStudioMetadata: CalculateMetadataFunction<
  StudioVideoProps
> = async ({ props, defaultProps }) => {
  const presetDims = props.aspectPreset
    ? ASPECT_DIMENSIONS[props.aspectPreset]
    : undefined;

  const presetChanged =
    Boolean(props.aspectPreset) &&
    props.aspectPreset !== defaultProps.aspectPreset;
  const dimsManuallyChanged =
    props.width !== defaultProps.width || props.height !== defaultProps.height;

  const resolvedWidth =
    presetChanged && !dimsManuallyChanged && presetDims
      ? presetDims.width
      : props.width || presetDims?.width || 1080;
  const resolvedHeight =
    presetChanged && !dimsManuallyChanged && presetDims
      ? presetDims.height
      : props.height || presetDims?.height || 1920;

  return {
    durationInFrames: calculateTotalFrames(props),
    fps: props.fps || 60,
    width: resolvedWidth,
    height: resolvedHeight,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {REGISTERED_PROJECTS.length > 0 && (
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
      )}

      <Composition
        id="StudioVideo"
        component={StudioVideo}
        schema={storyboardSchema}
        durationInFrames={calculateTotalFrames(DEFAULT_STORYBOARD)}
        fps={DEFAULT_STORYBOARD.fps}
        width={DEFAULT_STORYBOARD.width}
        height={DEFAULT_STORYBOARD.height}
        defaultProps={DEFAULT_STORYBOARD}
        calculateMetadata={calculateStudioMetadata}
      />
    </>
  );
};
