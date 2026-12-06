import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CrtMode, ThemeConfig } from "../types";
import { withAlpha } from "../themes";

interface CrtOverlayProps {
  mode: CrtMode;
  theme: ThemeConfig;
}

export const CrtOverlay: React.FC<CrtOverlayProps> = ({ mode, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (mode === "none") return null;

  const isGlitchIntro = frame < 5;
  const rgbShift = isGlitchIntro ? interpolate(frame, [0, 4], [14, 2]) : 2;
  const blink = Math.floor(frame / 10) % 2 === 0;

  const badgeText =
    mode === "play"
      ? theme.crtLabels.play
      : mode === "memeGlitch"
      ? theme.crtLabels.memeGlitch
      : theme.crtLabels.archive;

  const safeFps = Math.max(1, Math.round(fps));
  const secs = Math.floor(frame / safeFps);
  const remFrames = frame % safeFps;
  const tc = `00:00:${String(secs).padStart(2, "0")}:${String(remFrames).padStart(2, "0")}`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Scanlines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.34) 0px, rgba(0,0,0,0.34) 2px, transparent 2px, transparent 6px)",
          opacity: 0.72,
        }}
      />

      {/* RGB Chromatic Split Tint on edges */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxShadow: `inset ${rgbShift}px 0 0 rgba(255, 0, 90, 0.28), inset -${rgbShift}px 0 0 rgba(0, 235, 255, 0.28)`,
        }}
      />

      {/* Glitch horizontal tear bar in first 5 frames */}
      {isGlitchIntro && (
        <div
          style={{
            position: "absolute",
            top: `${(frame * 190 + 180) % 1500}px`,
            left: 0,
            right: 0,
            height: 46,
            background: `linear-gradient(90deg, ${withAlpha(theme.accentPrimary, 0.38)}, ${withAlpha(theme.accentSecondary, 0.38)}, rgba(0,235,255,0.38))`,
          }}
        />
      )}

      {/* Retro TV / VCD Bezel Frame */}
      <div
        style={{
          position: "absolute",
          inset: 28,
          borderRadius: 34,
          border: `5px solid ${withAlpha(theme.accentPrimary, 0.65)}`,
          boxShadow: `inset 0 0 40px rgba(0,0,0,0.65), 0 0 28px ${withAlpha(theme.accentSecondary, 0.45)}`,
        }}
      />

      {/* Top-Left OSD Badge */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 64,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 24px",
          borderRadius: 12,
          backgroundColor: withAlpha(theme.surfaceDark, 0.82),
          border: `2px solid ${theme.accentPrimary}`,
          boxShadow: `0 0 18px ${withAlpha(theme.accentPrimary, 0.35)}`,
        }}
      >
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: "50%",
            backgroundColor: blink
              ? theme.dangerRed
              : withAlpha(theme.surfaceAccent, 0.9),
            boxShadow: blink ? `0 0 12px ${theme.dangerRed}` : "none",
          }}
        />
        <span
          style={{
            fontFamily: "monospace",
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: 2,
            color: theme.accentPrimary,
            textShadow: "0 2px 6px rgba(0,0,0,0.9)",
          }}
        >
          {badgeText}
        </span>
      </div>

      {/* Top-Right Retro Timecode */}
      <div
        style={{
          position: "absolute",
          top: 76,
          right: 64,
          padding: "10px 18px",
          borderRadius: 10,
          backgroundColor: withAlpha(theme.surfaceDark, 0.78),
          fontFamily: "monospace",
          fontSize: 26,
          fontWeight: 700,
          color: theme.textPrimary,
          letterSpacing: 1.5,
        }}
      >
        {theme.crtChannel} {tc}
      </div>
    </AbsoluteFill>
  );
};
