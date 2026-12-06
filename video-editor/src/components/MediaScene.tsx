import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "@remotion/google-fonts/Kanit";
import { SceneItem, ThemeConfig, TimelineBarConfig } from "../types";
import { withAlpha } from "../themes";
import { CrtOverlay } from "./CrtOverlay";
import { NeonLowerThird } from "./NeonLowerThird";
import { TimelineBar } from "./TimelineBar";

interface MediaSceneProps {
  scene: SceneItem;
  theme: ThemeConfig;
  timelineBar?: TimelineBarConfig;
}

const isVideoPath = (p: string, explicit?: "image" | "video") =>
  explicit === "video" || (!explicit && p.toLowerCase().endsWith(".mp4"));

export const MediaScene: React.FC<MediaSceneProps> = ({
  scene,
  theme,
  timelineBar,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(1, scene.endFrame - scene.startFrame);
  const progress = Math.min(1, frame / dur);

  // Compute active camera motion (never static!)
  let scale = 1.05;
  let tx = 0;
  let ty = 0;
  let rot = 0;

  const punchSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });

  switch (scene.motion) {
    case "crashZoom": {
      scale = interpolate(punchSpring, [0, 1], [1.32, 1.06]) + progress * 0.04;
      break;
    }
    case "whipZoom": {
      scale = interpolate(punchSpring, [0, 1], [1.24, 1.08]) + progress * 0.04;
      tx = interpolate(punchSpring, [0, 1], [90, 0]);
      break;
    }
    case "kenBurnsIn": {
      scale = interpolate(progress, [0, 1], [1.04, 1.16]);
      ty = interpolate(progress, [0, 1], [8, -10]);
      break;
    }
    case "kenBurnsOut": {
      scale = interpolate(progress, [0, 1], [1.16, 1.04]);
      ty = interpolate(progress, [0, 1], [-8, 8]);
      break;
    }
    case "panLeft": {
      scale = 1.14;
      tx = interpolate(progress, [0, 1], [38, -38]);
      break;
    }
    case "panRight": {
      scale = 1.14;
      tx = interpolate(progress, [0, 1], [-38, 38]);
      break;
    }
    case "shake": {
      const amp = scene.isMemeHit ? 14 : 4;
      const decay = scene.isMemeHit ? Math.max(0.35, 1 - progress * 0.7) : 1;
      scale = scene.isMemeHit
        ? interpolate(punchSpring, [0, 1], [1.24, 1.08])
        : 1.06 + progress * 0.04;
      tx = Math.sin(frame * (scene.isMemeHit ? 2.4 : 0.45)) * amp * decay;
      ty = Math.cos(frame * (scene.isMemeHit ? 3.1 : 0.37)) * amp * decay;
      rot = scene.isMemeHit ? Math.sin(frame * 2.1) * 1.4 * decay : 0;
      break;
    }
  }

  const filterStyle = scene.desaturate
    ? "saturate(0.42) contrast(1.12) brightness(0.86)"
    : "contrast(1.06) saturate(1.1)";

  const renderLayer = (
    src: string,
    kind: "image" | "video" | undefined,
    objPos: string | undefined,
    extraStyle?: React.CSSProperties
  ) => {
    const mediaStyle: React.CSSProperties = {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition: objPos || "50% 25%",
      transform: `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${rot}deg)`,
      filter: filterStyle,
      ...extraStyle,
    };

    if (isVideoPath(src, kind)) {
      return (
        <OffthreadVideo
          src={staticFile(src)}
          muted
          style={mediaStyle}
        />
      );
    }
    return <Img src={staticFile(src)} style={mediaStyle} />;
  };

  // Slice wipe entry progress (4 horizontal strips alternating left/right)
  const renderMainVisual = () => {
    if (scene.mediaType === "split" && scene.src2) {
      const splitProgress = spring({
        frame,
        fps,
        config: { damping: 14, stiffness: 170 },
      });
      const topSlide = interpolate(splitProgress, [0, 1], [-100, 0]);
      const botSlide = interpolate(splitProgress, [0, 1], [100, 0]);

      return (
        <AbsoluteFill style={{ backgroundColor: theme.bgDark }}>
          {/* Top diagonal panel */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "54%",
              clipPath: "polygon(0 0, 100% 0, 100% 89%, 0 100%)",
              transform: `translateX(${topSlide}%)`,
              overflow: "hidden",
            }}
          >
            {renderLayer(scene.src, scene.srcKind, scene.objectPosition)}
          </div>

          {/* Bottom diagonal panel */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "52%",
              clipPath: "polygon(0 11%, 100% 0, 100% 100%, 0 100%)",
              transform: `translateX(${botSlide}%)`,
              overflow: "hidden",
            }}
          >
            {renderLayer(scene.src2, scene.src2Kind, scene.objectPosition2)}
          </div>

          {/* Glowing Neon Divider */}
          <div
            style={{
              position: "absolute",
              left: -80,
              right: -80,
              top: "51%",
              height: 10,
              transform: "rotate(-3.2deg)",
              background: `linear-gradient(90deg, ${theme.accentSecondary}, ${theme.accentPrimary}, ${theme.accentSecondary})`,
              boxShadow: `0 0 26px ${theme.accentPrimary}, 0 0 42px ${theme.accentSecondary}`,
              opacity: splitProgress,
            }}
          />
        </AbsoluteFill>
      );
    }

    if (scene.transition === "sliceWipe" && frame < 12) {
      const p = spring({
        frame,
        fps,
        config: { damping: 15, stiffness: 200 },
      });
      const strips = [0, 1, 2, 3];
      return (
        <AbsoluteFill style={{ backgroundColor: theme.bgDark }}>
          {strips.map((idx) => {
            const topPct = idx * 25;
            const botPct = 100 - (idx + 1) * 25;
            const dir = idx % 2 === 0 ? -1 : 1;
            const slideX = interpolate(p, [0, 1], [dir * 100, 0]);
            return (
              <AbsoluteFill
                key={idx}
                style={{
                  clipPath: `inset(${topPct}% 0 ${botPct}% 0)`,
                  transform: `translateX(${slideX}%)`,
                }}
              >
                {renderLayer(scene.src, scene.srcKind, scene.objectPosition)}
              </AbsoluteFill>
            );
          })}
        </AbsoluteFill>
      );
    }

    if (scene.transition === "memePop" && frame < 8) {
      const p = spring({
        frame,
        fps,
        config: { damping: 11, stiffness: 260 },
      });
      const insetX = interpolate(p, [0, 1], [42, 0]);
      return (
        <AbsoluteFill
          style={{
            clipPath: `inset(0 ${insetX}% 0 ${insetX}%)`,
          }}
        >
          {renderLayer(scene.src, scene.srcKind, scene.objectPosition)}
        </AbsoluteFill>
      );
    }

    return (
      <AbsoluteFill>
        {renderLayer(scene.src, scene.srcKind, scene.objectPosition)}
      </AbsoluteFill>
    );
  };

  // Flash cut punch on quick-cut frames 0-2
  const flashOpacity =
    scene.transition === "flash" && frame < 3
      ? interpolate(frame, [0, 2], [0.78, 0])
      : 0;

  // Outro CTA top neon pill
  const ctaSpring = scene.outroCtaText
    ? spring({
        frame: Math.max(0, frame - 8),
        fps,
        config: { damping: 14, stiffness: 150 },
      })
    : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: theme.bgDark }}>
      {renderMainVisual()}

      {/* Subtle color tint on dark/mood scenes */}
      {scene.desaturate && (
        <AbsoluteFill
          style={{
            backgroundColor: theme.desaturateTintRgba,
            mixBlendMode: "multiply",
            pointerEvents: "none",
          }}
        />
      )}

      {/* CRT / VHS Glitch Overlay */}
      {scene.crtMode && scene.crtMode !== "none" && (
        <CrtOverlay mode={scene.crtMode} theme={theme} />
      )}

      {/* Animated Timeline Bar */}
      {scene.timelineMilestone &&
        timelineBar?.milestones &&
        timelineBar.milestones.length > 0 && (
          <TimelineBar
            milestones={timelineBar.milestones}
            activeMilestone={scene.timelineMilestone}
            labelPrefix={timelineBar.labelPrefix}
            theme={theme}
          />
        )}

      {/* Neon Lower-Third */}
      {scene.lowerThird && (
        <NeonLowerThird
          title={scene.lowerThird.title}
          subtitle={scene.lowerThird.subtitle}
          durationInFrames={dur}
          theme={theme}
        />
      )}

      {/* Outro Call-to-Action Pill */}
      {scene.outroCtaText && (
        <div
          style={{
            position: "absolute",
            top: 130,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `translateY(${interpolate(ctaSpring, [0, 1], [-40, 0])}px) scale(${0.9 + 0.1 * ctaSpring})`,
            opacity: ctaSpring,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: "16px 34px",
              borderRadius: 999,
              background: `linear-gradient(135deg, ${theme.surfaceAccent} 0%, ${theme.accentSecondary} 180%)`,
              border: `3px solid ${theme.accentPrimary}`,
              boxShadow: `0 0 28px ${withAlpha(theme.accentPrimary, 0.6)}`,
              fontFamily,
              fontSize: 38,
              fontWeight: 800,
              color: theme.accentPrimary,
              textShadow: "0 2px 8px rgba(0,0,0,0.9)",
            }}
          >
            {scene.outroCtaText}
          </div>
        </div>
      )}

      {/* Quick-Cut Flash Overlay */}
      {flashOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: theme.flashColor,
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
