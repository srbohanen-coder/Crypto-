# Virtual Crypto Slots — Assembled Video Notes

Built Dec 4, 2026, evening, from Sidney's six uploaded talking-head parts plus the saved media assets.

## Output
- `Virtual-Crypto-Slots-Assembled.mp4` — 1080x1920 vertical, 30 fps, H.264 + AAC, **82.7 seconds** (under the 3:00 limit, target was 2:45). Captions burned in from the practice script.
- `captions.ass` — caption file used (PlayRes 1080x1920). `captions.srt` was the first attempt; its text rendered far too large (libass default PlayRes scaling) and was replaced.
- `transcripts/` — per-part Whisper tiny transcripts (rough; used only to identify which beat each part covers).

## Order (transcripts confirm this, NOT upload order)
| # | Time | File | Beat |
|---|------|------|------|
| 0 | 0:00–0:05 | 01-opening-phone-poster.jpg | Opening poster |
| 1 | 0:05–0:10 | 02-frankenstein-intro.mp4 | Frankenstein intro |
| 2 | 0:10–0:26 | 08-part-b.mp4 | Hook |
| 3 | 0:26–0:36 | 07-part-a.mp4 | Ask Mara |
| 4 | 0:36–0:47 | 09-part-c.mp4 | Economy |
| 5 | 0:47–0:58 | 10-part-d.mp4 | Fast-forward |
| 6 | 0:58–1:06 | 11-part-e.mp4 | Kiro angle |
| 7 | 1:06–1:18 | 12-part-f.mp4 | Close |
| 8 | 1:18–1:23 | 06-closing-jackpot.mp4 | Jackpot close |

Note: parts a and b are swapped relative to upload order — b is the hook, a is the Mara beat.

## Missing
- The "one full spin" beat (0:30–0:50 in the script, "The bet locks before the reveal") has no footage — no screen recording of a spin was supplied, and no part covers that line. The assembled video jumps from the hook straight to the Mara beat.
- No app screen recording at all in this assembly — it is poster + intro + Sidney's six parts + jackpot close only.

## Source facts
- The six parts are 1920x1080 files with -90° rotation metadata; ffmpeg applies it, so they are upright 1080x1920 portrait. Do not rotate them again.
- Captions follow the practice-script lines, not the raw Whisper output (the tiny model garbled words, e.g. "Zimana", "Remedinous payouts", "death patch").
- The Kiroween 5:00 PM ET Dec 4 deadline passed while the parts were coming in; this video is ready for YouTube upload and the Feb 1, 2027 Build with AI by XR Bootcamp entry.

## Update — spin added Dec 4, ~5:35 PM ET
- Sidney sent the spin as 13-spin.mp4. It is byte-identical to 06-closing-jackpot.mp4 (same md5) — the same 5.04s Frankenstein reels → BIG WIN → JACKPOT animation, video-only, no audio.
- Assembly v3 uses only its first 2.9s (reels → BIG WIN, cut before the JACKPOT burst) as the spin section between the hook and the Mara beat, so the JACKPOT payoff stays unique to the ending. Total now **85.6 seconds**.
- Spin caption is the scripted line ("The bet locks before the reveal — anyone can verify the spin.") — no spoken line exists for that beat.
- Captions now live in captions2.ass (v3); captions.ass was v2.

## Update — real spin added Dec 4, ~5:38 PM ET (v4)
- Sidney sent the real spin as 14-spin.mp4. It is byte-identical to 02-frankenstein-intro.mp4 (same md5) — the "Frankek" machine, reels spinning, Frankenstein face landing.
- v4 splits that one clip so no frame repeats: intro uses 0–2.0s (machine + reels starting), spin uses 2.0–5.04s (reels blurring to the Frankenstein landing). The 13-spin jackpot trim from v3 is no longer used; the jackpot clip now appears only at the end.
- Total back to **82.7 seconds**. Captions in captions3.ass (v4). Order: poster → intro (2s) → hook → spin → Mara → economy → fast-forward → Kiro → close → jackpot.
