---
name: shorts-doc-pipeline
description: >-
  Use this skill when producing a new 9:16 vertical documentary short episode
  from voiceover audio and SRT/script inputs using the repository's FFmpeg and
  Remotion template pipeline.
---

# 9:16 Documentary Shorts End-to-End Pipeline

Follow this sequence to turn a raw voiceover, `.srt`, and asset list into a verified 9:16 vertical documentary short.

## Step 1: Scaffold the Episode
Run [new_episode.py](../../../scripts/new_episode.py):
```bash
python3 scripts/new_episode.py \
  --slug "<ep-slug>" \
  --title "<Episode Title>" \
  --theme "<retro-cafe-90s|true-crime-noir|nostalgia-2000s|clean-doc>"
```
Place `vo.wav`, `vo.srt`, and raw images/clips inside `episodes/<ep-slug>/` (`assets/`).

## Step 2: Vet Visual Assets
Before authoring `episode.json`, visually inspect sourced photos/videos:
- Reject images with baked-in YouTube thumbnail clickbait text or heavy watermarks.
- Inspect interrupt/meme video clips to note exact `--ss` start timestamps and clip durations.
- Note whether faces sit near the top so `objectPosition` (`"50% 20%"` vs `"50% 45%"`) frames subjects cleanly without cropping heads.

## Step 3: Audio & Captions First
Follow [shorts-doc-audio](../shorts-doc-audio/SKILL.md) to configure `episodes/<ep-slug>/audio_config.json`, build `-16 LUFS` `master_audio.wav` + `timeline_sync.json`, and generate `captions.json`.

## Step 4: Author `episodes/<ep-slug>/episode.json`
Use [shorts-doc-editor](../shorts-doc-editor/SKILL.md) to map every cue and interrupt from `timeline_sync.json` into contiguous `scenes[]` (`startFrame` / `endFrame` at `fps: 30`, covering `0` to `Math.round(durationMs / 1000 * fps)` with zero gaps):
- Keep intro shots punchy (`0.6s–1.0s`) with `crashZoom` / `whipZoom` and `flash`.
- Alternate camera motions and transitions (`sliceWipe` / `split` between eras).
- Set `crtMode: "archive"` or `"memeGlitch"` + `vhsGlitch`/`memePop` on interrupt/meme scenes.
- Set `outroCtaText` on the final VO scene.

## Step 5: Sync & Preview Before Rendering
Sync assets into `video-editor/public/episodes/<ep-slug>/` via [sync_episode_to_public.py](../../../scripts/sync_episode_to_public.py):
```bash
python3 scripts/sync_episode_to_public.py --slug "<ep-slug>"
```
Verify before rendering the full MP4:
1. Run `cd video-editor && npx tsc --noEmit`.
2. Render representative stills (`npx remotion still src/index.ts DocumentaryShort ... --props=../episodes/<ep-slug>/episode.json`) covering split-screen, `TimelineBar`, CRT overlay, and meme kinetic slam, and inspect them visually.
3. Start Remotion Studio (`cd video-editor && npm run dev`) for user preview.
4. Once approved, render final MP4 and verify streams (`1080x1920`, `30fps`, `48kHz` stereo) with `ffprobe`:
```bash
cd video-editor && npx remotion render src/index.ts DocumentaryShort ../out/<ep-slug>.mp4 --props=../episodes/<ep-slug>/episode.json
```
