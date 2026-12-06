import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThemeConfig } from "../types";

interface RetroFilmOverlayProps {
  theme: ThemeConfig;
}

export const RetroFilmOverlay: React.FC<RetroFilmOverlayProps> = ({ theme }) => {
  const frame = useCurrentFrame();
  // Subtle grain flicker position every 2 frames
  const seed = Math.floor(frame / 2) % 6;
  const offsetX = (seed * 37) % 100;
  const offsetY = (seed * 53) % 100;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(${theme.vignetteRgb},0.52) 86%, rgba(10,2,5,0.88) 100%)`,
        }}
      />

      {/* Top & Bottom subtle framing glow for safe readability */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 220,
          background: `linear-gradient(180deg, rgba(${theme.vignetteRgb},0.65) 0%, rgba(${theme.vignetteRgb},0) 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 480,
          background: `linear-gradient(0deg, rgba(12,3,6,0.82) 0%, rgba(${theme.vignetteRgb},0.35) 55%, rgba(0,0,0,0) 100%)`,
        }}
      />

      {/* Lightweight Film Grain Texture */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          opacity: theme.grainOpacity,
          mixBlendMode: "overlay",
        }}
      >
        <filter id="retro-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves={2}
            seed={seed + 1}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect
          x={-offsetX}
          y={-offsetY}
          width="120%"
          height="120%"
          filter="url(#retro-film-grain)"
        />
      </svg>
    </AbsoluteFill>
  );
};
