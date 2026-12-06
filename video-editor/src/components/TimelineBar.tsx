import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "@remotion/google-fonts/Kanit";
import { ThemeConfig } from "../types";
import { withAlpha } from "../themes";

interface TimelineBarProps {
  milestones: string[];
  activeMilestone: string;
  labelPrefix?: string;
  theme: ThemeConfig;
}

export const TimelineBar: React.FC<TimelineBarProps> = ({
  milestones,
  activeMilestone,
  labelPrefix = "",
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const idx = milestones.indexOf(activeMilestone);
  const n = milestones.length;
  if (idx === -1 || n === 0) return null;

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  const targetPct =
    idx === n - 1 ? 100 : Math.round(((idx + 0.6) / n) * 100);
  const prevPct =
    idx === 0 ? 0 : Math.round(((idx - 0.4) / n) * 100);
  const barPct = interpolate(enter, [0, 1], [prevPct, targetPct]);

  return (
    <div
      style={{
        position: "absolute",
        top: 105,
        left: 72,
        right: 72,
        transform: `translateY(${interpolate(enter, [0, 1], [-30, 0])}px)`,
        opacity: enter,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "16px 28px 20px",
          borderRadius: 20,
          backgroundColor: withAlpha(theme.surfaceDark, 0.84),
          border: `2px solid ${withAlpha(theme.accentPrimary, 0.55)}`,
          boxShadow: "0 8px 28px rgba(0, 0, 0, 0.65)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          {milestones.map((m) => {
            const isActive = m === activeMilestone;
            return (
              <span
                key={m}
                style={{
                  fontFamily,
                  fontSize: isActive ? 36 : 28,
                  fontWeight: isActive ? 900 : 600,
                  color: isActive
                    ? theme.accentPrimary
                    : "rgba(255,255,255,0.48)",
                  textShadow: isActive
                    ? `0 0 16px ${withAlpha(theme.accentPrimary, 0.75)}`
                    : "none",
                }}
              >
                {labelPrefix}
                {m}
              </span>
            );
          })}
        </div>

        {/* Progress track */}
        <div
          style={{
            height: 8,
            borderRadius: 4,
            backgroundColor: "rgba(255,255,255,0.16)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${barPct}%`,
              borderRadius: 4,
              background: `linear-gradient(90deg, ${theme.accentSecondary} 0%, ${theme.accentPrimary} 100%)`,
              boxShadow: `0 0 12px ${theme.accentPrimary}`,
            }}
          />
        </div>
      </div>
    </div>
  );
};
