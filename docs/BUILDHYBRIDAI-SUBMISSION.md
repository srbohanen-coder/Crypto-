# #BuildHybridAI 2026 — submission draft

> **⚠️ LAPSED — DO NOT SUBMIT.** The #BuildHybridAI 2026 deadline was
> November 30, 2026, 5:00 PM ET, and it passed with no submission
> confirmation on file. This draft is kept as a record and as source
> material for the still-open Build with AI by XR Bootcamp entry (due
> Feb 1, 2027 — see `docs/BUILD-WITH-AI-XR-SUBMISSION.md`). Do not
> present it as a submittable entry. Sidney submits on Devpost himself;
> no agent submits on his behalf.

## Demo video

**https://www.youtube.com/shorts/RSJktyRcbdg** — "Virtual Crypto Slots:
Every Spin You Can Verify | Built with Kiro" (82.7 seconds, vertical,
captions burned in). Recorded by Sidney and assembled Dec 4, 2026;
uploaded Unlisted to @GoodLyfeConsultingRSB. It shows one full
provably-fair spin, the Ask Mara segment (the "Answered on-device / in
the cloud" badge visible), the collectibles economy, the fast-forward
week of trading, the Kiro spec/tests segment, and the play-tokens-only
close.

**Repo:** https://github.com/RossyBohanen/Crypto- (public once Sidney
pushes — the work is still uncommitted in the local clone; see
`docs/BUILD-STATUS.md`).

## Project

**Virtual Crypto Slots** — a playable B2B slot-engine demo with an AI merchant.
Public repo: https://github.com/RossyBohanen/Crypto- (MIT). Web (Chrome).

## What it is

A playable 3-reel slot game where the economy is the gameplay: provably fair
spins (commit-reveal in the demo, Chainlink VRF in production), an NPC
merchant (Mara) with her own wallet and dynamic prices, collectible rewards
(~1% drop, guaranteed on a jackpot), and a published payout table (RTP
96.30%). Play tokens ("CHIPS") only — no real money, no real-money gambling,
no licence claim. The engine is EVM-first, targeting Aurora (EVM on NEAR).

## What is new for this hackathon

Mara is now an AI merchant, built with **Firebase AI Logic hybrid inference**:

- The player asks Mara questions about her prices, stock, and collectibles
  ("Why is the Golden Reel so cheap right now?").
- The app calls `getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE })`
  — Gemini Nano runs on-device in Chrome when available, and the SDK falls
  back to a cloud-hosted Gemini model otherwise.
- Every question is a single-turn `generateContent()` call with the live game
  state in the prompt, so Mara's answers are grounded in real prices, stock,
  and recent spins — never invented.
- The UI shows which path actually ran ("Answered on-device" / "Answered in
  the cloud"), so the hybrid behaviour is visible, not claimed.
- Without a Firebase config the feature degrades gracefully: Mara says her
  AI brain is not connected and her rule-based pricing still applies.

Built during the competition window (Nov 11–30, 2026): `app/ai-merchant.js`,
`app/firebase-config.js`, the "Ask Mara" UI in `app/index.html` / `app/app.js`,
and `docs/HYBRID-AI.md`. The slot engine, fairness model, and Mara's
rule-based economy predate this hackathon and are the disclosed baseline
(see README "What is new for this hackathon").

## Built with

Firebase AI Logic (hybrid inference), Gemini Nano (on-device), Gemini
(cloud), JavaScript, HTML5. No build step.

## Try it

1. `npm run serve` (or `python3 -m http.server 8000`) from the repo root.
2. Open `http://localhost:8000/app/` in Chrome (v139+ for on-device).
3. Spin a few times, then ask Mara a question in the market section.
4. Add a Firebase config in `app/firebase-config.js` to enable the AI
   (see `docs/HYBRID-AI.md`); without it, the demo still runs and Mara
   answers with her rule-based pricing note.

## Demo video

The video is done and live — see the "Demo video" section at the top of
this file: https://www.youtube.com/shorts/RSJktyRcbdg (82.7 seconds,
Unlisted). The original plan (`docs/DEMO-VIDEO-PLAN.md`, recording setup
in `docs/DEMO-RECORDING-SETUP.md`) was followed for the recording.

## Compliance

This demo is not a casino, not a token sale, and not legal advice. The engine
is not a licence — operators need their own gambling licence, KYC/AML,
responsible-gambling hooks, and geo-blocking. No native token at launch;
CHIPS cannot be bought, sold, or cashed out.
