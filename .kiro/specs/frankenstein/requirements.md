# Requirements — Kiroween 2026 Frankenstein: Virtual Crypto Slots

Kiroween 2026, category **Frankenstein**: "Stitch together a chimera of
technologies into one app." Submission period: October 30 – December 4,
2026. Only new projects built during the period are eligible, and the
project must use Kiro (IDE, CLI, Web, and/or Kiro Crew) with a `/.kiro`
directory at the repo root.

The three strands being stitched:

1. **EVM slot engine** — `contracts/SlotEngine.sol` (Solidity 0.8.20,
   OpenZeppelin ReentrancyGuard, Aurora/EVM-first).
2. **HTML5 web demo** — `app/` (no build step, no framework, no install).
3. **AI merchant** — Mara, the NPC merchant, gains reasoning and
   commentary generated from live game state instead of only a fixed
   template (new work for this build; see Requirement 3).

Baseline disclosure: the B2B engine existed before as a design guide and
a 10-slide deck — no code. The engine/demo/contract code in this repo was
written November 5–6, 2026, inside the Kiroween window. The Kiroween work
is the Kiro-driven Frankenstein build on top of it: adopting Kiro
(`.kiro/`), stitching the three strands into one app, and adding the AI
merchant. Nothing in this spec claims the pre-window deck or guide as
Kiroween work.

## Requirements

### Requirement 1: Kiro adoption

**User Story:** As the builder, I want the repo to carry Kiro's own
configuration, so a Kiro agent works from the project's documented rules
and the Kiroween entry can show Kiro usage.

#### Acceptance Criteria

1. WHEN a Kiro agent works in this repo, THE repo SHALL provide
   `.kiro/steering/product.md`, `.kiro/steering/tech.md`, and
   `.kiro/steering/structure.md` describing the product, stack, and
   layout, so the agent does not have to re-derive them.
2. WHEN a Kiro agent works in this repo, THE repo SHALL provide
   `.kiro/specs/frankenstein/` with `requirements.md`, `design.md`, and
   `tasks.md`, so the build is executed as a spec, not as ad-hoc edits.
3. WHEN a Kiro agent saves a file under `engine/`, THE repo SHALL run
   the engine tests automatically via a `.kiro/hooks/` hook, so payout
   or randomness regressions are caught at save time.
4. WHEN the repo is inspected, THE `.kiro` directory SHALL be present at
   the repo root, so the Kiroween entry meets the `/.kiro` requirement.

### Requirement 2: Frankenstein stitch — one app, three strands

**User Story:** As a judge, I want one working app that shows three
unlike technologies joined together, so the Frankenstein framing is
visible in the demo, not only in the write-up.

#### Acceptance Criteria

1. WHEN the demo runs, THE app SHALL present the EVM engine rules
   (payout table, commit-reveal fairness, audit log) and the HTML5 demo
   and the AI merchant as a single experience, with no separate pages
   or separate builds.
2. WHEN a player spins, THE spin SHALL resolve through the same payout
   table and commit-reveal flow defined in `engine/slot-engine.js` and
   mirrored in `contracts/SlotEngine.sol`, so the demo and the contract
   are one engine, not two.
3. WHEN a player sells a collectible, THE sale SHALL go through Mara's
   Market in the same app session, so the economy is part of the game,
   not an add-on screen.
4. WHEN the demo is served, THE demo SHALL start with no install, no
   account, and no keys (`python3 -m http.server 8000` or `npm run
   serve`, open `http://localhost:8000/app/`).

### Requirement 3: AI merchant — Mara reasons out loud

**User Story:** As a player, I want Mara to explain her prices and react
to the market in her own words, so the merchant feels like a character
rather than a price table.

#### Acceptance Criteria

1. WHEN Mara prices an item, THE merchant feature SHALL generate her
   reasoning and market commentary from live game state (her stock,
   recent sales of that item, the player's balance and inventory),
   instead of only the fixed template tooltip.
2. WHEN the AI path is unavailable, THE app SHALL fall back to the
   existing deterministic tooltip reasoning, so the demo still works
   keyless and offline.
3. WHEN the AI merchant is added, THE merchant feature SHALL NOT change
   the payout table, the randomness flow, the bet/bankroll bounds, or
   any price the player is actually paid — it changes only the words
   around the price.
4. WHEN the AI merchant is implemented, THE implementation SHALL be a
   separate, clearly labelled module (not a silent rewrite of the core
   engine), and its model/runtime choice SHALL be recorded in the
   module header and in `docs/KIROWEEEN-SUBMISSION.md`.

### Requirement 4: Payout integrity — the stitch must not move the math

**User Story:** As a judge, I want the payout math unchanged by the
Frankenstein work, so the demo stays provably fair and verifiable.

#### Acceptance Criteria

1. WHEN any Frankenstein change touches payout or randomness code, THE
   engine tests SHALL still pass (`npm test`, 7 tests).
2. WHEN any Frankenstein change is made, THE simulated RTP SHALL remain
   ≈96.30% (`npm run rtp`).
3. WHEN a spin is verified in the app, THE verification SHALL still
   report "✓ Verified — reveal matches commitment and hash matches
   outcome." for a valid spin.

### Requirement 5: Compliance — play tokens only, everywhere

**User Story:** As the builder, I want the compliance lines to survive
the Frankenstein build untouched, so the entry never reads as a casino,
a token sale, or a licence claim.

#### Acceptance Criteria

1. WHEN the app runs, THE demo SHALL use play tokens (CHIPS) only, with
   no real-money play, no cash-out, no token sale, and no licence claim.
2. WHEN the app or any submission document is written, THE compliance
   wording SHALL stay visible (app footer, README, submission draft)
   and SHALL NOT be softened or removed.
3. WHEN a new feature is added, THE feature SHALL NOT introduce a real
   wallet, a seed phrase, a private key, mainnet funds, or a deployment
   step.

### Requirement 6: Demoability — a judge can run it in a minute

**User Story:** As a judge, I want to run the demo and see the
Frankenstein stitch without setup, so I can score it from the app
itself.

#### Acceptance Criteria

1. WHEN a judge opens the demo, THE judge SHALL see the reels, the
   payout table, Mara's Market, and the audit log on one page.
2. WHEN a judge presses SPIN with the default 10-CHIP bet, THE judge
   SHALL see the reels resolve, the payout credit, and the audit log
   gain a verifiable record.
3. WHEN a judge presses "Verify last spin", THE judge SHALL see the
   verification result for that spin.
4. WHEN a judge presses "Fast-forward a week of trading", THE judge
   SHALL see a 7-day log of NPC trades and Mara's prices move.
