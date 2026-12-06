#!/usr/bin/env python3
"""Generate TikTok word-level captions.json from timeline_sync.json and optional highlight_terms."""

import argparse
import json
import os
import re


def tokenize_thai_phrase(text: str) -> list[str]:
    return [p.strip() for p in re.split(r"\s+", text.strip()) if p.strip()]


def split_into_tiktok_chunks(text: str) -> list[str]:
    raw_lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    chunks = []
    for ln in raw_lines:
        words = tokenize_thai_phrase(ln)
        if len(words) <= 5 and len(ln) <= 32:
            chunks.append(ln)
        else:
            cur = []
            cur_len = 0
            for w in words:
                if cur and (len(cur) >= 4 or cur_len + len(w) > 26):
                    chunks.append(" ".join(cur))
                    cur = [w]
                    cur_len = len(w)
                else:
                    cur.append(w)
                    cur_len += len(w) + 1
            if cur:
                chunks.append(" ".join(cur))
    return chunks


def is_highlight(token: str, highlight_terms: set[str]) -> bool:
    clean = token.strip(".,?!\"'()")
    if clean in highlight_terms:
        return True
    return any(term in clean for term in highlight_terms if len(term) >= 4)


def distribute_word_timings(
    text: str,
    start_ms: int,
    end_ms: int,
    highlight_terms: set[str],
    force_highlight: bool = False,
) -> list[dict]:
    tokens = tokenize_thai_phrase(text)
    if not tokens:
        return []
    weights = [max(1, len(t)) for t in tokens]
    total_w = sum(weights)
    dur = max(1, end_ms - start_ms)
    out = []
    acc = 0
    for i, tok in enumerate(tokens):
        w_start = start_ms + round(dur * acc / total_w)
        acc += weights[i]
        w_end = (
            end_ms
            if i == len(tokens) - 1
            else start_ms + round(dur * acc / total_w)
        )
        out.append(
            {
                "word": tok,
                "startMs": w_start,
                "endMs": max(w_start + 1, w_end),
                "highlight": force_highlight or is_highlight(tok, highlight_terms),
            }
        )
    return out


def generate_captions(
    sync_path: str,
    out_path: str,
    highlight_terms: set[str],
    fps: int = 30,
) -> None:
    with open(sync_path, encoding="utf-8") as f:
        sync = json.load(f)

    entries = []
    for cue in sync.get("cues", []):
        chunks = split_into_tiktok_chunks(cue["text"])
        if not chunks:
            continue
        weights = [max(1, len(c.replace(" ", ""))) for c in chunks]
        total_w = sum(weights)
        dur = max(1, cue["endMs"] - cue["startMs"])
        acc = 0
        for i, ch in enumerate(chunks):
            c_start = cue["startMs"] + round(dur * acc / total_w)
            acc += weights[i]
            c_end = (
                cue["endMs"]
                if i == len(chunks) - 1
                else cue["startMs"] + round(dur * acc / total_w)
            )
            entries.append(
                {
                    "startMs": c_start,
                    "endMs": max(c_start + 1, c_end),
                    "text": ch,
                    "kind": "vo",
                    "cueIndex": cue["index"],
                    "words": distribute_word_timings(
                        ch, c_start, max(c_start + 1, c_end), highlight_terms
                    ),
                }
            )

    for intr in sync.get("interrupts", []):
        cap_text = intr.get("caption_text", "")
        if not cap_text:
            continue
        is_meme = intr.get("kind") == "meme"
        entries.append(
            {
                "startMs": intr["startMs"],
                "endMs": intr["endMs"],
                "text": cap_text,
                "kind": intr.get("kind", "interrupt"),
                "clipId": intr["clip_id"],
                "words": distribute_word_timings(
                    cap_text,
                    intr["startMs"],
                    intr["endMs"],
                    highlight_terms,
                    force_highlight=is_meme,
                ),
            }
        )

    entries.sort(key=lambda x: (x["startMs"], x["endMs"]))

    # Ensure strictly non-overlapping monotonic timestamps
    for i in range(1, len(entries)):
        if entries[i]["startMs"] < entries[i - 1]["endMs"]:
            entries[i]["startMs"] = entries[i - 1]["endMs"]
            if entries[i]["endMs"] <= entries[i]["startMs"]:
                entries[i]["endMs"] = entries[i]["startMs"] + 100

    payload = {
        "masterAudio": sync["masterAudio"],
        "durationMs": sync["durationMs"],
        "fps": fps,
        "totalEntries": len(entries),
        "captions": entries,
    }
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    total_words = sum(len(e["words"]) for e in entries)
    print(
        f"Wrote {out_path}: {len(entries)} caption segments, {total_words} word tokens, durationMs={sync['durationMs']}"
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate TikTok word-level captions.json from timeline_sync.json"
    )
    parser.add_argument("--sync", required=True, help="Path to timeline_sync.json")
    parser.add_argument("--out", required=True, help="Output path for captions.json")
    parser.add_argument(
        "--config",
        default=None,
        help="Optional audio_config.json to read highlight_terms and fps",
    )
    parser.add_argument("--fps", type=int, default=30, help="Target FPS (default: 30)")
    args = parser.parse_args()

    highlight_terms: set[str] = set()
    fps = args.fps
    if args.config and os.path.exists(args.config):
        with open(args.config, encoding="utf-8") as f:
            cfg = json.load(f)
        highlight_terms = set(cfg.get("highlight_terms", []))
        if "fps" in cfg and args.fps == 30:
            fps = int(cfg["fps"])

    generate_captions(args.sync, args.out, highlight_terms, fps=fps)


if __name__ == "__main__":
    main()
