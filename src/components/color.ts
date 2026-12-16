import type { CSSProperties } from 'react';

const INK = '#111111';

function luminance(hex: string): number | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/**
 * Čitelná barva textu na barvě týmu podle WCAG: bílá jen tam, kde dá kontrast ≥ 4,5 : 1
 * (nebo je aspoň lepší než inkoust), jinak inkoust. Dřív se bílá volila i na tyrkysové (2,8 : 1).
 */
export function textOn(hex: string): string {
  const L = luminance(hex);
  if (L == null) return '#ffffff';
  const white = 1.05 / (L + 0.05);
  const ink = (L + 0.05) / ((luminance(INK) ?? 0) + 0.05);
  return white >= 4.5 || white >= ink ? '#ffffff' : INK;
}

export function teamVars(color: string): CSSProperties {
  return { ['--tc' as string]: color, ['--tc-text' as string]: textOn(color) } as CSSProperties;
}
