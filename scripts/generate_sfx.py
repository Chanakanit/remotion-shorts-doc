#!/usr/bin/env python3
"""Synthesize reusable 48kHz stereo WAV SFX files for the Remotion documentary template."""

import argparse
import array
import math
import os
import random
import wave

SR = 48000
CH = 2


def write_stereo_wav(
    out_dir: str,
    filename: str,
    samples_l: list[float],
    samples_r: list[float] | None = None,
    peak: float = 0.85,
) -> None:
    if samples_r is None:
        samples_r = samples_l
    max_val = max(
        max((abs(x) for x in samples_l), default=1e-6),
        max((abs(x) for x in samples_r), default=1e-6),
    )
    scale = (peak * 32767.0) / max(1e-6, max_val)
    buf = array.array("h")
    for l, r in zip(samples_l, samples_r):
        buf.append(max(-32767, min(32767, int(l * scale))))
        buf.append(max(-32767, min(32767, int(r * scale))))
    out_path = os.path.join(out_dir, filename)
    with wave.open(out_path, "wb") as w:
        w.setnchannels(CH)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(buf.tobytes())
    print(f"Wrote {out_path} ({len(samples_l) / SR:.3f}s)")


def gen_shutter_snap(out_dir: str) -> None:
    random.seed(101)
    dur = 0.14
    n = int(dur * SR)
    l, r = [], []
    for i in range(n):
        t = i / SR
        env1 = math.exp(-t / 0.008)
        env2 = math.exp(-max(0.0, t - 0.028) / 0.012) if t >= 0.028 else 0.0
        click = (
            math.sin(2 * math.pi * 1850 * t) * 0.5
            + math.sin(2 * math.pi * 3400 * t) * 0.3
        ) * env1
        latch = math.sin(2 * math.pi * 2400 * t) * 0.45 * env2
        noise = random.uniform(-1, 1) * (env1 * 0.8 + env2 * 0.4)
        val = click + latch + noise
        l.append(val)
        r.append(val * 0.95 + (random.uniform(-0.05, 0.05) * env1))
    write_stereo_wav(out_dir, "shutter_snap.wav", l, r, peak=0.82)


def gen_whoosh_fast(out_dir: str) -> None:
    random.seed(202)
    dur = 0.32
    n = int(dur * SR)
    l, r = [], []
    lp_l = 0.0
    lp_r = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * u) ** 1.4
        alpha = 0.04 + 0.35 * math.sin(math.pi * u)
        nl = random.uniform(-1, 1)
        nr = random.uniform(-1, 1)
        lp_l = lp_l + alpha * (nl - lp_l)
        lp_r = lp_r + alpha * (nr - lp_r)
        pan_l = math.cos(u * math.pi * 0.5) * 0.7 + 0.3
        pan_r = math.sin(u * math.pi * 0.5) * 0.7 + 0.3
        l.append(lp_l * env * pan_l)
        r.append(lp_r * env * pan_r)
    write_stereo_wav(out_dir, "whoosh_fast.wav", l, r, peak=0.80)


def gen_punch_hit(out_dir: str) -> None:
    random.seed(303)
    dur = 0.48
    n = int(dur * SR)
    l, r = [], []
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 38.0 + 77.0 * math.exp(-t / 0.065)
        phase += 2 * math.pi * freq / SR
        sub = math.sin(phase) * math.exp(-t / 0.16)
        thump = random.uniform(-1, 1) * math.exp(-t / 0.012) * 0.7
        harm = math.sin(phase * 2.0) * math.exp(-t / 0.08) * 0.25
        val = math.tanh((sub + thump + harm) * 1.4)
        l.append(val)
        r.append(val)
    write_stereo_wav(out_dir, "punch_hit.wav", l, r, peak=0.88)


def gen_vhs_glitch(out_dir: str) -> None:
    random.seed(404)
    dur = 0.30
    n = int(dur * SR)
    l, r = [], []
    for i in range(n):
        t = i / SR
        burst = 1.0 if (int(t * 45) % 3 != 1) else 0.25
        env = math.sin(math.pi * (t / dur)) ** 0.5
        hum = (
            0.25 * math.sin(2 * math.pi * 120 * t)
            + 0.15 * math.sin(2 * math.pi * 640 * t)
        )
        nl = random.uniform(-1, 1) * 0.75 * burst + hum
        nr = random.uniform(-1, 1) * 0.75 * burst - hum * 0.5
        l.append(nl * env)
        r.append(nr * env)
    write_stereo_wav(out_dir, "vhs_glitch.wav", l, r, peak=0.78)


def gen_bass_drop(out_dir: str) -> None:
    dur = 1.20
    n = int(dur * SR)
    l, r = [], []
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 28.0 + 57.0 * math.exp(-t / 0.28)
        phase += 2 * math.pi * freq / SR
        fade_in = min(1.0, t / 0.015)
        env = fade_in * math.exp(-t / 0.45)
        sub = math.sin(phase) + 0.18 * math.sin(phase * 2.0) * math.exp(-t / 0.22)
        val = math.tanh(sub * 1.2) * env
        l.append(val)
        r.append(val)
    write_stereo_wav(out_dir, "bass_drop.wav", l, r, peak=0.88)


def main() -> None:
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    default_out = os.path.join(repo_root, "assets", "sfx")
    public_sfx = os.path.join(repo_root, "video-editor", "public", "assets", "sfx")
    parser = argparse.ArgumentParser(description="Generate template WAV SFX pack")
    parser.add_argument(
        "--out-dir",
        default=None,
        help="Destination directory for generated WAV SFX files (defaults to assets/sfx + public/assets/sfx)",
    )
    args = parser.parse_args()
    target_dir = os.path.abspath(args.out_dir) if args.out_dir else default_out
    os.makedirs(target_dir, exist_ok=True)
    gen_shutter_snap(target_dir)
    gen_whoosh_fast(target_dir)
    gen_punch_hit(target_dir)
    gen_vhs_glitch(target_dir)
    gen_bass_drop(target_dir)

    if args.out_dir is None and os.path.isdir(os.path.join(repo_root, "video-editor")):
        os.makedirs(public_sfx, exist_ok=True)
        for fname in os.listdir(target_dir):
            if fname.endswith(".wav"):
                with open(os.path.join(target_dir, fname), "rb") as src_f, open(
                    os.path.join(public_sfx, fname), "wb"
                ) as dst_f:
                    dst_f.write(src_f.read())
        print(f"Synced SFX pack -> {public_sfx}")


if __name__ == "__main__":
    main()
