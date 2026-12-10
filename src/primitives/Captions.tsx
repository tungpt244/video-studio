import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useSceneDuration } from '../core/SceneContext';
import { getContrastTextColor } from '../core/assets';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { CaptionStyle, ThemePreset, WordTiming } from '../core/types';

export interface CaptionsProps {
  words: WordTiming[];
  narration?: string;
  accentColor: string;
  captionStyle?: CaptionStyle;
  theme?: ThemePreset;
  fadeOutBeforeEndFrames?: number;
}

interface CaptionChunk {
  text?: string;
  words: WordTiming[];
  startMs: number;
  endMs: number;
  displayStartMs: number;
  displayEndMs: number;
}

function normalizeToken(token: string): string {
  return token
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
    .toLowerCase();
}

function splitSentenceByClause(sentence: string, maxChars: number): string[] {
  const trimmed = sentence.trim();
  if (!trimmed) {
    return [];
  }
  if (trimmed.length <= maxChars) {
    return [trimmed];
  }

  const mid = Math.floor(trimmed.length / 2);
  const minSide = Math.max(12, Math.floor(trimmed.length * 0.25));

  // Prefer clause punctuation closest to the midpoint while avoiding tiny fragments
  let bestSplitIdx = -1;
  let bestDistance = Infinity;
  for (let i = minSide; i <= trimmed.length - minSide; i++) {
    const ch = trimmed[i];
    if (ch === ',' || ch === ';' || ch === ':' || ch === '—') {
      const dist = Math.abs(i - mid);
      if (dist < bestDistance) {
        bestDistance = dist;
        bestSplitIdx = i + 1;
      }
    }
  }

  // Fallback to nearest space around midpoint
  if (bestSplitIdx === -1) {
    for (let offset = 0; offset <= mid - minSide; offset++) {
      const rightIdx = mid + offset;
      const leftIdx = mid - offset;
      if (rightIdx < trimmed.length - minSide && trimmed[rightIdx] === ' ') {
        bestSplitIdx = rightIdx;
        break;
      }
      if (leftIdx >= minSide && trimmed[leftIdx] === ' ') {
        bestSplitIdx = leftIdx;
        break;
      }
    }
  }

  if (bestSplitIdx <= 0 || bestSplitIdx >= trimmed.length) {
    return [trimmed];
  }

  const left = trimmed.slice(0, bestSplitIdx).trim();
  const right = trimmed.slice(bestSplitIdx).trim();
  if (!left || !right) {
    return [trimmed];
  }

  return [
    ...splitSentenceByClause(left, maxChars),
    ...splitSentenceByClause(right, maxChars),
  ];
}

/**
 * Splits narration into sentences only when punctuation is followed by whitespace
 * so IPs (`192.168.1.1`), decimals (`3.14`), versions (`v2.0`), and filenames
 * (`storyboard.json`) are never split mid-token.
 */
function splitNarrationIntoSegments(narration: string, maxChars: number): string[] {
  const clean = narration.trim();
  if (!clean) {
    return [];
  }

  const sentences = clean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const segments: string[] = [];

  for (const sentence of sentences) {
    const parts = splitSentenceByClause(sentence, maxChars);
    for (const part of parts) {
      if (part) {
        segments.push(part);
      }
    }
  }

  return segments;
}

function withDisplayWindows(
  rawChunks: Array<{
    text?: string;
    words: WordTiming[];
    startMs: number;
    endMs: number;
  }>
): CaptionChunk[] {
  return rawChunks.map((chunk, index) => {
    const nextChunk = rawChunks[index + 1];
    const displayStartMs = index === 0 ? 0 : chunk.startMs;
    const displayEndMs = nextChunk
      ? Math.max(
          displayStartMs + 80,
          Math.min(chunk.endMs + 100, nextChunk.startMs)
        )
      : chunk.endMs + 280;

    return {
      ...chunk,
      displayStartMs,
      displayEndMs,
    };
  });
}

function buildSubtitleBarChunks(
  words: WordTiming[],
  narration: string | undefined,
  maxChars: number,
  fallbackWordsPerChunk: number
): CaptionChunk[] {
  const cleanNarration = narration?.trim();
  if (!cleanNarration) {
    return buildFixedWordChunks(words, fallbackWordsPerChunk);
  }

  const segments = splitNarrationIntoSegments(cleanNarration, maxChars);
  if (segments.length === 0) {
    return buildFixedWordChunks(words, fallbackWordsPerChunk);
  }

  const segmentTokenCounts = segments.map(
    (seg) =>
      seg
        .split(/\s+/)
        .filter((t) => normalizeToken(t).length > 0 || t.length > 0).length
  );
  const totalSegmentTokens = segmentTokenCounts.reduce(
    (sum, count) => sum + count,
    0
  );

  const rawChunks: Array<{
    text: string;
    words: WordTiming[];
    startMs: number;
    endMs: number;
  }> = [];

  if (totalSegmentTokens === words.length) {
    let cursor = 0;
    for (let i = 0; i < segments.length; i++) {
      const count = Math.max(1, segmentTokenCounts[i] ?? 1);
      const slice = words.slice(cursor, cursor + count);
      cursor += count;
      const first = slice[0] ?? words[Math.min(cursor, words.length - 1)];
      const last = slice[slice.length - 1] ?? first;
      if (first && last) {
        rawChunks.push({
          text: segments[i] ?? '',
          words: slice,
          startMs: first.startMs,
          endMs: last.endMs,
        });
      }
    }
  } else {
    let allocatedTokens = 0;
    let prevWordIdx = 0;
    for (let i = 0; i < segments.length; i++) {
      const count = segmentTokenCounts[i] ?? 1;
      allocatedTokens += count;
      const targetEndIdx =
        i === segments.length - 1
          ? words.length
          : Math.min(
              words.length,
              Math.max(
                prevWordIdx + 1,
                Math.round(
                  (allocatedTokens / Math.max(totalSegmentTokens, 1)) *
                    words.length
                )
              )
            );

      const safeStartIdx = Math.min(prevWordIdx, words.length - 1);
      const slice = words.slice(safeStartIdx, targetEndIdx);
      const first = slice[0] ?? words[safeStartIdx];
      const last = slice[slice.length - 1] ?? first;
      if (first && last) {
        rawChunks.push({
          text: segments[i] ?? '',
          words: slice,
          startMs: first.startMs,
          endMs: last.endMs,
        });
      }
      prevWordIdx = targetEndIdx;
    }
  }

  return withDisplayWindows(rawChunks);
}

function buildFixedWordChunks(
  words: WordTiming[],
  wordsPerChunk: number
): CaptionChunk[] {
  const rawChunks: Array<{
    words: WordTiming[];
    startMs: number;
    endMs: number;
  }> = [];
  let buffer: WordTiming[] = [];

  for (const word of words) {
    buffer.push(word);
    const endsClause = /[.,!?;:]$/.test(word.word);
    if (buffer.length >= wordsPerChunk || endsClause) {
      const first = buffer[0];
      const last = buffer[buffer.length - 1];
      if (first && last) {
        rawChunks.push({
          words: buffer,
          startMs: first.startMs,
          endMs: last.endMs,
        });
      }
      buffer = [];
    }
  }

  if (buffer.length > 0) {
    const first = buffer[0];
    const last = buffer[buffer.length - 1];
    if (first && last) {
      rawChunks.push({
        words: buffer,
        startMs: first.startMs,
        endMs: last.endMs,
      });
    }
  }

  return withDisplayWindows(rawChunks);
}

export const Captions: React.FC<CaptionsProps> = ({
  words,
  narration,
  accentColor,
  captionStyle = 'karaoke-pill',
  theme = 'dark-tech',
  fadeOutBeforeEndFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneDuration = useSceneDuration();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];
  const scale = layout.scaleFactor;

  const maxChars = layout.isLandscape ? 140 : layout.isSquare ? 86 : 62;
  const fallbackWordsPerChunk =
    captionStyle === 'subtitle-bar'
      ? Math.max(layout.wordsPerChunk, 8)
      : layout.wordsPerChunk;

  const chunks = useMemo<CaptionChunk[]>(() => {
    if (words.length === 0 || captionStyle === 'none') {
      return [];
    }
    if (captionStyle === 'subtitle-bar') {
      return buildSubtitleBarChunks(
        words,
        narration,
        maxChars,
        fallbackWordsPerChunk
      );
    }
    return buildFixedWordChunks(words, fallbackWordsPerChunk);
  }, [words, narration, captionStyle, maxChars, fallbackWordsPerChunk]);

  if (captionStyle === 'none' || chunks.length === 0) {
    return null;
  }

  // Hide cleanly before TransitionSeries overlaps into the next scene
  const hideFromFrame =
    fadeOutBeforeEndFrames > 0
      ? Math.max(1, sceneDuration - fadeOutBeforeEndFrames)
      : sceneDuration;

  if (frame >= hideFromFrame) {
    return null;
  }

  const currentMs = (frame / Math.max(fps, 1)) * 1000;
  const activeIndex = chunks.findIndex(
    (chunk) =>
      currentMs >= chunk.displayStartMs && currentMs < chunk.displayEndMs
  );

  if (activeIndex === -1) {
    return null;
  }

  const activeChunk = chunks[activeIndex];
  if (!activeChunk) {
    return null;
  }

  const nextChunk = chunks[activeIndex + 1];
  const isLastChunk = activeIndex === chunks.length - 1;
  const fadeInFrames = Math.max(1, Math.round(fps * 0.1));
  const fadeOutFrames = Math.max(1, Math.round(fps * 0.14));

  const transitionFadeOutOpacity =
    fadeOutBeforeEndFrames > 0
      ? interpolate(
          frame,
          [Math.max(0, hideFromFrame - fadeOutFrames), hideFromFrame],
          [1, 0],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        )
      : 1;

  if (captionStyle === 'subtitle-bar') {
    const text =
      activeChunk.text ?? activeChunk.words.map((w) => w.word).join(' ');

    const chunkStartFrame = Math.floor(
      (activeChunk.displayStartMs / 1000) * fps
    );
    const chunkEndFrame = Math.floor((activeChunk.displayEndMs / 1000) * fps);

    const fadeInOpacity =
      activeIndex === 0
        ? 1
        : interpolate(
            frame,
            [chunkStartFrame, chunkStartFrame + fadeInFrames],
            [0, 1],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }
          );

    const hasPauseAfter =
      isLastChunk ||
      (nextChunk !== undefined &&
        nextChunk.startMs - activeChunk.displayEndMs > 180);

    const chunkFadeOutOpacity = hasPauseAfter
      ? interpolate(
          frame,
          [Math.max(chunkStartFrame, chunkEndFrame - fadeOutFrames), chunkEndFrame],
          [1, 0],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        )
      : 1;

    const opacity = Math.min(
      fadeInOpacity,
      chunkFadeOutOpacity,
      transitionFadeOutOpacity
    );

    if (opacity <= 0.01) {
      return null;
    }

    const subtitleFontSize = layout.isLandscape
      ? Math.round(28 * scale)
      : Math.max(Math.round(22 * scale), Math.round(layout.captionFontSize * 0.78));

    return (
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          bottom: layout.captionBottom,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
          opacity,
          zIndex: 25,
        }}
      >
        <div
          style={{
            backgroundColor: palette.captionBg,
            border: `1px solid ${palette.captionBorder}`,
            borderRadius: Math.round(14 * scale),
            padding: `${Math.round(12 * scale)}px ${Math.round(
              (layout.isLandscape ? 28 : 22) * scale
            )}px`,
            maxWidth: layout.isLandscape
              ? Math.round(layout.width * 0.82)
              : '100%',
            color: palette.captionText,
            fontSize: subtitleFontSize,
            fontWeight: 600,
            lineHeight: 1.38,
            textAlign: 'center',
            textWrap: 'balance',
            boxShadow: palette.shadow,
          }}
        >
          {text}
        </div>
      </div>
    );
  }

  // Karaoke Pill style
  const chunkStartFrame = Math.floor((activeChunk.startMs / 1000) * fps);
  const chunkPop = spring({
    frame: Math.max(0, frame - chunkStartFrame),
    fps,
    config: { damping: 16, stiffness: 220, mass: 0.7 },
  });

  const activeWordTextColor = getContrastTextColor(accentColor);
  const containerOpacity =
    interpolate(chunkPop, [0, 0.3], [0.5, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) * transitionFadeOutOpacity;

  if (containerOpacity <= 0.01) {
    return null;
  }

  const sideInset = layout.isLandscape
    ? Math.round(layout.width * 0.075)
    : layout.padX;
  const showContainerBox =
    layout.isLandscape || layout.isSquare || palette.isLight;

  return (
    <div
      style={{
        position: 'absolute',
        left: sideInset,
        right: sideInset,
        bottom: layout.captionBottom,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 25,
        transform: `translate3d(0, ${interpolate(
          chunkPop,
          [0, 1],
          [Math.round(14 * scale), 0]
        ).toFixed(2)}px, 0) scale(${interpolate(
          chunkPop,
          [0, 1],
          [0.92, 1]
        ).toFixed(4)})`,
        opacity: containerOpacity,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          columnGap: Math.round((layout.isLandscape ? 10 : 12) * scale),
          rowGap: Math.round((layout.isLandscape ? 6 : 10) * scale),
          maxWidth: '100%',
          ...(showContainerBox
            ? {
                backgroundColor: palette.captionBg,
                border: `1px solid ${palette.captionBorder}`,
                borderRadius: Math.round(18 * scale),
                padding: `${Math.round(10 * scale)}px ${Math.round(24 * scale)}px`,
                boxShadow: palette.shadow,
              }
            : {}),
        }}
      >
        {activeChunk.words.map((item, idx) => {
          const nextWord = activeChunk.words[idx + 1];
          const activeUntilMs = nextWord
            ? Math.min(item.endMs + 60, nextWord.startMs)
            : item.endMs + 60;
          const isActive =
            currentMs >= item.startMs && currentMs < activeUntilMs;
          const isSpoken = currentMs >= activeUntilMs;

          const wordStartFrame = Math.floor((item.startMs / 1000) * fps);
          const wordBounce = isActive
            ? spring({
                frame: Math.max(0, frame - wordStartFrame),
                fps,
                config: { damping: 14, stiffness: 260, mass: 0.6 },
              })
            : 0;

          const activeScale = isActive
            ? interpolate(
                wordBounce,
                [0, 1],
                [1.0, layout.isLandscape ? 1.06 : 1.1]
              )
            : 1.0;

          return (
            <span
              key={`${item.word}-${item.startMs}-${idx}`}
              style={{
                display: 'inline-block',
                fontSize: layout.captionFontSize,
                fontWeight: 800,
                lineHeight: 1.18,
                padding: isActive
                  ? `${Math.round((layout.isLandscape ? 4 : 6) * scale)}px ${Math.round(
                      (layout.isLandscape ? 12 : 16) * scale
                    )}px`
                  : `${Math.round((layout.isLandscape ? 4 : 6) * scale)}px ${Math.round(
                      (layout.isLandscape ? 2 : 4) * scale
                    )}px`,
                borderRadius: Math.round((layout.isLandscape ? 10 : 14) * scale),
                backgroundColor: isActive ? accentColor : 'transparent',
                color: isActive
                  ? activeWordTextColor
                  : isSpoken
                    ? palette.captionText
                    : 'rgba(248, 250, 252, 0.86)',
                transform: `scale(${activeScale.toFixed(4)})`,
                textShadow:
                  isActive || showContainerBox
                    ? 'none'
                    : '0 4px 10px rgba(0, 0, 0, 0.95), 0 0 22px rgba(0, 0, 0, 0.85)',
              }}
            >
              {item.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
