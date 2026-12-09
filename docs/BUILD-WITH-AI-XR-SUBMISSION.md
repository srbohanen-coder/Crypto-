# Build with AI — PICO Space Program: Submission Draft — Virtual Crypto Slots

> **⚠️ NOT SUBMITTABLE UNLESS PICO GRANTS AN EXEMPTION — READ FIRST.**
>
> PICO's Content Guidelines ban apps that "promote gambling" — no
> exception for simulated, play-token, or no-cash-out gambling anywhere
> on the page (checked Dec 4, 2026). The Devpost Official Rules for this
> hackathon require entries to comply with the PICO Content Guidelines,
> so the ban reaches this submission. **This is a slot machine. On the
> rules as written, this entry is NOT viable.**
>
> An eligibility question was sent Dec 4, 2026, ~6:19 PM ET from
> sbohanen@gmail.com to hello@picospaceprogram.com (subject
> "Eligibility question — play-tokens-only slot machine demo", sent msg
> 1a2435ad8ed26cc5). **No reply is on file.** Do not submit this entry,
> do not create a PICO developer account, and do not join the PICO
> Developer Discord for it unless the organizers reply granting an
> exemption in writing. If they say no (or never reply), this entry is
> dead — the video, engine, and demo stand on their own for other uses.
>
> Sidney submits on Devpost himself; no agent submits on his behalf.

## Competition

**Build with AI — PICO Space Program** (XR Bootcamp), Devpost:
https://pico-space-program.devpost.com/
Submissions: Nov 18, 2026 – **Feb 1, 2027, 12:00 PM PT**. $50,000 cash
prizes; top prize $10,000 (Best Android Track Submission). 32 prizes.
Judging Feb 1–15, 2027; winners announced on or around Feb 25, 2027.

## Track and categories

- **Track: Android** (PICO Spatial SDK, Kotlin / Android Studio).
  No headset needed — build and test in the official PICO emulator.
- **Categories:** Best Android Track Submission; Best Use of Frontier
  Models (Mara's AI, powered by Gemini via Firebase AI Logic); Best Use
  of Agentic Workflow (built with the PICO CLI + an AI coding agent).
  Do not count on Best Mobile App Port — that category is for existing
  iOS/Android apps, and this is a web app being ported.

## Project

**Virtual Crypto Slots** — a playable B2B virtual slot engine for
licensed operators, by Sidney Bohanen, Good Lyfe Consulting, Farmington
Hills, Michigan. Solo builder.

Every crypto casino team rebuilds the same hard parts: secure randomness,
bet settlement, payout logic, bankroll protection, and NFT minting.
Players don't trust black-box outcomes. Virtual Crypto Slots is the B2B
slot engine that solves those parts once — provably fair spins, automated
payouts, and collectible rewards — for licensed operators.

**The port:** the web demo becomes a spatial app for the PICO Platform —
a 3D casino-floor style slot machine the player stands in front of, with
Mara the AI merchant as a spatial character/panel beside the machine.
The slot engine (`engine/slot-engine.js`: payout table, commit-reveal,
RTP 96.30%) is plain logic and ports cleanly; the AI merchant
(`app/ai-merchant.js`, Firebase AI Logic) becomes the "frontier model"
in the app. Existing apps are eligible: the port must be built after
Nov 18, 2026, and the submission explains what was ported or added.
Full port plan: `docs/XR-PORT-PLAN.md`.

## Demo video

**https://www.youtube.com/shorts/RSJktyRcbdg** — "Virtual Crypto Slots:
Every Spin You Can Verify | Built with Kiro" (82.7 seconds, vertical,
captions burned in). Recorded by Sidney and assembled Dec 4, 2026;
uploaded Unlisted to @GoodLyfeConsultingRSB.

What the video shows: the problem with black-box casinos; one full spin
where the bet locks before the reveal and the audit log proves it; Ask
Mara — the AI merchant answering on-device (Gemini Nano) or in the cloud
(Gemini), with the app showing where it ran; the collectibles economy;
fast-forwarding a week of trading; the Kiro spec/steering/hooks build;
play tokens only; the jackpot close.

⚠️ **Note for the judges:** this video shows the **web demo**, not the
PICO spatial port. The submission requires a video under 3 minutes
showing the app running on PICO or the official emulator — a new video
of the port must be recorded before submitting. This video is the demo
of the engine and economy being ported, not the port itself.

**Repo:** https://github.com/RossyBohanen/Crypto- (public once Sidney
pushes — the work is still uncommitted in the local clone; see
`docs/BUILD-STATUS.md`).

**Live web demo:** run locally — `npm run serve`, open
`http://localhost:8000/app/` — no install, no account, no keys. The
Dec 11 preview link in the video description has expired.

## What to submit (checklist)

1. Code repo on GitHub (public or private; if private, add
   `@picospaceprogram-judge` as a read-only collaborator), with source,
   assets, build/run instructions, and a license.
2. Installable APK as a repo release or download link (must stay
   available and unchanged until winners are announced).
3. Testing instructions for the judges.
4. Demo video under 3 minutes, public on YouTube, showing the app
   running on PICO or the official emulator. (The current video shows
   the web demo — record a new one of the port.)
5. Submission form: inspiration, how it was built (AI tools/models
   used), track and categories, future plans, and a summary of what
   was ported.
6. At least one public post about the project on X, LinkedIn,
   Instagram, TikTok, or YouTube between Nov 18, 2026 and Feb 1, 2027,
   tagging PICO and including **#PICOSpaceProgram** (link goes in the
   submission form).

## Sidney's setup steps (his signed-in steps — only if PICO grants the exemption)

1. Create a **PICO developer account** (required) at developer.picoxr.com.
2. Join the **PICO Developer Discord** (required by submission time).
3. Go to picospaceprogram.com, pick Android app, and follow the video to
   paste the setup prompt into your coding agent (Claude Code, Codex,
   Cursor, or Copilot) with the PICO CLI.

## Payout math (the engine being ported)

3 reels × 6 symbols = 216 equally likely outcomes. 777×90, 💎×40, ⭐×22,
🔔×14, 🍋×7, 🍒×5, exactly two 7s ×1, exactly two 💎 ×1. Total payout
units per 216 spins (bet 1): 178 + 15 + 15 = 208. **RTP = 208/216 =
96.30%.** Engine tests: 7/7 passing (`npm test`); RTP simulation
0.9659 on a 20,000-spin run Dec 8, 2026 — analytic 96.30%, inside the
test's 0.88–1.04 band. Collectibles have no cash value in the demo, so
they do not push effective RTP over 100%.

## Compliance

Play tokens only, no real money, no licence claim. The engine is not a
licence — operators need their own gambling licence, KYC/AML,
responsible-gambling hooks, and geo-blocking. No native token at launch;
CHIPS cannot be bought, sold, or cashed out. This demo is not a casino,
not a token sale, and not legal advice.

## Status

- [x] Web demo complete and verified Dec 8, 2026 (tests 7/7, Mara
      wired, no secrets — see `docs/BUILD-STATUS.md`)
- [x] Demo video of the web demo live on YouTube (Unlisted)
- [x] Eligibility question sent to PICO organizers Dec 4, 2026
- [ ] **Organizers' reply — NOT on file.** The entry cannot proceed
      without it.
- [ ] PICO developer account + Discord — DO NOT create until the
      exemption is granted
- [ ] Android port built (PICO Spatial SDK, Kotlin)
- [ ] Port video recorded (PICO/emulator, under 3 minutes, public)
- [ ] APK built and posted as a release/download link
- [ ] Public #PICOSpaceProgram post made
- [ ] Submitted on Devpost by Sidney before Feb 1, 2027, 12:00 PM PT
