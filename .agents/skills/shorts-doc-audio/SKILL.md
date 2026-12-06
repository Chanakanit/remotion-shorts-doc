---
name: shorts-doc-audio
description: >-
  Use this skill when preparing, compressing, normalizing (-16 LUFS), or
  splicing voiceover audio with real interrupt/meme clips, generating TikTok
  word-level captions, or regenerating base SFX WAV files.
---

# Audio Mixing & TikTok Caption Pipeline

All spoken audio, interrupt clips, and meme hits are baked into one `-16 LUFS` `48kHz` stereo `master_audio.wav` before Remotion renders visuals.

## 1. Configure `audio_config.json`
Edit `episodes/<ep-slug>/audio_config.json`:
- `vo_path` / `srt_path`: raw voiceover WAV and time-aligned SRT.
- `gap_thresh_ms` (default `230`) / `gap_target_ms` (default `135`): compresses sluggish inter-cue pauses without altering speech playback speed.
- `splice_pad_ms` (default `70`): breath buffer before/after spliced clips with `15ms` edge fades.
- `target_lufs` (default `-16`): loudness target (`I=-16:TP=-1.5:LRA=11`).
- `interrupts[]`: each item specifies `clip_id`, `after_cue`, `source` (relative to `assets_dir`), `ss`, `dur`, `kind` (`"interrupt"` or `"meme"`), `caption_text`, `label`, and optional `post_cue_silence_ms` (useful for final outro meme punches).
- `highlight_terms[]`: keywords highlighted in `theme.accentPrimary`.

## 2. Build Master Audio & Sync Map
Run [build_master_audio.py](../../../scripts/build_master_audio.py):
```bash
python3 scripts/build_master_audio.py --episode-dir episodes/<ep-slug>
```
Outputs:
- `episodes/<ep-slug>/assets/clips/<clip_id>.mp4` (`30fps`, `yuv420p`, `afade` + `-16 LUFS`)
- `episodes/<ep-slug>/master_audio.wav` (`48kHz` stereo PCM)
- `episodes/<ep-slug>/timeline_sync.json` (exact `startMs`/`endMs` for every cue and interrupt)

## 3. Generate Word-Level Captions
Run [generate_captions.py](../../../scripts/generate_captions.py):
```bash
python3 scripts/generate_captions.py \
  --sync episodes/<ep-slug>/timeline_sync.json \
  --out episodes/<ep-slug>/captions.json \
  --config episodes/<ep-slug>/audio_config.json
```
Creates monotonic 3–5 word caption chunks with word-level timings and `vo` / `interrupt` / `meme` kinds.

## 4. Base SFX Pack
Five stereo `48kHz` WAV files live in `assets/sfx/` and `video-editor/public/assets/sfx/`:
- `shutter_snap.wav`, `whoosh_fast.wav`, `punch_hit.wav`, `vhs_glitch.wav`, `bass_drop.wav`

To regenerate them, run [generate_sfx.py](../../../scripts/generate_sfx.py):
```bash
python3 scripts/generate_sfx.py
```

## 5. Audio Verification
Verify duration (`<= 180s` if targeting under 3 min) and loudness before moving to Remotion:
```bash
ffprobe -v error -show_entries format=duration -show_entries stream=sample_rate,channels -of default=nw=1 episodes/<ep-slug>/master_audio.wav
ffmpeg -nostats -i episodes/<ep-slug>/master_audio.wav -af ebur128 -f null - 2>&1 | tail -n 12
```
