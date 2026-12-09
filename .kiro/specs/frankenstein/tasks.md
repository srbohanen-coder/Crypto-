# Tasks — Kiroween 2026 Frankenstein: Virtual Crypto Slots

Kiroween 2026, category **Frankenstein**. Submission period: October 30 –
December 4, 2026. Deadline: Friday, December 4, 2026, 2:00 PM Pacific
Time. Each task is a small, checkable step a Kiro agent can execute.
Check a task off only when its check passes. Do not modify any existing
file except where a task explicitly says so; new code goes in new,
clearly labelled files.

- [x] 1. Verify the baseline before touching anything — DONE Nov 22, 2026
  - `npm test`: all 7 tests pass. `npm run rtp`: simulated RTP 0.9176
    on a 20,000-spin run (analytic 96.30%; the 90x jackpot makes
    per-spin variance high, so the test band is deliberately wide,
    0.88–1.04 — this run is inside it).
  - Demo served (`npm run serve`, `http://localhost:8000/app/`, HTTP
    200); spin/verify logic is covered by the two commit-reveal
    verification tests, which pass. The in-browser "Verify last spin"
    click is for Sidney's video run.
  - _Requirements: 4.1, 4.2, 4.3, 6.2, 6.3_

- [x] 2. Create the Kiro steering foundation files — DONE Nov 22, 2026
  - Create `.kiro/steering/product.md`, `.kiro/steering/tech.md`, and
    `.kiro/steering/structure.md` with `inclusion: always` frontmatter,
    describing the product, stack, and layout from the README and the
    codebase. No invented facts.
  - _Requirements: 1.1_

- [x] 3. Create the Frankenstein spec — DONE Nov 22, 2026
  - Create `.kiro/specs/frankenstein/requirements.md` (EARS),
    `design.md`, and this `tasks.md`.
  - _Requirements: 1.2_

- [x] 4. Create the engine-test hook — DONE Nov 22, 2026
  - Create `.kiro/hooks/run-engine-tests-on-save.json` in the v1 JSON
    format: on `PostFileSave` of `engine/*.js`, run `npm test`; on
    `PostFileSave` of `engine/slot-engine.js`, also run `npm run rtp`.
  - Verify the JSON parses (e.g. `node -e "JSON.parse(...)"` or
    `python3 -m json.tool`).
  - _Requirements: 1.3_

- [x] 5. Implement the AI merchant module (Mara speaks) — DONE Nov 22, 2026
  - The module already exists as `app/ai-merchant.js` (Firebase AI
    Logic hybrid inference; see `docs/HYBRID-AI.md`). It takes a state
    snapshot — Mara's stock and recent sales per item, the player's
    balance and inventory, the last spin outcome — and returns a short
    reasoning string for a price and a short market comment.
  - The module falls back to the existing deterministic tooltip
    reasoning when the AI path is unavailable, so the demo stays
    keyless and offline-capable. (Verified: without a Firebase config
    it reports unavailable and the demo keeps working.)
  - The module does not set prices, move CHIPS, or touch the payout
    table or randomness flow. Words only.
  - The model/runtime choice and the fallback behaviour are recorded
    in the module header.
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 6. Wire the AI merchant into the demo — DONE Nov 22, 2026
  - `app/ai-merchant.js` is loaded from `app/index.html` (import map
    for the Firebase CDN) and its output renders in the "Ask Mara"
    section of Mara's Market, keeping the existing deterministic
    reasoning as the fallback.
  - `engine/slot-engine.js`, `contracts/SlotEngine.sol`, and the
    payout table were not changed. Only `app/` presentation code changed.
  - _Requirements: 2.1, 2.3, 3.2_

- [x] 7. Re-verify payout integrity after the stitch — DONE Nov 22, 2026
  - `npm test`: all 7 tests pass. `npm run rtp`: simulated RTP 0.9176
    (20,000 spins; analytic 96.30%; inside the 0.88–1.04 band).
  - The AI merchant changes touched only `app/` presentation code;
    engine, contract, and payout table are unchanged (see `git status`).
    The in-browser "Verify last spin" click is for Sidney's video run.
  - _Requirements: 4.1, 4.2, 4.3_

- [x] 8. Verify the demo still runs keyless — DONE Nov 22, 2026
  - Demo served with no install, no account, and no keys (HTTP 200);
    "Ask Mara" section and Firebase import map render in the page, and
    without a Firebase config the AI path reports unavailable while the
    rest of the demo works. The reels, payout table, Mara's Market,
    and audit log are unchanged from the NEAR build.
  - Play-tokens-only compliance wording is still in the app footer.
  - _Requirements: 2.4, 5.1, 5.2, 6.1, 6.4_

- [x] 9. Complete the Kiroween submission draft — DONE Nov 22, 2026
  - `docs/KIROWEEEN-SUBMISSION.md` matches the repo: what was built
    during the window, the model/runtime choice for the AI merchant
    (Firebase AI Logic hybrid inference), and the demo instructions
    are all recorded; the status section reflects the remaining
    Sidney steps (video, submit).
  - _Requirements: 1.4, 6.1_

- [ ] 10. Record the demo video (Sidney's step — Kiro agent does not do this)
  - Sidney records a demo video (storyboard in `docs/DEMO-SCRIPT.md`,
    adapted for Kiroween: show the three strands, not the NEAR track)
    and supplies the link for the submission.
  - _Requirements: 6.1_

- [ ] 11. Final submission checks (Sidney's step — Kiro agent does not submit)
  - Confirm the repo has no keys, secrets, seed phrases, or mainnet
    configuration anywhere in its history.
  - Confirm the `.kiro` directory is at the repo root and the repo is
    public.
  - Confirm the compliance lines are present in the app footer, the
    README, and the submission draft.
  - Sidney submits on Devpost before Friday, December 4, 2026,
    2:00 PM Pacific Time, in the Frankenstein category.
  - _Requirements: 1.4, 5.2, 5.3_
