import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, springTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { loadFont } from '@remotion/google-fonts/BeVietnamPro';
import { Captions } from '../primitives/Captions';
import { ProgressBar } from '../primitives/ProgressBar';
import { THEME_PALETTES } from './layout';
import { resolveSceneRenderer } from './registry';
import type { CaptionStyle, SceneItem, Storyboard, ThemePreset } from './types';

const { fontFamily } = loadFont('normal', {
  weights: ['500', '700', '800'],
  subsets: ['vietnamese', 'latin'],
});

export type StudioVideoProps = {
  [K in keyof Storyboard]: Storyboard[K];
};

const SceneContent: React.FC<{
  scene: SceneItem;
  accentColor: string;
  theme: ThemePreset;
  captionStyle: CaptionStyle;
  sfxEnabled: boolean;
  fadeOutBeforeEndFrames: number;
}> = ({
  scene,
  accentColor,
  theme,
  captionStyle,
  sfxEnabled,
  fadeOutBeforeEndFrames,
}) => {
  const { fps } = useVideoConfig();
  const Renderer = resolveSceneRenderer(scene);

  return (
    <AbsoluteFill>
      <Renderer scene={scene} accentColor={accentColor} theme={theme} />

      <Captions
        words={scene.words}
        narration={scene.narration}
        accentColor={accentColor}
        captionStyle={captionStyle}
        theme={theme}
        fadeOutBeforeEndFrames={fadeOutBeforeEndFrames}
      />

      {scene.audioPath ? <Audio src={staticFile(scene.audioPath)} /> : null}

      {sfxEnabled && scene.sfx
        ? scene.sfx.map((cue, idx) => (
            <Sequence
              key={`${scene.id}-sfx-${idx}`}
              from={Math.max(0, Math.round((cue.atMs / 1000) * fps))}
              durationInFrames={Math.max(Math.round(fps * 0.6), 20)}
            >
              <Audio
                src={staticFile(`assets/sfx/${cue.sound}.wav`)}
                volume={cue.volume ?? 0.35}
              />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};

function resolveBgmPath(bgmPath?: string): string | undefined {
  if (!bgmPath) {
    return undefined;
  }
  if (bgmPath.startsWith('audio/bgm-')) {
    return `assets/bgm/${bgmPath.slice('audio/'.length)}`;
  }
  return bgmPath;
}

export const StudioVideo: React.FC<StudioVideoProps> = ({
  scenes,
  transitionFrames,
  accentColor = '#38BDF8',
  theme = 'dark-tech',
  captionStyle = 'karaoke-pill',
  bgmPath = 'assets/bgm/bgm-tech.wav',
  bgmVolume = 0.08,
  sfxEnabled = true,
}) => {
  const resolvedBgmPath = resolveBgmPath(bgmPath);
  const { fps, durationInFrames } = useVideoConfig();
  const safeTransition = Math.max(0, transitionFrames);
  const palette = THEME_PALETTES[theme];

  const transitionOffsets: number[] = [];
  let runningCursor = 0;
  for (let i = 0; i < scenes.length - 1; i++) {
    const currentScene = scenes[i];
    if (!currentScene) {
      continue;
    }
    runningCursor += Math.max(currentScene.durationInFrames, 1) - safeTransition;
    transitionOffsets.push(Math.max(0, runningCursor));
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.bgPrimary,
        fontFamily,
      }}
    >
      {resolvedBgmPath ? (
        <Audio
          src={staticFile(resolvedBgmPath)}
          loop
          volume={(f) => {
            const fadeIn = interpolate(f, [0, fps], [0, bgmVolume], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const fadeOut = interpolate(
              f,
              [
                Math.max(0, durationInFrames - fps),
                Math.max(1, durationInFrames),
              ],
              [bgmVolume, 0],
              {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }
            );
            return Math.min(fadeIn, fadeOut);
          }}
        />
      ) : null}

      {sfxEnabled
        ? transitionOffsets.map((offsetFrame, index) => (
            <Sequence
              key={`whoosh-${index}`}
              from={offsetFrame}
              durationInFrames={Math.max(safeTransition + 8, 24)}
            >
              <Audio src={staticFile('assets/sfx/whoosh.wav')} volume={0.2} />
            </Sequence>
          ))
        : null}

      <TransitionSeries>
        {scenes.map((scene, index) => {
          const isLast = index === scenes.length - 1;
          const transitionTiming = springTiming({
            config: { damping: 200 },
            durationInFrames: safeTransition,
          });

          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence
                durationInFrames={Math.max(scene.durationInFrames, 1)}
              >
                <SceneContent
                  scene={scene}
                  accentColor={accentColor}
                  theme={theme}
                  captionStyle={captionStyle}
                  sfxEnabled={sfxEnabled}
                  fadeOutBeforeEndFrames={isLast ? 0 : safeTransition}
                />
              </TransitionSeries.Sequence>

              {!isLast && safeTransition > 0 ? (
                scene.transition === 'slide' ? (
                  <TransitionSeries.Transition
                    presentation={slide({ direction: 'from-right' })}
                    timing={transitionTiming}
                  />
                ) : scene.transition === 'wipe' ? (
                  <TransitionSeries.Transition
                    presentation={wipe({ direction: 'from-left' })}
                    timing={transitionTiming}
                  />
                ) : (
                  <TransitionSeries.Transition
                    presentation={fade()}
                    timing={transitionTiming}
                  />
                )
              ) : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>

      <ProgressBar accentColor={accentColor} theme={theme} />
    </AbsoluteFill>
  );
};
