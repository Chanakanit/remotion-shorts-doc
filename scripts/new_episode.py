#!/usr/bin/env python3
"""Scaffold a new documentary episode directory with starter audio_config.json and episode.json."""

import argparse
import json
import os

VALID_THEMES = ("retro-cafe-90s", "true-crime-noir", "nostalgia-2000s", "clean-doc")


def create_episode(slug: str, title: str, theme: str, base_dir: str) -> str:
    ep_dir = os.path.join(base_dir, slug)
    assets_dir = os.path.join(ep_dir, "assets")
    clips_dir = os.path.join(assets_dir, "clips")
    os.makedirs(clips_dir, exist_ok=True)

    audio_config = {
        "episode_id": slug,
        "vo_path": "vo.wav",
        "srt_path": "vo.srt",
        "assets_dir": "assets",
        "clips_dir": "assets/clips",
        "master_out": "master_audio.wav",
        "sync_out": "timeline_sync.json",
        "captions_out": "captions.json",
        "gap_thresh_ms": 230,
        "gap_target_ms": 135,
        "splice_pad_ms": 70,
        "target_lufs": -16,
        "fps": 30,
        "interrupts": [
            {
                "clip_id": "int_01_archive_clip",
                "after_cue": 5,
                "source": "03_archive_clip.mp4",
                "ss": 0.0,
                "dur": 2.5,
                "kind": "interrupt",
                "caption_text": "ตัวอย่างเสียงจากคลิปจริง",
                "label": "แทรกคลิปจริง #1",
            }
        ],
        "highlight_terms": ["คำสำคัญ1", "คำสำคัญ2"],
    }

    ep_public_prefix = f"episodes/{slug}"
    episode_json = {
        "episodeId": slug,
        "title": title,
        "fps": 30,
        "width": 1080,
        "height": 1920,
        "durationInFrames": 300,
        "masterAudio": f"{ep_public_prefix}/master_audio.wav",
        "themeId": theme,
        "timelineBar": {
            "milestones": ["2530", "2540", "2550"],
            "labelPrefix": "พ.ศ. ",
        },
        "captionsPath": f"{ep_public_prefix}/captions.json",
        "scenes": [
            {
                "id": "s01_intro_quickcut",
                "startFrame": 0,
                "endFrame": 45,
                "mediaType": "image",
                "src": f"{ep_public_prefix}/assets/01_hero.jpg",
                "objectPosition": "50% 25%",
                "motion": "crashZoom",
                "transition": "flash",
                "lowerThird": {
                    "title": title,
                    "subtitle": "ช่วงเปิดเรื่อง",
                },
                "sfx": [{"file": "assets/sfx/shutter_snap.wav", "volume": 0.22}],
            },
            {
                "id": "s02_split_compare",
                "startFrame": 45,
                "endFrame": 135,
                "mediaType": "split",
                "src": f"{ep_public_prefix}/assets/01_hero.jpg",
                "src2": f"{ep_public_prefix}/assets/02_context.jpg",
                "objectPosition": "50% 25%",
                "objectPosition2": "50% 30%",
                "motion": "kenBurnsIn",
                "transition": "sliceWipe",
                "timelineMilestone": "2530",
                "sfx": [{"file": "assets/sfx/whoosh_fast.wav", "volume": 0.2}],
            },
            {
                "id": "s03_crt_archive",
                "startFrame": 135,
                "endFrame": 210,
                "mediaType": "video",
                "src": f"{ep_public_prefix}/assets/clips/int_01_archive_clip.mp4",
                "objectPosition": "50% 25%",
                "motion": "shake",
                "transition": "vhsGlitch",
                "crtMode": "archive",
                "sfx": [{"file": "assets/sfx/vhs_glitch.wav", "volume": 0.22}],
            },
            {
                "id": "s04_outro_cta",
                "startFrame": 210,
                "endFrame": 300,
                "mediaType": "image",
                "src": f"{ep_public_prefix}/assets/04_outro.jpg",
                "objectPosition": "50% 25%",
                "motion": "kenBurnsOut",
                "transition": "sliceWipe",
                "timelineMilestone": "2550",
                "outroCtaText": "คอมเมนต์เล่าเรื่องของคุณด้านล่าง 👇",
                "sfx": [{"file": "assets/sfx/bass_drop.wav", "volume": 0.2}],
            },
        ],
    }

    audio_cfg_path = os.path.join(ep_dir, "audio_config.json")
    episode_cfg_path = os.path.join(ep_dir, "episode.json")

    with open(audio_cfg_path, "w", encoding="utf-8") as f:
        json.dump(audio_config, f, ensure_ascii=False, indent=2)
    with open(episode_cfg_path, "w", encoding="utf-8") as f:
        json.dump(episode_json, f, ensure_ascii=False, indent=2)

    print(f"Created episode scaffold in {ep_dir}")
    print(f"  - {audio_cfg_path}")
    print(f"  - {episode_cfg_path}")
    print(f"  - {assets_dir}/ (place vo.wav, vo.srt & source media here)")
    return ep_dir


def main() -> None:
    default_episodes_dir = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "episodes")
    )
    parser = argparse.ArgumentParser(
        description="Create a new Remotion documentary episode scaffold"
    )
    parser.add_argument("--slug", required=True, help="Episode folder slug (e.g. 02-y2k-arcade)")
    parser.add_argument("--title", required=True, help="Thai/Unicode episode title")
    parser.add_argument(
        "--theme",
        default="retro-cafe-90s",
        choices=VALID_THEMES,
        help="Theme preset ID",
    )
    parser.add_argument(
        "--base-dir",
        default=default_episodes_dir,
        help="Base directory for episodes (default: ./episodes)",
    )
    args = parser.parse_args()
    create_episode(args.slug, args.title, args.theme, args.base_dir)


if __name__ == "__main__":
    main()
