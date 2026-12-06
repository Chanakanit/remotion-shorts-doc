#!/usr/bin/env python3
"""Sync an episode folder into video-editor/public/episodes/<slug>/ for Remotion preview & render."""

import argparse
import os
import shutil


def sync_episode(slug: str, repo_root: str) -> None:
    ep_dir = os.path.join(repo_root, "episodes", slug)
    if not os.path.isdir(ep_dir):
        raise SystemExit(f"Episode directory not found: {ep_dir}")

    public_ep_dir = os.path.join(repo_root, "video-editor", "public", "episodes", slug)
    os.makedirs(public_ep_dir, exist_ok=True)

    # Sync assets/
    src_assets = os.path.join(ep_dir, "assets")
    dst_assets = os.path.join(public_ep_dir, "assets")
    if os.path.isdir(src_assets):
        shutil.copytree(src_assets, dst_assets, dirs_exist_ok=True)
        print(f"[SYNC] assets/ -> {dst_assets}")
    else:
        print(f"[SKIP] missing assets/ in {ep_dir}")

    # Sync generated audio & timing files
    for fname in ("master_audio.wav", "captions.json", "timeline_sync.json"):
        src_file = os.path.join(ep_dir, fname)
        dst_file = os.path.join(public_ep_dir, fname)
        if os.path.isfile(src_file):
            shutil.copy2(src_file, dst_file)
            print(f"[SYNC] {fname} -> {dst_file}")
        else:
            print(f"[SKIP] missing {fname} in {ep_dir}")

    # Ensure shared SFX exist in public/assets/sfx (copy from root assets/sfx if available)
    root_sfx_dir = os.path.join(repo_root, "assets", "sfx")
    sfx_dir = os.path.join(repo_root, "video-editor", "public", "assets", "sfx")
    if os.path.isdir(root_sfx_dir):
        shutil.copytree(root_sfx_dir, sfx_dir, dirs_exist_ok=True)
        print(f"[SYNC] assets/sfx/ -> {sfx_dir}")
    elif not os.path.isdir(sfx_dir) or not os.listdir(sfx_dir):
        print("[WARN] public/assets/sfx/ is empty — run: python3 scripts/generate_sfx.py")

    ep_json_rel = f"../episodes/{slug}/episode.json"
    out_mp4_rel = f"../out/{slug}.mp4"
    print("\nNext commands (run from video-editor/):")
    print(f"  Preview: npm run dev")
    print(f"  Render : npx remotion render src/index.ts DocumentaryShort {out_mp4_rel} --props={ep_json_rel}")


def main() -> None:
    default_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    parser = argparse.ArgumentParser(description="Sync episode assets to video-editor/public/episodes/<slug>/")
    parser.add_argument("--slug", required=True, help="Episode folder slug under episodes/")
    parser.add_argument("--root", default=default_root, help="Repository root directory")
    args = parser.parse_args()
    sync_episode(args.slug, os.path.abspath(args.root))


if __name__ == "__main__":
    main()
