# 9:16 Documentary Shorts Template (Remotion + FFmpeg + Antigravity Skills)

Reusable template สำหรับสร้างคลิปสารคดีสั้นแนวตั้ง `1080×1920 (30fps)` ด้วย **Remotion + FFmpeg** พร้อมชุด **Antigravity Workspace Rules & Skills** เอาขึ้น Git และโคลนไปเริ่มตอนใหม่ได้ทันที

## สิ่งที่มีอยู่ใน Repo นี้
- **Visual Engine (`video-editor/src/components/`)**:
  - `MediaScene.tsx` — Full-Bleed, Diagonal Split-Screen, 7 Camera Motions (`crashZoom`, `whipZoom`, `kenBurnsIn`, `kenBurnsOut`, `panLeft`, `panRight`, `shake`), 5 Transitions (`none`, `flash`, `sliceWipe`, `vhsGlitch`, `memePop`), `outroCtaText`
  - `CrtOverlay.tsx` — สแกนไลน์ + RGB Split + กรอบทีวี/VCD ยุค 90 (`archive`, `play`, `memeGlitch`)
  - `NeonLowerThird.tsx` — ป้ายชื่อ Lower-Third แบบเด้งเข้า-ออกอัตโนมัติ
  - `TimelineBar.tsx` — แถบไทม์ไลน์รับ `milestones[]` แบบไดนามิก
  - `RetroFilmOverlay.tsx` — Vignette + Film Grain
- **Caption Engine (`video-editor/src/components/TikTokCaptions.tsx`)**:
  - อ่าน `captions.json` รองรับทั้ง `vo`, `interrupt`, และ `meme` เด้งกระแทกจอ (ฟอนต์ไทย `Kanit`)
- **4 Theme Presets (`video-editor/src/themes/index.ts`)**:
  - `retro-cafe-90s`, `true-crime-noir`, `nostalgia-2000s`, `clean-doc` (ปรับสีเพิ่มได้ผ่าน `themeOverrides`)
- **Base SFX Pack (`assets/sfx/` & `video-editor/public/assets/sfx/`)**:
  - `shutter_snap.wav`, `whoosh_fast.wav`, `punch_hit.wav`, `vhs_glitch.wav`, `bass_drop.wav`
- **Reusable CLI Scripts (`scripts/`)**:
  - `new_episode.py`, `build_master_audio.py`, `generate_captions.py`, `generate_sfx.py`, `sync_episode_to_public.py`
- **Antigravity Skills & Rules (`AGENTS.md`, `.agents/skills/`)**:
  - `shorts-doc-pipeline`, `shorts-doc-audio`, `shorts-doc-editor` (โหลดอัตโนมัติเมื่อเปิด repo นี้ใน Antigravity)

---

## Quick Start (ลองเปิดดู Demo ทันที)

```bash
cd video-editor
npm install
npm run dev
```
เปิดเบราว์เซอร์ที่ `http://localhost:3100` จะเจอ Composition `DocumentaryShort` พร้อมซีน Demo (ไม่ต้องโหลดสื่อเพิ่ม)

---

## วิธีสร้างตอนใหม่

1. **สร้างโฟลเดอร์ตอนใหม่:**
   ```bash
   python3 scripts/new_episode.py --slug 01-new-story --title "ชื่อเรื่อง" --theme true-crime-noir
   ```
2. **นำไฟล์เสียงและภาพ/วิดีโอมาใส่ใน `episodes/01-new-story/`** (`vo.wav`, `vo.srt`, `assets/`) แล้วตั้งค่า `audio_config.json`
3. **ประมวลผลเสียง `-16 LUFS` + ซับ + Sync เข้า Remotion:**
   ```bash
   python3 scripts/build_master_audio.py --episode-dir episodes/01-new-story
   python3 scripts/generate_captions.py \
     --sync episodes/01-new-story/timeline_sync.json \
     --out episodes/01-new-story/captions.json \
     --config episodes/01-new-story/audio_config.json
   python3 scripts/sync_episode_to_public.py --slug 01-new-story
   ```
4. **วางซีนใน `episodes/01-new-story/episode.json` แล้วพรีวิว / เรนเดอร์:**
   ```bash
   cd video-editor
   npm run dev
   npx remotion render src/index.ts DocumentaryShort ../out/01-new-story.mp4 --props=../episodes/01-new-story/episode.json
   ```
