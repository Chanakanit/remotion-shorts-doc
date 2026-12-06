import React from "react";
import { Composition, staticFile } from "remotion";
import { DocumentaryTemplate } from "./DocumentaryTemplate";
import { DEMO_EPISODE } from "./episodes/demo";
import { CaptionsPayload } from "./types";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DocumentaryShort"
        component={DocumentaryTemplate}
        durationInFrames={DEMO_EPISODE.durationInFrames}
        fps={DEMO_EPISODE.fps}
        width={DEMO_EPISODE.width}
        height={DEMO_EPISODE.height}
        defaultProps={DEMO_EPISODE}
        calculateMetadata={async ({ props }) => {
          let captions = props.captions;
          if ((!captions || captions.length === 0) && props.captionsPath) {
            const res = await fetch(staticFile(props.captionsPath));
            const data = (await res.json()) as CaptionsPayload;
            captions = data.captions ?? [];
          }
          return {
            durationInFrames: props.durationInFrames,
            fps: props.fps,
            width: props.width,
            height: props.height,
            props: {
              ...props,
              captions: captions ?? [],
            },
          };
        }}
      />
    </>
  );
};
