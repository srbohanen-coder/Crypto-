# Design — Kiroween 2026 Frankenstein: Virtual Crypto Slots

## Overview

The Frankenstein build stitches three unlike technologies into one
playable app:

| Strand | Technology | Where it lives | Status |
|---|---|---|---|
| 1. EVM slot engine | Solidity 0.8.20, OpenZeppelin ReentrancyGuard, Aurora (EVM on NEAR) | `contracts/SlotEngine.sol` | Exists; not deployed, not audited |
| 2. HTML5 web demo | Plain HTML/CSS/JS, no build step, no framework | `app/` | Exists; playable |
| 3. AI merchant | Generated reasoning/commentary from live game state | `app/ai-merchant.js` (Firebase AI Logic) | Built Nov 22, 2026; Kiro agent verifies and integrates it |

The stitch is the point: one app, one session, one economy. The player
spins on the EVM engine's rules, the web demo renders it with no install,
and Mara the merchant explains herself in words generated from the live
market — not a fixed tooltip.

## Architecture

```
                    ┌─────────────────────────────┐
                    │  app/index.html (one page)  │
                    │  reels · payouts · market   │
                    │  audit log · verify button  │
                    └──────┬──────────────┬───────┘
                           │              │
              ┌────────────┴───┐  ┌───────┴────────────┐
              │  app/app.js    │  │  app/ai-merchant.js│
              │  spin / payout │  │  AI merchant:      │
              │  commit-reveal │  │  reasoning +       │
              │  inventory     │  │  commentary from   │
              │  Mara pricing  │  │  live game state   │
              └───────┬────────┘  └───────┬────────────┘
                      │                   │ falls back to
                      │ mirrors           │ deterministic tooltip
              ┌───────┴────────┐          │ when AI unavailable
              │ engine/        │          │
              │ slot-engine.js │          │
              │ payout table · │          │
              │ commit-reveal ·│          │
              │ RTP simulation │          │
              └───────┬────────┘          │
                      │ mirrors           │
              ┌───────┴────────┐          │
              │ contracts/     │          │
              │ SlotEngine.sol │          │
              │ placeBet ·     │          │
              │ resolveSpin ·  │          │
              │ pull payouts   │          │
              └────────────────┘          │
```

### How the strands join

- **Engine ↔ contract:** `engine/slot-engine.js` and
  `contracts/SlotEngine.sol` implement the same payout table, the same
  commit-reveal flow, and the same bet/bankroll bounds. Either can be
  read as the specification of the other. Neither is changed by the
  Frankenstein work except through the payout-integrity checks
  (Requirement 4).
- **App ↔ engine:** `app/app.js` mirrors the engine's spin logic in
  the browser (Web Crypto instead of `node:crypto`). The demo is the
  engine with a face.
- **AI merchant ↔ app:** the new merchant module reads live game state
  (Mara's stock, recent sales, player balance and inventory) and
  produces Mara's reasoning and market commentary. It writes words
  only — it never sets a price, never moves CHIPS, never touches the
  payout table or the randomness flow. When the AI path is unavailable,
  the app falls back to the existing deterministic tooltip reasoning
  (`merchantPrice` in `app/app.js`), so the demo stays keyless and
  offline-capable.

## Components

### 1. `.kiro/` adoption (Requirement 1)

- `.kiro/steering/product.md`, `tech.md`, `structure.md` — foundation
  files, `inclusion: always`.
- `.kiro/specs/frankenstein/` — this spec.
- `.kiro/hooks/run-engine-tests-on-save.json` — v1 hook: run
  `npm test` on save of `engine/*.js`, and `npm run rtp` on save of
  `engine/slot-engine.js`.

### 2. AI merchant module (Requirement 3)

- Existing module `app/ai-merchant.js` (added Nov 22, 2026, for
  #BuildHybridAI): Firebase AI Logic hybrid inference — Gemini Nano
  on-device in Chrome when available, cloud Gemini otherwise — one
  single-turn `generateContent()` call per question, grounded in the
  live game state. Config lives in `app/firebase-config.js` and is
  optional; without it the module reports unavailable and the demo
  falls back to the deterministic reasoning string unchanged. The Kiro
  agent's job is to verify this module against Requirement 3, wire it
  cleanly to the market UI, and record the model/runtime choice in the
  module header — not to rebuild it under a new name.
- Input: a state snapshot — Mara's stock and recent sales per item,
  the player's balance and inventory, the last spin outcome.
- Output: a short reasoning string for a price and a short market
  comment (one or two sentences each), rendered where the tooltip
  reasoning appears today.
- Fallback: if the AI path is unavailable, render the existing
  deterministic reasoning string unchanged.
- The module header must record the model/runtime choice and the
  fallback behaviour. The demo must stay keyless and offline-capable,
  and the AI path must remain optional and clearly labelled.

### 3. Submission draft (Requirement 6)

- `docs/KIROWEEEN-SUBMISSION.md` — Frankenstein category, what the app
  is, what Kiro was used for, what was built in the Oct 30–Dec 4, 2026
  window, demo instructions, compliance lines, and a status section
  marking what remains before submission (demo video, Devpost submit).

## Constraints

- **No payout or randomness changes.** The payout table (777×90,
  💎×40, ⭐×22, 🔔×14, 🍋×7, 🍒×5, pairs ×1), RTP 96.30%, commit-reveal
  flow, and bet/bankroll bounds (1–100 CHIPS, cap 100,000) are fixed.
  Any change must pass `npm test` and `npm run rtp`.
- **No new dependencies in the demo app.** It runs with no install.
- **No secrets, keys, seed phrases, or mainnet configuration.**
- **No deployment, no audit claim, no licence claim.** The contract is
  not deployed and not audited; the demo is play tokens only.
- **No invented facts** about Sidney, funding, team, licence, or any
  chain beyond Aurora/EVM-first.

## Risks

- **Kiroween "new project" rule.** The engine/demo/contract code was
  written November 5–6, 2026, inside the submission window; the
  Kiroween work is the Kiro-driven build on top of it. The submission
  draft discloses this and the pre-window deck/guide baseline, exactly
  as the NEAR README did. If the organisers read "new project" more
  strictly, the entry is at their discretion.
- **AI merchant model choice — decided.** The module uses Firebase AI
  Logic hybrid inference with an optional Firebase config; no key or
  network service is required to run the demo, and the deterministic
  tooltip is the fallback. The module must never depend on the AI path
  to render prices.
- **Gambling framing.** The project is a slot machine. The entry is
  framed as a B2B engine demo with play tokens only, never real-money
  play. The submission draft carries the compliance lines verbatim.

## Out of scope

- Mainnet or testnet deployment of the contract.
- Chainlink VRF integration (production step, not a hackathon step).
- Independent audit, multisig treasury, cold storage.
- Real wallet integration (NEAR Wallet Selector / social login).
- Any new chain beyond Aurora/EVM-first.
- Funding ask, team, licence, or compliance-lead statements.
