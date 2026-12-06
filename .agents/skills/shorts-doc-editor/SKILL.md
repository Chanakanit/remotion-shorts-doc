---
name: shorts-doc-editor
description: >-
  Use this skill when building or customizing Remotion scenes, themes,
  transitions, camera motions, CRT overlays, timeline milestones, or TikTok
  captions in the video-editor Visual and Caption engines.
---

# Remotion Visual & Caption Engine Reference

The composition `DocumentaryShort` in [DocumentaryTemplate.tsx](../../../video-editor/src/DocumentaryTemplate.tsx) renders any episode conforming to `DocumentaryProps` ([types.ts](../../../video-editor/src/types.ts)).

## Core Engines
- **Visual Engine:** [MediaScene.tsx](../../../video-editor/src/components/MediaScene.tsx)
  - Supports `mediaType`: `"image"`, `"video"`, and diagonal `"split"` (`src` top 54% + `src2` bottom 52% with glowing divider).
  - Supports 7 continuous camera `motion` presets: `crashZoom`, `whipZoom`, `kenBurnsIn`, `kenBurnsOut`, `panLeft`, `panRight`, `shake`.
  - Supports 5 `transition` effects: `none`, `flash`, `sliceWipe` (4 alternating strips), `vhsGlitch`, `memePop`.
  - Optional overlays: `crtMode` (`"none"` | `"archive"` | `"play"` | `"memeGlitch"` via [CrtOverlay.tsx](../../../video-editor/src/components/CrtOverlay.tsx)), `lowerThird` ([NeonLowerThird.tsx](../../../video-editor/src/components/NeonLowerThird.tsx)), `timelineMilestone` ([TimelineBar.tsx](../../../video-editor/src/components/TimelineBar.tsx)), `outroCtaText`, and global grain/vignette ([RetroFilmOverlay.tsx](../../../video-editor/src/components/RetroFilmOverlay.tsx)).
- **Caption Engine:** [TikTokCaptions.tsx](../../../video-editor/src/components/TikTokCaptions.tsx)
  - Reads `captions[]` (inline or fetched via `captionsPath` inside `Root.tsx` `calculateMetadata`).
  - Styles `vo` (Kanit 900 with highlight color), `interrupt` (accented pill card), and `meme` (kinetic shake stamp).

## Built-in Theme Presets
Defined in [themes/index.ts](../../../video-editor/src/themes/index.ts):
- `retro-cafe-90s` — Velvet red `#3B0811`, gold `#FFD43B`, neon pink `#FF4D8D`
- `true-crime-noir` — Charcoal `#0B0D12`, amber `#F59E0B`, crimson `#DC2626`
- `nostalgia-2000s` — Deep Y2K blue `#0E1630`, cyan `#38BDF8`, yellow `#FACC15`
- `clean-doc` — Editorial dark `#18181B`, warm gold `#FBBF24`, orange `#FB923C`

Override any field per episode via `themeOverrides` in `episode.json`.

## Essential Commands (from `video-editor/`)
```bash
npm run dev                                                                 # Preview demo/episodes in Remotion Studio (:3100)
npx tsc --noEmit                                                            # Typecheck all components and types
npx remotion still src/index.ts DocumentaryShort /tmp/check.jpg --frame=70 --props=../episodes/<slug>/episode.json
npx remotion render src/index.ts DocumentaryShort ../out/<slug>.mp4 --props=../episodes/<slug>/episode.json
```
