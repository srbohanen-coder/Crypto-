---
inclusion: always
---

# Structure — Virtual Crypto Slots

## Layout

```
app/                  Playable HTML5 demo
  index.html          Demo page (reels, controls, Mara's Market, audit log)
  app.js              Demo logic (mirrors engine/slot-engine.js)
  styles.css          Demo styling (mobile-first)
contracts/            On-chain engine (demo / testnet only)
  SlotEngine.sol      Solidity 0.8.20, OpenZeppelin ReentrancyGuard
  README.md           Contract status, deploy steps, production gaps
engine/               Shared logic + tests (Node, no dependencies)
  slot-engine.js      Payout table, commit-reveal, RTP simulation
  slot-engine.test.js Unit tests (7 tests)
docs/                 Human- and judge-facing documentation
  FAIRNESS.md         How commit-reveal works; what production must do
  GAME-LOOP.md        Game loop: spin / session / economy
  DEMO-SCRIPT.md      Demo video storyboard (Sidney records it)
  SUBMISSION-CHECKLIST.md  NEAR Hackathon checklist (prior hackathon)
  KIROWEEEN-SUBMISSION.md  Kiroween 2026 Frankenstein submission draft
.kiro/                Kiro configuration (this directory)
  steering/           product.md, tech.md, structure.md (foundation)
  specs/frankenstein/ Kiroween Frankenstein spec (requirements, design, tasks)
  hooks/              Agent hooks (v1 JSON)
README.md             Project overview, payout math, compliance, layout
LICENSE               MIT
package.json          name, version, scripts (test / rtp / serve), engines
.gitignore
```

## Where things live

- **Payout math** lives in `engine/slot-engine.js` (`PAYOUTS`,
  `PAIR_PAYOUTS`, `COLLECTIBLES`, `NFT_DROP_RATE`, `MAX_BET`, `MIN_BET`,
  `BANKROLL_CAP`) and is mirrored in `contracts/SlotEngine.sol` and
  `app/app.js`. The payout table in `app/index.html` is display only.
- **Fairness** is documented in `docs/FAIRNESS.md` and implemented as
  commit-reveal in all three code locations.
- **Mara's economy** lives in `app/app.js` (`merchantPrice`,
  `renderMarket`, `sellCollectible`, `fastForward`). The contract holds
  only a collectible registry; the economy itself is a demo-app concern.
- **Submission material** lives in `docs/`; the Kiroween draft is
  `docs/KIROWEEEN-SUBMISSION.md`.

## Conventions

- Plain JavaScript, `'use strict'`, no framework, no build step.
- Comments cite their source (spec section, deck slide, or README).
- Suggestions that are not Sidney's decisions are labelled as
  suggestions and are never silently folded into the core engine.
- New features are separate, clearly labelled additions — they do not
  rewrite the core engine, payout table, or fairness model.
- File references in steering/docs are workspace-root-relative.
