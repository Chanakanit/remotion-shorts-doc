import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "@remotion/google-fonts/Kanit";
import { ThemeConfig } from "../types";
import { withAlpha } from "../themes";

interface NeonLowerThirdProps {
  title: string;
  subtitle?: string;
  durationInFrames: number;
  theme: ThemeConfig;
}

export const NeonLowerThird: React.FC<NeonLowerThirdProps> = ({
  title,
  subtitle,
  durationInFrames,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Display max 2.0s (62 frames) cleanly
  const visibleFrames = Math.min(durationInFrames, 62);
  if (frame > visibleFrames) return null;

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.7 },
  });

  const exit = interpolate(
    frame,
    [Math.max(0, visibleFrames - 8), visibleFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const translateX = interpolate(enter, [0, 1], [-80, 0]);
  const opacity = enter * exit;

  return (
    <div
      style={{
        position: "absolute",
        left: 52,
        bottom: 430,
        transform: `translateX(${translateX}px)`,
        opacity,
        pointerEvents: "none",
        maxWidth: 920,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexDirection: "column",
          padding: "16px 30px",
          borderRadius: 16,
          background: `linear-gradient(135deg, ${withAlpha(theme.surfaceAccent, 0.92)} 0%, ${withAlpha(theme.surfaceDark, 0.94)} 100%)`,
          border: `3px solid ${theme.accentPrimary}`,
          boxShadow: `0 0 24px ${withAlpha(theme.accentPrimary, 0.45)}, 0 0 42px ${withAlpha(theme.accentSecondary, 0.3)}, 0 10px 26px rgba(0,0,0,0.7)`,
        }}
      >
        {/* Accent bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 8,
              height: 40,
              borderRadius: 4,
              background: `linear-gradient(180deg, ${theme.accentPrimary} 0%, ${theme.accentSecondary} 100%)`,
              boxShadow: `0 0 12px ${theme.accentSecondary}`,
            }}
          />
          <span
            style={{
              fontFamily,
              fontSize: 42,
              fontWeight: 800,
              color: theme.accentPrimary,
              lineHeight: 1.15,
              textShadow: `0 0 14px ${withAlpha(theme.accentPrimary, 0.6)}, 0 3px 6px rgba(0,0,0,0.95)`,
            }}
          >
            {title}
          </span>
        </div>
        {subtitle && (
          <span
            style={{
              fontFamily,
              fontSize: 25,
              fontWeight: 600,
              color: theme.textMuted,
              marginTop: 4,
              marginLeft: 22,
              letterSpacing: 0.6,
              textShadow: "0 2px 6px rgba(0,0,0,0.9)",
            }}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};
