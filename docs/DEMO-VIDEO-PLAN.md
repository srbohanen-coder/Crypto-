# Demo video plan — one video for both entries

Serves **#BuildHybridAI 2026** (submit by Mon Nov 30, 2026, 5:00 PM ET) and
**Kiroween 2026** (submit by Fri Dec 4, 2026, 2:00 PM PT). Same app, one
recording, under 3 minutes. Sidney records and posts it himself; Muse does
not record or post on his behalf.

Builds on the NEAR-era storyboard in `docs/DEMO-SCRIPT.md` (60–90 seconds),
extended here with the Ask Mara hybrid-AI merchant and the Kiro build story.

## The video (under 3 minutes, screen recording)

### 0:00–0:15 — the hook
"Every crypto casino rebuilds the same hard parts — randomness, payouts,
bankroll. Players don't trust black-box outcomes." Show the app landing,
balance 1,000 CHIPS.

### 0:15–0:50 — one full spin
Bet 10, press SPIN, land a win. Show the payout crediting and the audit log
entry (commitment / reveal / hash). Say: "The bet locks before the reveal —
anyone can verify the spin."

### 0:50–1:30 — Ask Mara, the AI merchant (BuildHybridAI centerpiece)
Ask Mara a question, then show the screen's inference-source label — on-device
Gemini Nano when it runs locally, cloud Gemini when it falls back. Say out
loud which path ran. This is the hybrid-inference proof the judges look for.

### 1:30–2:00 — the economy
A collectible drops, open Mara's Market, sell a Cherry Charm to Mara, show her
price and reasoning tooltip. Say: "Collectibles are yours. Mara's prices move
with stock and demand." Press "Fast-forward a week of trading" and show the
log moving. Say: "A week of trading, in a minute — the economy evolves
without a dev patch."

### 2:00–2:20 — the Kiro angle
Quick shot of the spec and the test run — engine tests 7 of 7 passing — and
the hooks. Say: "Built with Kiro's specs, steering, and hooks."

### 2:20–2:45 — close
Play tokens only, no real money, no gambling licence needed. Repo link on
screen. "What would you change?"

## Per-entry notes

- **#BuildHybridAI:** the Ask Mara segment (0:50–1:30) is the entry's core —
  the inference-source label must be visible on screen. Needs Sidney's Firebase
  web config pasted into `app/firebase-config.js` first, and Chrome flag
  `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` enabled for the
  on-device path.
- **Kiroween:** the Kiro segment (2:00–2:20) is the entry's core — show the
  `.kiro/` steering, the Frankenstein spec, and the passing tests.
- **Both:** the repo must be public on GitHub before submitting either entry
  (push the uncommitted changes in this clone first).

## Recording tips

- Record at phone width first (mobile-first design), then desktop.
- Keep sound off or use the in-app sound toggle; do not add music with
  unclear licensing.
- Do not show any real wallet, seed phrase, private key, or mainnet funds.
  This demo uses play tokens ("CHIPS") only.
- If a segment does not work live (e.g. the on-device model is unavailable),
  show the fallback path honestly and say so — do not fake the label.
