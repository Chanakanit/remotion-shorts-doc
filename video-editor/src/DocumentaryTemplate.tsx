import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { DocumentaryProps } from "./types";
import { resolveTheme } from "./themes";
import { MediaScene } from "./components/MediaScene";
import { RetroFilmOverlay } from "./components/RetroFilmOverlay";
import { TikTokCaptions } from "./components/TikTokCaptions";

export const DocumentaryTemplate: React.FC<DocumentaryProps> = (props) => {
  const theme = resolveTheme(props.themeId, props.themeOverrides);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bgDark }}>
      {/* Visual Scenes */}
      {props.scenes.map((scene) => {
        const dur = Math.max(1, scene.endFrame - scene.startFrame);
        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={dur}
          >
            <MediaScene
              scene={scene}
              theme={theme}
              timelineBar={props.timelineBar}
            />
          </Sequence>
        );
      })}

      {/* Theme Vignette & Subtle Film Grain */}
      <RetroFilmOverlay theme={theme} />

      {/* Word-Level TikTok Subtitles */}
      <TikTokCaptions captions={props.captions ?? []} theme={theme} />

      {/* Master Voiceover + Spliced Interrupt Audio (-16 LUFS) */}
      {props.masterAudio && (
        <Audio src={staticFile(props.masterAudio)} volume={1.0} />
      )}

      {/* Layered SFX Triggers */}
      {props.scenes.flatMap((scene) =>
        (scene.sfx ?? []).map((sfxItem, idx) => (
          <Sequence
            key={`${scene.id}-sfx-${idx}`}
            from={scene.startFrame}
            durationInFrames={45}
          >
            <Audio src={staticFile(sfxItem.file)} volume={sfxItem.volume} />
          </Sequence>
        ))
      )}
    </AbsoluteFill>
  );
};
