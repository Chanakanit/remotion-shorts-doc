export type MediaKind = "image" | "video" | "split";

export type MotionKind =
  | "crashZoom"
  | "whipZoom"
  | "kenBurnsIn"
  | "kenBurnsOut"
  | "panLeft"
  | "panRight"
  | "shake";

export type TransitionKind =
  | "none"
  | "flash"
  | "sliceWipe"
  | "vhsGlitch"
  | "memePop";

export type CrtMode = "none" | "archive" | "play" | "memeGlitch";

export type ThemeId =
  | "retro-cafe-90s"
  | "true-crime-noir"
  | "nostalgia-2000s"
  | "clean-doc";

export type ThemeCrtLabels = {
  archive: string;
  play: string;
  memeGlitch: string;
};

export type ThemeConfig = {
  id: string;
  name: string;
  bgDark: string;
  surfaceDark: string;
  surfaceAccent: string;
  accentPrimary: string;
  accentSecondary: string;
  dangerRed: string;
  textPrimary: string;
  textMuted: string;
  flashColor: string;
  vignetteRgb: string;
  desaturateTintRgba: string;
  grainOpacity: number;
  crtChannel: string;
  crtLabels: ThemeCrtLabels;
};

export type TimelineBarConfig = {
  milestones: string[];
  labelPrefix?: string;
};

export type SceneLowerThird = {
  title: string;
  subtitle?: string;
};

export type SceneSfx = {
  file: string;
  volume: number;
};

export type SceneItem = {
  id: string;
  startFrame: number;
  endFrame: number;
  mediaType: MediaKind;
  src: string;
  srcKind?: "image" | "video";
  src2?: string;
  src2Kind?: "image" | "video";
  objectPosition?: string;
  objectPosition2?: string;
  motion: MotionKind;
  transition: TransitionKind;
  crtMode?: CrtMode;
  lowerThird?: SceneLowerThird;
  timelineMilestone?: string;
  desaturate?: boolean;
  sfx?: SceneSfx[];
  isMemeHit?: number | boolean;
  outroCtaText?: string;
};

export type CaptionWord = {
  word: string;
  startMs: number;
  endMs: number;
  highlight: boolean;
};

export type CaptionEntry = {
  startMs: number;
  endMs: number;
  text: string;
  kind: "vo" | "interrupt" | "meme";
  cueIndex?: number;
  clipId?: string;
  words: CaptionWord[];
};

export type CaptionsPayload = {
  masterAudio: string;
  durationMs: number;
  fps: number;
  totalEntries: number;
  captions: CaptionEntry[];
};

export type DocumentaryProps = {
  episodeId: string;
  title: string;
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  masterAudio: string;
  themeId: ThemeId;
  themeOverrides?: Partial<ThemeConfig>;
  timelineBar?: TimelineBarConfig;
  captionsPath?: string;
  captions?: CaptionEntry[];
  scenes: SceneItem[];
};
