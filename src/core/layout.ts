import { useVideoConfig } from 'remotion';
import { ASPECT_DIMENSIONS } from './constants';
import type { ThemePreset } from './types';

export { ASPECT_DIMENSIONS };

export interface ThemePalette {
  isLight: boolean;
  bgPrimary: string;
  bgSecondary: string;
  surface: string;
  surfaceElevated: string;
  surfaceBorder: string;
  textPrimary: string;
  textMuted: string;
  gridColor: string;
  scrimTop: string;
  scrimBottom: string;
  captionBg: string;
  captionText: string;
  captionBorder: string;
  beforeBg: string;
  beforeBorder: string;
  beforeText: string;
  afterBg: string;
  afterBorder: string;
  afterText: string;
  dangerText: string;
  successText: string;
  shadow: string;
  textShadow: string;
}

export const THEME_PALETTES: Record<ThemePreset, ThemePalette> = {
  'dark-tech': {
    isLight: false,
    bgPrimary: '#070B14',
    bgSecondary: '#0F172A',
    surface: 'rgba(15, 23, 42, 0.9)',
    surfaceElevated: 'rgba(30, 41, 59, 0.92)',
    surfaceBorder: 'rgba(148, 163, 184, 0.25)',
    textPrimary: '#F8FAFC',
    textMuted: '#CBD5E1',
    gridColor: 'rgba(148, 163, 184, 0.05)',
    scrimTop: 'rgba(6, 10, 20, 0.72)',
    scrimBottom: 'rgba(6, 10, 20, 0.88)',
    captionBg: 'rgba(6, 10, 20, 0.84)',
    captionText: '#F8FAFC',
    captionBorder: 'rgba(148, 163, 184, 0.22)',
    beforeBg: 'rgba(239, 68, 68, 0.12)',
    beforeBorder: 'rgba(248, 113, 113, 0.34)',
    beforeText: '#FECACA',
    afterBg: 'rgba(16, 185, 129, 0.12)',
    afterBorder: 'rgba(52, 211, 153, 0.34)',
    afterText: '#A7F3D0',
    dangerText: '#F87171',
    successText: '#34D399',
    shadow: '0 20px 52px rgba(0, 0, 0, 0.48)',
    textShadow: '0 6px 24px rgba(0, 0, 0, 0.7)',
  },
  'clean-light': {
    isLight: true,
    bgPrimary: '#F8FAFC',
    bgSecondary: '#E2E8F0',
    surface: 'rgba(255, 255, 255, 0.94)',
    surfaceElevated: '#FFFFFF',
    surfaceBorder: 'rgba(15, 23, 42, 0.14)',
    textPrimary: '#0F172A',
    textMuted: '#475569',
    gridColor: 'rgba(15, 23, 42, 0.05)',
    scrimTop: 'rgba(248, 250, 252, 0.72)',
    scrimBottom: 'rgba(248, 250, 252, 0.88)',
    captionBg: 'rgba(15, 23, 42, 0.9)',
    captionText: '#F8FAFC',
    captionBorder: 'rgba(255, 255, 255, 0.14)',
    beforeBg: 'rgba(239, 68, 68, 0.08)',
    beforeBorder: 'rgba(220, 38, 38, 0.28)',
    beforeText: '#991B1B',
    afterBg: 'rgba(16, 185, 129, 0.09)',
    afterBorder: 'rgba(5, 150, 105, 0.3)',
    afterText: '#065F46',
    dangerText: '#DC2626',
    successText: '#059669',
    shadow: '0 16px 40px rgba(15, 23, 42, 0.1)',
    textShadow: 'none',
  },
  'editorial-warm': {
    isLight: false,
    bgPrimary: '#16110E',
    bgSecondary: '#261C16',
    surface: 'rgba(38, 28, 22, 0.9)',
    surfaceElevated: 'rgba(54, 40, 31, 0.94)',
    surfaceBorder: 'rgba(251, 191, 36, 0.24)',
    textPrimary: '#FEF3C7',
    textMuted: '#E7D5C0',
    gridColor: 'rgba(251, 191, 36, 0.05)',
    scrimTop: 'rgba(22, 17, 14, 0.72)',
    scrimBottom: 'rgba(22, 17, 14, 0.88)',
    captionBg: 'rgba(22, 17, 14, 0.86)',
    captionText: '#FEF3C7',
    captionBorder: 'rgba(251, 191, 36, 0.22)',
    beforeBg: 'rgba(239, 68, 68, 0.12)',
    beforeBorder: 'rgba(248, 113, 113, 0.34)',
    beforeText: '#FED7AA',
    afterBg: 'rgba(16, 185, 129, 0.12)',
    afterBorder: 'rgba(52, 211, 153, 0.34)',
    afterText: '#A7F3D0',
    dangerText: '#FB923C',
    successText: '#34D399',
    shadow: '0 20px 52px rgba(0, 0, 0, 0.5)',
    textShadow: '0 6px 24px rgba(0, 0, 0, 0.72)',
  },
  cinema: {
    isLight: false,
    bgPrimary: '#050507',
    bgSecondary: '#11131A',
    surface: 'rgba(17, 19, 26, 0.9)',
    surfaceElevated: 'rgba(28, 31, 42, 0.94)',
    surfaceBorder: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#FFFFFF',
    textMuted: '#D4D4D8',
    gridColor: 'rgba(255, 255, 255, 0.03)',
    scrimTop: 'rgba(5, 5, 7, 0.78)',
    scrimBottom: 'rgba(5, 5, 7, 0.92)',
    captionBg: 'rgba(5, 5, 7, 0.86)',
    captionText: '#FFFFFF',
    captionBorder: 'rgba(255, 255, 255, 0.16)',
    beforeBg: 'rgba(239, 68, 68, 0.12)',
    beforeBorder: 'rgba(248, 113, 113, 0.32)',
    beforeText: '#FECACA',
    afterBg: 'rgba(16, 185, 129, 0.12)',
    afterBorder: 'rgba(52, 211, 153, 0.32)',
    afterText: '#A7F3D0',
    dangerText: '#F87171',
    successText: '#34D399',
    shadow: '0 24px 56px rgba(0, 0, 0, 0.6)',
    textShadow: '0 6px 24px rgba(0, 0, 0, 0.8)',
  },
};

export type ViewportOrientation = 'landscape' | 'portrait' | 'square';

export interface ViewportLayout {
  width: number;
  height: number;
  scaleFactor: number;
  orientation: ViewportOrientation;
  isLandscape: boolean;
  isPortrait: boolean;
  isTallPortrait: boolean;
  isSquare: boolean;
  padX: number;
  progressTop: number;
  progressHeight: number;
  headerTop: number;
  stageGap: number;
  stageTop: number;
  stageHeight: number;
  captionBottom: number;
  captionReserve: number;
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
  const isTallPortrait = isPortrait && height / Math.max(width, 1) > 1.5;

  const scaleFactor = Math.min(width, height) / 1080;

  if (isLandscape) {
    return {
      width,
      height,
      scaleFactor,
      orientation,
      isLandscape,
      isPortrait,
      isTallPortrait: false,
      isSquare,
      padX: Math.round(72 * scaleFactor),
      progressTop: Math.round(20 * scaleFactor),
      progressHeight: Math.max(4, Math.round(6 * scaleFactor)),
      headerTop: Math.round(42 * scaleFactor),
      stageGap: Math.round(24 * scaleFactor),
      stageTop: Math.round(196 * scaleFactor),
      stageHeight: Math.round(730 * scaleFactor),
      captionBottom: Math.round(32 * scaleFactor),
      captionReserve: Math.round(128 * scaleFactor),
      headlineSize: Math.round(44 * scaleFactor),
      subtextSize: Math.round(22 * scaleFactor),
      badgeSize: Math.round(17 * scaleFactor),
      captionFontSize: Math.round(30 * scaleFactor),
      wordsPerChunk: 7,
    };
  }

  if (isSquare) {
    return {
      width,
      height,
      scaleFactor,
      orientation,
      isLandscape,
      isPortrait,
      isTallPortrait: false,
      isSquare,
      padX: Math.round(56 * scaleFactor),
      progressTop: Math.round(28 * scaleFactor),
      progressHeight: Math.max(5, Math.round(7 * scaleFactor)),
      headerTop: Math.round(56 * scaleFactor),
      stageGap: Math.round(24 * scaleFactor),
      stageTop: Math.round(240 * scaleFactor),
      stageHeight: Math.round(640 * scaleFactor),
      captionBottom: Math.round(40 * scaleFactor),
      captionReserve: Math.round(148 * scaleFactor),
      headlineSize: Math.round(44 * scaleFactor),
      subtextSize: Math.round(24 * scaleFactor),
      badgeSize: Math.round(18 * scaleFactor),
      captionFontSize: Math.round(34 * scaleFactor),
      wordsPerChunk: 5,
    };
  }

  // Portrait (9:16 / 4:5)
  return {
    width,
    height,
    scaleFactor,
    orientation,
    isLandscape,
    isPortrait,
    isTallPortrait,
    isSquare,
    padX: Math.round(56 * scaleFactor),
    progressTop: Math.round((isTallPortrait ? 52 : 34) * scaleFactor),
    progressHeight: Math.max(6, Math.round(8 * scaleFactor)),
    headerTop: Math.round((isTallPortrait ? 108 : 70) * scaleFactor),
    stageGap: Math.round((isTallPortrait ? 32 : 24) * scaleFactor),
    stageTop: Math.round((isTallPortrait ? 390 : 280) * scaleFactor),
    stageHeight: Math.round((isTallPortrait ? 920 : 760) * scaleFactor),
    captionBottom: Math.round((isTallPortrait ? 210 : 82) * scaleFactor),
    captionReserve: Math.round((isTallPortrait ? 430 : 200) * scaleFactor),
    headlineSize: Math.round((isTallPortrait ? 56 : 46) * scaleFactor),
    subtextSize: Math.round((isTallPortrait ? 28 : 24) * scaleFactor),
    badgeSize: Math.round((isTallPortrait ? 22 : 19) * scaleFactor),
    captionFontSize: Math.round((isTallPortrait ? 52 : 40) * scaleFactor),
    wordsPerChunk: isTallPortrait ? 3 : 5,
  };
}
