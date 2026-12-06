import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Kanit";
import { CaptionEntry, ThemeConfig } from "../types";
import { withAlpha } from "../themes";

const { fontFamily } = loadFont("normal", {
  weights: ["700", "800", "900"],
  subsets: ["thai", "latin"],
});

interface TikTokCaptionsProps {
  captions: CaptionEntry[];
  theme: ThemeConfig;
}

export const TikTokCaptions: React.FC<TikTokCaptionsProps> = ({
  captions,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const active = captions.find(
    (c) => currentMs >= c.startMs && currentMs <= c.endMs
  );
  if (!active) return null;

  const entryFrame = Math.max(
    0,
    Math.round(((currentMs - active.startMs) / 1000) * fps)
  );
  const pop = spring({
    frame: entryFrame,
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.6 },
  });

  // Dramatic kinetic stamp for meme hits
  if (active.kind === "meme") {
    const shakeX =
      Math.sin(entryFrame * 3.1) * Math.max(0, 14 - entryFrame * 0.6);
    const shakeY =
      Math.cos(entryFrame * 4.3) * Math.max(0, 10 - entryFrame * 0.45);
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 290,
        }}
      >
        <div
          style={{
            transform: `translate(${shakeX}px, ${shakeY}px) scale(${0.6 + 0.52 * pop}) rotate(-4deg)`,
            fontFamily,
            fontSize: 128,
            fontWeight: 900,
            color: theme.accentPrimary,
            WebkitTextStroke: `10px ${theme.surfaceDark}`,
            paintOrder: "stroke fill",
            textShadow: `0 0 32px ${theme.dangerRed}, 0 0 60px ${withAlpha(theme.accentPrimary, 0.8)}, 0 12px 24px rgba(0,0,0,0.95)`,
            letterSpacing: 2,
          }}
        >
          {active.text}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 190,
        paddingLeft: 56,
        paddingRight: 56,
      }}
    >
      <div
        style={{
          transform: `scale(${0.92 + 0.08 * pop})`,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "10px 18px",
          textAlign: "center",
          maxWidth: 960,
          padding: active.kind === "interrupt" ? "12px 24px" : "6px 16px",
          borderRadius: active.kind === "interrupt" ? 18 : 0,
          backgroundColor:
            active.kind === "interrupt"
              ? withAlpha(theme.surfaceAccent, 0.78)
              : "transparent",
          border:
            active.kind === "interrupt"
              ? `2px solid ${withAlpha(theme.accentPrimary, 0.7)}`
              : "none",
        }}
      >
        {active.words.map((w, idx) => {
          const isSpeaking = currentMs >= w.startMs && currentMs <= w.endMs;
          const color =
            w.highlight || isSpeaking
              ? theme.accentPrimary
              : theme.textPrimary;
          const scale = isSpeaking ? 1.07 : 1.0;

          return (
            <span
              key={`${idx}-${w.word}`}
              style={{
                fontFamily,
                fontSize: active.kind === "interrupt" ? 48 : 56,
                fontWeight: 900,
                lineHeight: 1.24,
                color,
                transform: `scale(${scale})`,
                display: "inline-block",
                WebkitTextStroke: `8px ${theme.surfaceDark}`,
                paintOrder: "stroke fill",
                textShadow:
                  "0 6px 14px rgba(0,0,0,0.95), 0 0 18px rgba(0,0,0,0.8)",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
