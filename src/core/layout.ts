import { useVideoConfig } from 'remotion';
import type { AspectPreset, ThemePreset } from './types';

export const ASPECT_DIMENSIONS: Record<
  AspectPreset,
  { width: number; height: number }
> = {
  '16:9': { width: 1920, height: 1080 },
  '9:16': { width: 1080, height: 1920 },
  '1:1': { width: 1080, height: 1080 },
  '4:5': { width: 1080, height: 1350 },
};

export interface ThemePalette {
  bgPrimary: string;
  bgSecondary: string;
  surface: string;
  surfaceBorder: string;
  textPrimary: string;
  textMuted: string;
  gridColor: string;
  scrimTop: string;
  scrimBottom: string;
  captionBg: string;
}

export const THEME_PALETTES: Record<ThemePreset, ThemePalette> = {
  'dark-tech': {
    bgPrimary: '#070B14',
    bgSecondary: '#0F172A',
    surface: 'rgba(15, 23, 42, 0.9)',
    surfaceBorder: 'rgba(148, 163, 184, 0.25)',
    textPrimary: '#F8FAFC',
    textMuted: '#CBD5E1',
    gridColor: 'rgba(148, 163, 184, 0.05)',
    scrimTop: 'rgba(6, 10, 20, 0.72)',
    scrimBottom: 'rgba(6, 10, 20, 0.88)',
    captionBg: 'rgba(6, 10, 20, 0.82)',
  },
  'clean-light': {
    bgPrimary: '#F8FAFC',
    bgSecondary: '#E2E8F0',
    surface: 'rgba(255, 255, 255, 0.92)',
    surfaceBorder: 'rgba(15, 23, 42, 0.14)',
    textPrimary: '#0F172A',
    textMuted: '#475569',
    gridColor: 'rgba(15, 23, 42, 0.05)',
    scrimTop: 'rgba(248, 250, 252, 0.72)',
    scrimBottom: 'rgba(248, 250, 252, 0.88)',
    captionBg: 'rgba(15, 23, 42, 0.86)',
  },
  'editorial-warm': {
    bgPrimary: '#16110E',
    bgSecondary: '#261C16',
    surface: 'rgba(38, 28, 22, 0.9)',
    surfaceBorder: 'rgba(251, 191, 36, 0.24)',
    textPrimary: '#FEF3C7',
    textMuted: '#E7D5C0',
    gridColor: 'rgba(251, 191, 36, 0.05)',
    scrimTop: 'rgba(22, 17, 14, 0.72)',
    scrimBottom: 'rgba(22, 17, 14, 0.88)',
    captionBg: 'rgba(22, 17, 14, 0.84)',
  },
  cinema: {
    bgPrimary: '#050507',
    bgSecondary: '#11131A',
    surface: 'rgba(17, 19, 26, 0.9)',
    surfaceBorder: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#FFFFFF',
    textMuted: '#D4D4D8',
    gridColor: 'rgba(255, 255, 255, 0.03)',
    scrimTop: 'rgba(5, 5, 7, 0.78)',
    scrimBottom: 'rgba(5, 5, 7, 0.92)',
    captionBg: 'rgba(5, 5, 7, 0.85)',
  },
};

export type ViewportOrientation = 'landscape' | 'portrait' | 'square';

export interface ViewportLayout {
  width: number;
  height: number;
  orientation: ViewportOrientation;
  isLandscape: boolean;
  isPortrait: boolean;
  isSquare: boolean;
  padX: number;
  progressTop: number;
  progressHeight: number;
  headerTop: number;
  stageTop: number;
  stageHeight: number;
  captionBottom: number;
  headlineSize: number;
  subtextSize: number;
  badgeSize: number;
  captionFontSize: number;
  wordsPerChunk: number;
}

export function useViewportLayout(): ViewportLayout {
  const { width, height } = useVideoConfig();
  const ratio = width / Math.max(height, 1);

  const orientation: ViewportOrientation =
    ratio > 1.15 ? 'landscape' : ratio < 0.85 ? 'portrait' : 'square';
  const isLandscape = orientation === 'landscape';
  const isPortrait = orientation === 'portrait';
  const isSquare = orientation === 'square';

  const scaleFactor = Math.min(width, height) / 1080;

  if (isLandscape) {
    return {
      width,
      height,
      orientation,
      isLandscape,
      isPortrait,
      isSquare,
      padX: Math.round(72 * scaleFactor),
      progressTop: Math.round(20 * scaleFactor),
      progressHeight: Math.max(4, Math.round(6 * scaleFactor)),
      headerTop: Math.round(42 * scaleFactor),
      stageTop: Math.round(196 * scaleFactor),
      stageHeight: Math.round(730 * scaleFactor),
      captionBottom: Math.round(32 * scaleFactor),
      headlineSize: Math.round(44 * scaleFactor),
      subtextSize: Math.round(22 * scaleFactor),
      badgeSize: Math.round(17 * scaleFactor),
      captionFontSize: Math.round(32 * scaleFactor),
      wordsPerChunk: 7,
    };
  }

  if (isSquare) {
    return {
      width,
      height,
      orientation,
      isLandscape,
      isPortrait,
      isSquare,
      padX: Math.round(56 * scaleFactor),
      progressTop: Math.round(28 * scaleFactor),
      progressHeight: Math.max(5, Math.round(7 * scaleFactor)),
      headerTop: Math.round(58 * scaleFactor),
      stageTop: Math.round(240 * scaleFactor),
      stageHeight: Math.round(640 * scaleFactor),
      captionBottom: Math.round(48 * scaleFactor),
      headlineSize: Math.round(44 * scaleFactor),
      subtextSize: Math.round(24 * scaleFactor),
      badgeSize: Math.round(18 * scaleFactor),
      captionFontSize: Math.round(36 * scaleFactor),
      wordsPerChunk: 5,
    };
  }

  // Portrait (9:16 / 4:5)
  const isTall = height / Math.max(width, 1) > 1.5;
  return {
    width,
    height,
    orientation,
    isLandscape,
    isPortrait,
    isSquare,
    padX: Math.round(56 * scaleFactor),
    progressTop: Math.round((isTall ? 52 : 34) * scaleFactor),
    progressHeight: Math.max(6, Math.round(8 * scaleFactor)),
    headerTop: Math.round((isTall ? 116 : 74) * scaleFactor),
    stageTop: Math.round((isTall ? 390 : 280) * scaleFactor),
    stageHeight: Math.round((isTall ? 920 : 760) * scaleFactor),
    captionBottom: Math.round((isTall ? 220 : 90) * scaleFactor),
    headlineSize: Math.round((isTall ? 58 : 48) * scaleFactor),
    subtextSize: Math.round((isTall ? 30 : 25) * scaleFactor),
    badgeSize: Math.round((isTall ? 24 : 20) * scaleFactor),
    captionFontSize: Math.round((isTall ? 56 : 42) * scaleFactor),
    wordsPerChunk: isTall ? 3 : 5,
  };
}
