#!/usr/bin/env python3
"""Build normalized master_audio.wav and timeline_sync.json from an episode audio_config.json."""

import argparse
import array
import json
import os
import re
import shutil
import subprocess
import wave

SR = 48000
CHANNELS = 2


def resolve_path(base_dir: str, path_value: str) -> str:
    if os.path.isabs(path_value):
        return path_value
    return os.path.abspath(os.path.join(base_dir, path_value))


def parse_srt(path: str) -> list[dict]:
    with open(path, encoding="utf-8") as f:
        txt = f.read().strip()
    blocks = re.split(r"\r?\n\r?\n", txt)
    cues = []
    to_ms = lambda h, m, s, ms: ((int(h) * 60 + int(m)) * 60 + int(s)) * 1000 + int(ms)
    for b in blocks:
        lines = b.splitlines()
        if len(lines) < 3:
            continue
        idx = int(lines[0].strip())
        m = re.match(
            r"(\d\d):(\d\d):(\d\d),(\d\d\d)\s*-->\s*(\d\d):(\d\d):(\d\d),(\d\d\d)",
            lines[1].strip(),
        )
        if not m:
            continue
        start_ms = to_ms(*m.groups()[:4])
        end_ms = to_ms(*m.groups()[4:])
        text = "\n".join(lines[2:]).strip()
        cues.append({"index": idx, "startMs": start_ms, "endMs": end_ms, "text": text})
    return cues


def read_wav_stereo_48k(path: str) -> array.array:
    with wave.open(path, "rb") as w:
        assert w.getframerate() == SR, f"Expected 48000 Hz, got {w.getframerate()}"
        assert w.getnchannels() == CHANNELS, f"Expected 2 ch, got {w.getnchannels()}"
        assert w.getsampwidth() == 2, f"Expected 16-bit PCM, got {w.getsampwidth()}"
        frames = w.readframes(w.getnframes())
        arr = array.array("h")
        arr.frombytes(frames)
        return arr


def write_wav_stereo_48k(path: str, samples: array.array) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(CHANNELS)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(samples.tobytes())


def ms_to_frames(ms: float) -> int:
    return int(round(ms * SR / 1000.0))


def frames_to_ms(frames: int) -> float:
    return frames * 1000.0 / SR


def apply_edge_fade(
    buf: array.array, fade_in_frames: int, fade_out_frames: int
) -> array.array:
    out = array.array("h", buf)
    n_frames = len(out) // CHANNELS
    fi = min(fade_in_frames, n_frames // 2)
    fo = min(fade_out_frames, n_frames // 2)
    for i in range(fi):
        g = i / max(1, fi)
        out[2 * i] = int(out[2 * i] * g)
        out[2 * i + 1] = int(out[2 * i + 1] * g)
    for i in range(fo):
        idx = n_frames - 1 - i
        g = i / max(1, fo)
        out[2 * idx] = int(out[2 * idx] * g)
        out[2 * idx + 1] = int(out[2 * idx + 1] * g)
    return out


def build_from_config(config_path: str) -> None:
    config_abs = os.path.abspath(config_path)
    base_dir = os.path.dirname(config_abs)
    with open(config_abs, encoding="utf-8") as f:
        cfg = json.load(f)

    vo_in = resolve_path(base_dir, cfg["vo_path"])
    srt_in = resolve_path(base_dir, cfg["srt_path"])
    assets_dir = resolve_path(base_dir, cfg.get("assets_dir", "assets"))
    clips_dir = resolve_path(base_dir, cfg.get("clips_dir", os.path.join(assets_dir, "clips")))
    master_out = resolve_path(base_dir, cfg.get("master_out", "master_audio.wav"))
    sync_out = resolve_path(base_dir, cfg.get("sync_out", "timeline_sync.json"))

    gap_thresh_ms = float(cfg.get("gap_thresh_ms", 230))
    gap_target_ms = float(cfg.get("gap_target_ms", 135))
    splice_pad_ms = float(cfg.get("splice_pad_ms", 70))
    target_lufs = float(cfg.get("target_lufs", -16))
    fps = int(cfg.get("fps", 30))
    interrupt_specs = cfg.get("interrupts", [])

    tmp_dir = os.path.join(base_dir, ".tmp_audio")
    clips_wav_dir = os.path.join(tmp_dir, "clips_wav")
    vo_norm = os.path.join(tmp_dir, "vo_norm_48k.wav")
    os.makedirs(clips_dir, exist_ok=True)
    os.makedirs(clips_wav_dir, exist_ok=True)

    try:
        # 1. Export & normalize all trimmed interrupt clips (MP4 + WAV at 48kHz stereo)
        clip_wavs: dict[str, array.array] = {}
        for spec in interrupt_specs:
            cid = spec["clip_id"]
            src_path = resolve_path(assets_dir, spec["source"])
            mp4_out = os.path.join(clips_dir, f"{cid}.mp4")
            wav_out = os.path.join(clips_wav_dir, f"{cid}.wav")
            ss = float(spec["ss"])
            dur = float(spec["dur"])
            fade_out_start = max(0.05, dur - 0.06)
            af = (
                f"aresample=48000,aformat=channel_layouts=stereo,"
                f"loudnorm=I={target_lufs}:TP=-1.5:LRA=11,"
                f"afade=t=in:st=0:d=0.05,afade=t=out:st={fade_out_start:.3f}:d=0.06"
            )
            subprocess.run(
                [
                    "ffmpeg", "-y", "-ss", f"{ss:.3f}", "-t", f"{dur:.3f}", "-i", src_path,
                    "-vf", f"fps={fps},format=yuv420p",
                    "-c:v", "libx264", "-preset", "fast", "-crf", "18",
                    "-af", af, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                    mp4_out,
                ],
                check=True, capture_output=True,
            )
            subprocess.run(
                [
                    "ffmpeg", "-y", "-ss", f"{ss:.3f}", "-t", f"{dur:.3f}", "-i", src_path,
                    "-vn", "-af", af, "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2",
                    wav_out,
                ],
                check=True, capture_output=True,
            )
            arr = read_wav_stereo_48k(wav_out)
            clip_wavs[cid] = arr
            print(f"[CLIP] {cid}: {len(arr) // CHANNELS / SR:.3f}s")

        # 2. Normalize main voiceover to 48kHz stereo
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", vo_in,
                "-af", f"aresample=48000,aformat=channel_layouts=stereo,loudnorm=I={target_lufs}:TP=-1.5:LRA=11",
                "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2",
                vo_norm,
            ],
            check=True, capture_output=True,
        )
        vo_samples = read_wav_stereo_48k(vo_norm)
        vo_total_frames = len(vo_samples) // CHANNELS
        print(f"[VO NORM] {vo_total_frames / SR:.3f}s")

        cues = parse_srt(srt_in)
        assert len(cues) > 0, f"No SRT cues parsed from {srt_in}"

        # 3. Compress long inter-cue silences and splice interrupts cleanly
        interrupt_by_cue: dict[int, list[dict]] = {}
        for spec in interrupt_specs:
            interrupt_by_cue.setdefault(int(spec["after_cue"]), []).append(spec)

        master = array.array("h")
        synced_cues = []
        synced_interrupts = []

        cursor_vo_frame = 0
        for i, cue in enumerate(cues):
            cue_start_f = ms_to_frames(cue["startMs"])
            cue_end_f = min(vo_total_frames, ms_to_frames(cue["endMs"]))

            gap_frames = cue_start_f - cursor_vo_frame
            if gap_frames > 0:
                gap_ms = frames_to_ms(gap_frames)
                prev_had_interrupt = i > 0 and (cues[i - 1]["index"] in interrupt_by_cue)
                if i > 0 and gap_ms > gap_thresh_ms and not prev_had_interrupt:
                    keep_f = ms_to_frames(gap_target_ms)
                    half_f = keep_f // 2
                    head = vo_samples[
                        cursor_vo_frame * CHANNELS : (cursor_vo_frame + half_f) * CHANNELS
                    ]
                    tail = vo_samples[
                        (cue_start_f - (keep_f - half_f)) * CHANNELS : cue_start_f * CHANNELS
                    ]
                    master.extend(head)
                    master.extend(tail)
                else:
                    master.extend(
                        vo_samples[cursor_vo_frame * CHANNELS : cue_start_f * CHANNELS]
                    )

            new_start_ms = round(frames_to_ms(len(master) // CHANNELS))
            speech_chunk = vo_samples[cue_start_f * CHANNELS : cue_end_f * CHANNELS]
            master.extend(speech_chunk)
            new_end_ms = round(frames_to_ms(len(master) // CHANNELS))

            synced_cues.append(
                {
                    "index": cue["index"],
                    "startMs": new_start_ms,
                    "endMs": new_end_ms,
                    "text": cue["text"],
                }
            )
            cursor_vo_frame = cue_end_f

            if cue["index"] in interrupt_by_cue:
                is_last_cue = i == len(cues) - 1
                specs_here = interrupt_by_cue[cue["index"]]
                first_spec = specs_here[0]

                if is_last_cue or "post_cue_silence_ms" in first_spec:
                    sil_ms = float(first_spec.get("post_cue_silence_ms", 150))
                    sil_frames = ms_to_frames(sil_ms)
                    master.extend(array.array("h", [0] * (sil_frames * CHANNELS)))
                else:
                    next_start_f = ms_to_frames(cues[i + 1]["startMs"])
                    avail_f = max(0, next_start_f - cue_end_f)
                    tail_f = min(avail_f // 2, ms_to_frames(splice_pad_ms))
                    if tail_f > 0:
                        tail_buf = vo_samples[
                            cue_end_f * CHANNELS : (cue_end_f + tail_f) * CHANNELS
                        ]
                        tail_buf = apply_edge_fade(
                            tail_buf, 0, min(tail_f, ms_to_frames(15))
                        )
                        master.extend(tail_buf)
                    lead_f = min(avail_f - tail_f, ms_to_frames(splice_pad_ms))
                    cursor_vo_frame = next_start_f - lead_f

                for spec in specs_here:
                    int_start_ms = round(frames_to_ms(len(master) // CHANNELS))
                    int_arr = clip_wavs[spec["clip_id"]]
                    master.extend(int_arr)
                    int_end_ms = round(frames_to_ms(len(master) // CHANNELS))

                    synced_interrupts.append(
                        {
                            "clip_id": spec["clip_id"],
                            "after_cue": spec["after_cue"],
                            "source": spec["source"],
                            "kind": spec.get("kind", "interrupt"),
                            "label": spec.get("label", spec["clip_id"]),
                            "caption_text": spec.get("caption_text", ""),
                            "startMs": int_start_ms,
                            "endMs": int_end_ms,
                            "durationMs": int_end_ms - int_start_ms,
                        }
                    )

                if not is_last_cue and "post_cue_silence_ms" not in first_spec:
                    next_start_f = ms_to_frames(cues[i + 1]["startMs"])
                    lead_frames = next_start_f - cursor_vo_frame
                    if lead_frames > 0:
                        lead_buf = vo_samples[
                            cursor_vo_frame * CHANNELS : next_start_f * CHANNELS
                        ]
                        lead_buf = apply_edge_fade(
                            lead_buf, min(lead_frames, ms_to_frames(15)), 0
                        )
                        master.extend(lead_buf)
                        cursor_vo_frame = next_start_f

        write_wav_stereo_48k(master_out, master)
        total_ms = round(frames_to_ms(len(master) // CHANNELS))

        sync_payload = {
            "masterAudio": os.path.basename(master_out),
            "sampleRate": SR,
            "channels": CHANNELS,
            "durationMs": total_ms,
            "durationSec": round(total_ms / 1000.0, 3),
            "cues": synced_cues,
            "interrupts": synced_interrupts,
        }
        os.makedirs(os.path.dirname(os.path.abspath(sync_out)), exist_ok=True)
        with open(sync_out, "w", encoding="utf-8") as f:
            json.dump(sync_payload, f, ensure_ascii=False, indent=2)

        print(
            f"\n[MASTER] {master_out} -> {total_ms / 1000.0:.3f}s ({len(synced_cues)} cues, {len(synced_interrupts)} interrupts)"
        )
        for s in synced_interrupts:
            print(
                f"  {s['clip_id']}: {s['startMs'] / 1000:.3f}s -> {s['endMs'] / 1000:.3f}s ({s['label']})"
            )
    finally:
        if os.path.exists(tmp_dir):
            shutil.rmtree(tmp_dir, ignore_errors=True)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Build -16 LUFS master audio and timeline_sync.json from episode config"
    )
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--config", help="Path to audio_config.json")
    group.add_argument("--episode-dir", help="Episode directory containing audio_config.json")
    args = parser.parse_args()

    cfg_path = args.config or os.path.join(args.episode_dir, "audio_config.json")
    build_from_config(cfg_path)


if __name__ == "__main__":
    main()
