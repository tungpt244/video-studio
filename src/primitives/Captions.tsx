import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME_PALETTES, useViewportLayout } from '../core/layout';
import type { CaptionStyle, ThemePreset, WordTiming } from '../core/types';

interface CaptionsProps {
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
        bestSplitIdx = i + 1; // include punctuation on left side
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

function splitNarrationIntoSegments(narration: string, maxChars: number): string[] {
  const clean = narration.trim();
  if (!clean) {
    return [];
  }

  const sentences = clean.match(/[^.!?]+[.!?]*/g) ?? [clean];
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
  rawChunks: Array<{ text?: string; words: WordTiming[]; startMs: number; endMs: number }>
): CaptionChunk[] {
  return rawChunks.map((chunk, index) => {
    const nextChunk = rawChunks[index + 1];
    const displayStartMs = index === 0 ? 0 : chunk.startMs;
    const displayEndMs = nextChunk
      ? Math.max(displayStartMs + 80, Math.min(chunk.endMs + 100, nextChunk.startMs))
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
    (seg) => seg.split(/\s+/).filter((t) => normalizeToken(t).length > 0 || t.length > 0).length
  );
  const totalSegmentTokens = segmentTokenCounts.reduce((sum, count) => sum + count, 0);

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
    // Proportional index mapping so slight tokenization diffs never go out of bounds
    // and the last segment always reaches the final word.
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
                Math.round((allocatedTokens / Math.max(totalSegmentTokens, 1)) * words.length)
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
  const rawChunks: Array<{ words: WordTiming[]; startMs: number; endMs: number }> = [];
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
  const { fps, durationInFrames } = useVideoConfig();
  const layout = useViewportLayout();
  const palette = THEME_PALETTES[theme];

  const maxChars = layout.isLandscape ? 155 : layout.isSquare ? 95 : 68;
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
      ? Math.max(1, durationInFrames - fadeOutBeforeEndFrames)
      : durationInFrames;

  if (frame >= hideFromFrame) {
    return null;
  }

  const currentMs = (frame / fps) * 1000;
  const activeIndex = chunks.findIndex(
    (chunk) => currentMs >= chunk.displayStartMs && currentMs < chunk.displayEndMs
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

  if (captionStyle === 'subtitle-bar') {
    const text =
      activeChunk.text ?? activeChunk.words.map((w) => w.word).join(' ');

    const chunkStartFrame = Math.floor((activeChunk.displayStartMs / 1000) * fps);
    const chunkEndFrame = Math.floor((activeChunk.displayEndMs / 1000) * fps);

    const fadeInOpacity =
      activeIndex === 0
        ? 1
        : interpolate(frame, [chunkStartFrame, chunkStartFrame + 6], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

    const hasPauseAfter =
      isLastChunk ||
      (nextChunk !== undefined &&
        nextChunk.startMs - activeChunk.displayEndMs > 180);

    const chunkFadeOutOpacity = hasPauseAfter
      ? interpolate(frame, [chunkEndFrame - 8, chunkEndFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

    const transitionFadeOutOpacity =
      fadeOutBeforeEndFrames > 0
        ? interpolate(frame, [hideFromFrame - 8, hideFromFrame], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 1;

    const opacity = Math.min(
      fadeInOpacity,
      chunkFadeOutOpacity,
      transitionFadeOutOpacity
    );

    if (opacity <= 0.01) {
      return null;
    }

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
        }}
      >
        <div
          style={{
            backgroundColor: palette.captionBg,
            border: '1px solid rgba(148, 163, 184, 0.24)',
            borderRadius: 14,
            padding: layout.isLandscape ? '12px 28px' : '12px 24px',
            maxWidth: layout.isLandscape ? 1560 : '100%',
            color: '#F8FAFC',
            fontSize: layout.isLandscape
              ? 28
              : Math.max(24, Math.round(layout.captionFontSize * 0.82)),
            fontWeight: 600,
            lineHeight: 1.38,
            textAlign: 'center',
            textWrap: 'balance',
            boxShadow: '0 8px 28px rgba(0, 0, 0, 0.42)',
          }}
        >
          {text}
        </div>
      </div>
    );
  }

  const chunkStartFrame = Math.floor((activeChunk.startMs / 1000) * fps);
  const chunkPop = spring({
    frame: Math.max(0, frame - chunkStartFrame),
    fps,
    config: { damping: 16, stiffness: 220, mass: 0.7 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: layout.isLandscape ? 140 : 56,
        right: layout.isLandscape ? 140 : 56,
        bottom: layout.captionBottom,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        transform: `translate3d(0, ${interpolate(chunkPop, [0, 1], [14, 0]).toFixed(
          2
        )}px, 0) scale(${interpolate(chunkPop, [0, 1], [0.92, 1]).toFixed(4)})`,
        opacity: interpolate(chunkPop, [0, 0.3], [0.5, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          columnGap: layout.isLandscape ? 10 : 14,
          rowGap: layout.isLandscape ? 6 : 12,
          maxWidth: '100%',
          ...(layout.isLandscape || layout.isSquare
            ? {
                backgroundColor: palette.captionBg,
                border: '1px solid rgba(148, 163, 184, 0.22)',
                borderRadius: 18,
                padding: '10px 26px',
              }
            : {}),
        }}
      >
        {activeChunk.words.map((item, idx) => {
          const isActive =
            currentMs >= item.startMs && currentMs <= item.endMs + 60;
          const isSpoken = currentMs > item.endMs + 60;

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
                [1.0, layout.isLandscape ? 1.06 : 1.12]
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
                  ? layout.isLandscape
                    ? '4px 12px'
                    : '6px 18px'
                  : layout.isLandscape
                    ? '4px 2px'
                    : '6px 4px',
                borderRadius: layout.isLandscape ? 10 : 16,
                backgroundColor: isActive ? accentColor : 'transparent',
                color: isActive
                  ? '#060A14'
                  : isSpoken
                    ? '#FFFFFF'
                    : 'rgba(248, 250, 252, 0.86)',
                transform: `scale(${activeScale.toFixed(4)})`,
                textShadow: isActive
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
