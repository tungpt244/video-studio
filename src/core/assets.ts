import { staticFile } from 'remotion';

const REMOTE_URL_PATTERN = /^(https?:|data:|blob:)/i;

/**
 * Safely resolves local `public/` asset paths (including Windows backslashes
 * or leading slashes) via Remotion `staticFile()`, while passing through
 * remote `http(s)://`, `data:`, and `blob:` URLs untouched.
 */
export function resolveAssetSrc(src: string): string {
  const trimmed = src.trim();
  if (!trimmed) {
    return '';
  }
  if (REMOTE_URL_PATTERN.test(trimmed)) {
    return trimmed;
  }
  const normalized = trimmed.replace(/\\/g, '/').replace(/^\/+/, '');
  return staticFile(normalized);
}

function parseColorToRgb(color: string): [number, number, number] | null {
  const value = color.trim();

  if (value.startsWith('#')) {
    const hex = value.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0]! + hex[0]!, 16);
      const g = parseInt(hex[1]! + hex[1]!, 16);
      const b = parseInt(hex[2]! + hex[2]!, 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return [r, g, b];
      }
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return [r, g, b];
      }
    }
    return null;
  }

  const rgbMatch = value.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i
  );
  if (rgbMatch) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    if (
      Number.isFinite(r) &&
      Number.isFinite(g) &&
      Number.isFinite(b)
    ) {
      return [
        Math.max(0, Math.min(255, Math.round(r))),
        Math.max(0, Math.min(255, Math.round(g))),
        Math.max(0, Math.min(255, Math.round(b))),
      ];
    }
  }

  return null;
}

/**
 * Applies opacity to any hex (`#RGB`, `#RRGGBB`, `#RRGGBBAA`), `rgb()`,
 * `rgba()`, or named/modern CSS color safely without brittle hex string concatenation.
 */
export function withAlpha(color: string, alpha: number): string {
  const clamped = Math.max(0, Math.min(1, alpha));
  const rgb = parseColorToRgb(color);
  if (rgb) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Number(clamped.toFixed(3))})`;
  }
  const pct = Math.round(clamped * 100);
  return `color-mix(in srgb, ${color} ${pct}%, transparent)`;
}

function srgbChannelToLinear(channel255: number): number {
  const c = channel255 / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * Returns a high-contrast foreground text color (`#060A14` or `#F8FAFC`)
 * based on WCAG relative luminance of `bgColor`.
 */
export function getContrastTextColor(
  bgColor: string,
  darkText = '#060A14',
  lightText = '#F8FAFC'
): string {
  const rgb = parseColorToRgb(bgColor);
  if (!rgb) {
    return darkText;
  }
  const luminance =
    0.2126 * srgbChannelToLinear(rgb[0]) +
    0.7152 * srgbChannelToLinear(rgb[1]) +
    0.0722 * srgbChannelToLinear(rgb[2]);
  return luminance > 0.32 ? darkText : lightText;
}
