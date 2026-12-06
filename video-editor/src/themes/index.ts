import { ThemeConfig, ThemeId } from "../types";

export const THEMES: Record<ThemeId, ThemeConfig> = {
  "retro-cafe-90s": {
    id: "retro-cafe-90s",
    name: "Retro Neon Café 90s",
    bgDark: "#140307",
    surfaceDark: "#1A0409",
    surfaceAccent: "#3B0811",
    accentPrimary: "#FFD43B",
    accentSecondary: "#FF4D8D",
    dangerRed: "#FF2A55",
    textPrimary: "#FFFFFF",
    textMuted: "#FFE8F0",
    flashColor: "#FFF5D6",
    vignetteRgb: "59,8,17",
    desaturateTintRgba: "rgba(59, 8, 17, 0.24)",
    grainOpacity: 0.055,
    crtChannel: "CH-09",
    crtLabels: {
      archive: "LIVE ARCHIVE • REC",
      play: "PLAY ▶",
      memeGlitch: "VHS REPLAY ⚡",
    },
  },
  "true-crime-noir": {
    id: "true-crime-noir",
    name: "True Crime Noir",
    bgDark: "#0B0D12",
    surfaceDark: "#12151E",
    surfaceAccent: "#2A1218",
    accentPrimary: "#F59E0B",
    accentSecondary: "#DC2626",
    dangerRed: "#EF4444",
    textPrimary: "#F8FAFC",
    textMuted: "#CBD5E1",
    flashColor: "#FEF3C7",
    vignetteRgb: "12,15,24",
    desaturateTintRgba: "rgba(15, 20, 32, 0.30)",
    grainOpacity: 0.07,
    crtChannel: "CASE-01",
    crtLabels: {
      archive: "EVIDENCE • REC",
      play: "PLAY ▶",
      memeGlitch: "CCTV REPLAY ⚡",
    },
  },
  "nostalgia-2000s": {
    id: "nostalgia-2000s",
    name: "Nostalgia 2000s",
    bgDark: "#070B1A",
    surfaceDark: "#0E1630",
    surfaceAccent: "#1A2956",
    accentPrimary: "#38BDF8",
    accentSecondary: "#FACC15",
    dangerRed: "#F43F5E",
    textPrimary: "#FFFFFF",
    textMuted: "#E0F2FE",
    flashColor: "#E0F2FE",
    vignetteRgb: "14,22,48",
    desaturateTintRgba: "rgba(14, 22, 48, 0.25)",
    grainOpacity: 0.05,
    crtChannel: "TV-2000",
    crtLabels: {
      archive: "BROADCAST • REC",
      play: "PLAY ▶",
      memeGlitch: "REPLAY ⚡",
    },
  },
  "clean-doc": {
    id: "clean-doc",
    name: "Clean Modern Documentary",
    bgDark: "#0E0E10",
    surfaceDark: "#18181B",
    surfaceAccent: "#27272A",
    accentPrimary: "#FBBF24",
    accentSecondary: "#FB923C",
    dangerRed: "#EF4444",
    textPrimary: "#FFFFFF",
    textMuted: "#E4E4E7",
    flashColor: "#FFFBEB",
    vignetteRgb: "18,18,22",
    desaturateTintRgba: "rgba(18, 18, 22, 0.22)",
    grainOpacity: 0.03,
    crtChannel: "ARCHIVE",
    crtLabels: {
      archive: "SOURCE CLIP • REC",
      play: "PLAY ▶",
      memeGlitch: "CLIP REPLAY ⚡",
    },
  },
};

/**
 * Resolve a theme preset and deep-merge any optional per-episode overrides.
 */
export function resolveTheme(
  themeId: ThemeId = "retro-cafe-90s",
  overrides?: Partial<ThemeConfig>
): ThemeConfig {
  const base = THEMES[themeId] ?? THEMES["retro-cafe-90s"];
  if (!overrides) return base;
  return {
    ...base,
    ...overrides,
    crtLabels: {
      ...base.crtLabels,
      ...(overrides.crtLabels ?? {}),
    },
  };
}

/**
 * Convert a #RRGGBB hex color into rgba(r, g, b, alpha). Falls back cleanly if non-hex.
 */
export function withAlpha(color: string, alpha: number): string {
  const clean = color.trim().replace(/^#/, "");
  if (clean.length === 6 && /^[0-9a-fA-F]{6}$/.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return color;
}
