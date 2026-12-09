# Kiroween 2026 Submission Draft — Virtual Crypto Slots

> **⚠️ LAPSED — DO NOT SUBMIT.** The Kiroween 2026 deadline was Friday,
> December 4, 2026, 5:00 PM ET, and it passed before this entry was
> submitted. This draft is kept as a record and as source material for
> the still-open Build with AI by XR Bootcamp entry (due Feb 1, 2027 —
> see `docs/BUILD-WITH-AI-XR-SUBMISSION.md`). Do not present it as a
> submittable entry.
>
> Original draft note: Sidney submits on Devpost himself; no agent
> submits on his behalf.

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

**Repo:** https://github.com/RossyBohanen/Crypto- (public once Sidney
pushes — the Kiroween work is still uncommitted in the local clone;
see `docs/BUILD-STATUS.md`).

**Live demo:** the Dec 11 preview link in the video description has
expired. Run it locally: `npm run serve`, open
`http://localhost:8000/app/` — no install, no account, no keys.

## Category

**Frankenstein** — "Stitch together a chimera of technologies into one
app."

## Project

**Virtual Crypto Slots** — a playable demo of a B2B virtual slot engine
for licensed operators, by Sidney Bohanen, Good Lyfe Consulting,
Farmington Hills, Michigan. Solo builder.

Every crypto casino team rebuilds the same hard parts: secure randomness,
bet settlement, payout logic, bankroll protection, and NFT minting.
Players don't trust black-box outcomes. Virtual Crypto Slots is the B2B
slot engine that solves those parts once — provably fair spins, automated
payouts, and collectible rewards — for licensed operators. This entry is
a playable demo of that engine.

## The Frankenstein stitch — three unlike technologies, one app

1. **EVM slot engine** — `contracts/SlotEngine.sol`, Solidity 0.8.20
   with OpenZeppelin ReentrancyGuard, EVM-first, targeting Aurora (EVM
   on NEAR). Place a bet, lock a commitment, resolve with commit-reveal,
   pull payouts (never push), capped bankroll, payout table changeable
   only within capped bounds and never mid-spin.
2. **HTML5 web demo** — `app/`, plain HTML/CSS/JavaScript, no build
   step, no framework, no install. The demo mirrors the engine in the
   browser: same payout table, same commit-reveal, same bet and
   bankroll bounds.
3. **AI merchant** — Mara, the NPC merchant, gains reasoning and market
   commentary generated from live game state (her stock, recent sales,
   the player's balance and inventory) instead of only a fixed template
   tooltip. When the AI path is unavailable, the demo falls back to the
   existing deterministic reasoning, so it stays keyless and
   offline-capable. The merchant changes words only — never prices,
   never CHIPS, never the payout table or randomness.

One app, one session, one economy: spin on the EVM engine's rules, watch
it render with no install, and hear Mara explain herself.

## What Kiro was used for

- **Steering:** `.kiro/steering/product.md`, `tech.md`, and
  `structure.md` (foundation files, always included) carry the product,
  stack, and layout, so the Kiro agent works from the project's own
  documented rules.
- **Spec-driven build:** `.kiro/specs/frankenstein/` holds
  `requirements.md` (EARS-style), `design.md`, and `tasks.md`. The
  Frankenstein build was executed as a spec: small, checkable tasks a
  Kiro agent runs, each tied to a requirement.
- **Hooks:** `.kiro/hooks/run-engine-tests-on-save.json` (v1 format)
  runs `npm test` whenever the agent saves a file under `engine/`, and
  `npm run rtp` when `engine/slot-engine.js` is saved — so payout or
  randomness regressions are caught at save time.

## What was built during the October 30 – December 4, 2026 window

- The engine, demo, and contract code in this repo was written
  November 5–6, 2026, inside the window: the playable HTML5 demo, the
  Solidity contract, the payout math (RTP 96.30% analytic), the
  commit-reveal fairness flow, the NPC merchant economy, and the tests.
- The Kiroween work on top of it: adopting Kiro (`.kiro/` steering,
  spec, and hooks), stitching the three strands into one app, and
  adding the AI merchant feature.
- Baseline disclosure: the B2B engine existed before the window as a
  design guide ("Building a Crypto-Powered Slot Machine (2025 Edition)")
  and a 10-slide B2B deck — no code. The deck and guide are the
  disclosed baseline, not Kiroween work.

## Demo instructions (for judges — no install, no account, no keys)

```sh
# From the repo root:
npm run serve
# — or: python3 -m http.server 8000
# Open http://localhost:8000/app/ in a browser.
```

- **Do:** press SPIN with the default 10-CHIP bet.
  **See:** reels spin, a win (or loss) credits, and the audit log gains
  a verifiable record (commitment / reveal / hash).
- **Do:** press **Verify last spin**.
  **See:** "✓ Verified — reveal matches commitment and hash matches
  outcome."
- **Do:** keep spinning until a collectible drops (~1% per spin, plus a
  guaranteed Golden Reel on a jackpot), then sell it to Mara.
  **See:** your balance rises by Mara's price, her price for that item
  falls 10% on the next sale, and her reasoning is shown — now in her
  own generated words.
- **Do:** press **Fast-forward a week of trading**.
  **See:** a 7-day log of NPC trades with Mara, and her prices and
  stock move.
- **Do:** run the engine tests and RTP simulation.
  **See:** `npm test` (7 tests, all passing) and `npm run rtp`
  (simulated RTP ≈ 96.3%).

## Payout math

3 reels × 6 symbols = 216 equally likely outcomes. 777×90, 💎×40, ⭐×22,
🔔×14, 🍋×7, 🍒×5, exactly two 7s ×1, exactly two 💎 ×1. Total payout
units per 216 spins (bet 1): 178 + 15 + 15 = 208. **RTP = 208/216 =
96.30%.** Collectibles have no cash value in the demo, so they do not
push effective RTP over 100%.

## Compliance — read this before anything else

- **This demo is not a casino, not a token sale, and not legal advice.**
- **The engine is NOT a licence.** Operators still need their own
  gambling licence, KYC/AML, responsible-gambling hooks, and
  geo-blocking. The engine does not make an unlicensed operator licensed.
- **No native token at launch.** CHIPS are play tokens only: they cannot
  be bought, sold, or cashed out. There is no ICO, no profit-share, and
  no promise of financial return.
- **No real-money play in this demo.** No mainnet deployment, no mainnet
  funds. Production requires a VRF integration, an independent audit,
  and gambling counsel before launch.
- Funding ask, first chain beyond Aurora-for-this-demo, team, and
  compliance lead are **not stated here** — they are blanks for Sidney
  to fill, not invented figures.

## Status — what remains before submission

- [x] `.kiro/` steering, Frankenstein spec, and engine-test hook created
- [x] Submission draft written
- [x] AI merchant module implemented and wired into the demo
      (spec tasks 5–6). Model/runtime choice: Firebase AI Logic hybrid
      inference (`app/ai-merchant.js`, `app/firebase-config.js`) — Gemini
      Nano on-device in Chrome when available, cloud Gemini otherwise,
      one single-turn `generateContent()` call per question, grounded in
      live game state; Firebase config optional, deterministic tooltip
      is the fallback. See `docs/HYBRID-AI.md`.
- [x] Payout integrity re-verified after the stitch (`npm test` 7/7,
      `npm run rtp` 0.9176 on a 20,000-spin run — analytic 96.30%,
      inside the test's 0.88–1.04 band)
- [x] Demo video recorded by Sidney and assembled by Muse (Dec 4, 2026, 1:23, vertical, captions on) and uploaded to YouTube as Unlisted on @GoodLyfeConsultingRSB: https://www.youtube.com/shorts/RSJktyRcbdg — plan in `docs/DEMO-VIDEO-PLAN.md`; recording setup in `docs/DEMO-RECORDING-SETUP.md`. Kiroween Devpost deadline (Dec 4, 5:00 PM ET) passed before submission; the video now serves the Feb 1, 2027 Build with AI by XR Bootcamp entry.
- [x] Repo checked for keys/secrets; `.kiro` present at repo root;
      repo public
- [ ] **LAPSED — deadline passed Dec 4, 2026, 5:00 PM ET, not
      submitted.** Do not submit. The video and this draft now serve
      the XR Bootcamp entry (see `docs/BUILD-WITH-AI-XR-SUBMISSION.md`),
      subject to the PICO gambling-content flag there.
