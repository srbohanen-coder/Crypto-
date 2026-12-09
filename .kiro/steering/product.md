---
inclusion: always
---

# Product — Virtual Crypto Slots

## What it is

Virtual Crypto Slots is a playable demo of a **B2B virtual slot engine** for
licensed operators. The pitch, from the README: every crypto casino team
rebuilds the same hard parts — secure randomness, bet settlement, payout
logic, bankroll protection, and NFT minting. This engine solves those parts
once — provably fair spins, automated payouts, and collectible rewards —
so an operator does not rebuild them.

The demo is a 3-reel slot game where the economy is the gameplay:

- **Spin:** pick a bet (1–100 CHIPS), press SPIN. Wins pay from a published
  payout table. Analytic RTP is **96.30%** (208/216).
- **Provably fair:** every spin is commit-reveal in the demo (production:
  Chainlink VRF with proof verified on-chain). Anyone can verify a spin
  from the audit log.
- **Own what you win:** rare spins drop a collectible (Golden Reel,
  Lucky Bell, Cherry Charm, Star Token — ~1% per spin, plus a guaranteed
  Golden Reel on a jackpot). Collectibles live in the player's inventory.
- **A real economy:** Mara is an NPC merchant with her own wallet and
  inventory. She sets prices from stock and recent demand — flood her
  with an item and it gets cheap. **Fast-forward a week** simulates 7 days
  of NPC trading in a minute.

## Who it serves

- **Licensed operators** (the B2B customer): the engine is the product
  they would license and run. The demo shows them the engine working.
- **Players** (in the demo): anyone who opens the demo and spins with
  play tokens.
- **Hackathon judges:** the demo must run with no install, no account,
  and no keys, and must show its workings (audit log, payout table, docs).

## Positioning and limits — do not blur these

- The engine is **EVM-first** and targets **Aurora (EVM on NEAR)**.
  Collectibles follow the **NEP-245** multi-token pattern.
- This demo is **not a casino, not a token sale, and not legal advice.**
- The engine is **NOT a licence.** Operators still need their own
  gambling licence, KYC/AML, responsible-gambling hooks, and geo-blocking.
- **CHIPS are play tokens only.** They cannot be bought, sold, or cashed
  out. There is no ICO, no profit-share, and no promise of financial return.
- **No real-money play in this demo.** No mainnet deployment, no mainnet
  funds. Production requires a VRF integration, an independent audit,
  and gambling counsel before launch.
- Funding ask, first chain beyond Aurora-for-this-demo, team, and
  compliance lead are **not stated** anywhere in this repo — they are
  blanks for Sidney Bohanen (Good Lyfe Consulting, Farmington Hills,
  Michigan) to fill, never invented figures.

## Sources of truth

- Spec: "Building a Crypto-Powered Slot Machine (2025 Edition).pdf"
  (local copy `~/workspace/crypto-slot-machine.pdf`).
- B2B deck: `~/workspace/your_files/Crypto-Slot-Machine-B2B-Lead-Deck.md`
  (Version B lead: B2B virtual-machine slot engine, EVM-first).
- Do not invent product facts beyond those two sources plus this repo.
