# 9:16 Documentary Shorts Workspace Rules

This repository is a reusable **Remotion + FFmpeg** template for producing 9:16 vertical short documentaries (`1080x1920`, `30fps`).

## Non-Negotiable Visual Rules
1. **Never build PowerPoint / presentation slides:** Do not put small framed image cards over solid backgrounds with long body text below.
2. **Full-Bleed First:** All images and videos must fill the vertical frame (`object-fit: cover`, setting `objectPosition` above center such as `50% 25%` so heads are never cropped) or use diagonal `split` screens.
3. **Active Camera Motion Always:** Every scene must have continuous motion (`crashZoom`, `whipZoom`, `kenBurnsIn`, `kenBurnsOut`, `panLeft`, `panRight`, or `shake`).
4. **Visually Inspect Media Before Editing:** Before building `episode.json`, inspect sourced photos and clips to verify there are no YouTube thumbnail text overlays, watermarks, or black bars.

## Audio-First & Sync Rules
1. **Normalize & Splice Audio First:** Finish `master_audio.wav` (`-16 LUFS`, `48kHz` stereo) and `timeline_sync.json` / `captions.json` before mapping frames in `episode.json`.
2. **Mute Video B-Roll & Interrupt Layers:** `<OffthreadVideo>` components stay muted; all spoken/interrupt audio must come from `masterAudio` so `captions.json` and visuals never drift out of sync.
3. **Preview Before Full Render:** Always verify key stills (`remotion still`) and launch Remotion Studio (`npm run dev` on port `3100`) before running the full MP4 render.

## Available Workspace Skills
- `.agents/skills/shorts-doc-pipeline/SKILL.md` — End-to-end episode production workflow.
- `.agents/skills/shorts-doc-audio/SKILL.md` — FFmpeg `-16 LUFS` voiceover pacing, interrupt splicing, SFX & TikTok caption generation.
- `.agents/skills/shorts-doc-editor/SKILL.md` — Remotion Visual Engine, Caption Engine, themes, and render reference.
