# Build status — Virtual Crypto Slots

Last verified: **Dec 8, 2026** (this run). Local clone:
`~/workspace/crypto-slots-hackathons`, branch `main`, remote
https://github.com/srbohanen-coder/Crypto- (public, empty — only the
initial NEAR prototype commit is on the remote; everything below is
uncommitted in the local clone).

## What is complete

- **Slot engine** (`engine/slot-engine.js`): payout table, commit-reveal
  fairness, bet/bankroll bounds, collectible drops. Analytic RTP 96.30%.
- **Web demo** (`app/`): 3-reel HTML5 demo, no build step — index,
  styles, app logic, AI merchant, Firebase config.
- **AI merchant Mara** (`app/ai-merchant.js` + `app/firebase-config.js`):
  Firebase AI Logic hybrid inference (Gemini Nano on-device in Chrome,
  cloud Gemini otherwise), one single-turn `generateContent()` call per
  question, grounded in live game state, with the on-device/cloud badge
  shown. Deterministic tooltip fallback when AI is unavailable.
- **Solidity contract** (`contracts/SlotEngine.sol`).
- **Kiro integration** (`.kiro/`): steering, Frankenstein spec, engine-test
  hook.
- **Demo video**: assembled 82.7-second Short, captions burned in, live
  Unlisted on YouTube — https://www.youtube.com/shorts/RSJktyRcbdg
  (file: `docs/media/Virtual-Crypto-Slots-Assembled.mp4`).

## Open Agentic Web rebuild (Dec 8, 2026 — this run, second pass)

Sidney chose to rebuild for the **Open Agentic Web Challenge 2027**
(Cognizant on Devpost; deadline Jan 11, 2027, 8:00 AM PT; $5,000 / $3,000
/ $2,000). Full draft: `docs/OPEN-AGENTIC-WEB-SUBMISSION.md`.

- **Rules check first (passed):** the challenge's official rules
  (cognizant-agenticweb.devpost.com/rules, all 15 sections) contain **no
  gambling/casino exclusion** — the word "gambling" does not appear. The
  Devpost Terms of Service (incorporated by reference, Rules §14) also
  has no gambling/casino bar. Only discretionary disqualification for
  inappropriate/unsportsmanlike conduct or violation of law (Rules §11.2).
  Play tokens only, no wagering of anything of real-world value.
- **Spec read:** Open Agentic Web MVP Profile 0.3 (18 Nov 2026) +
  `agentify-website` skill (SKILL.md, templates, example manifests).
- **What was built (in place in `app/`, engine untouched):**
  - `crypto_slots.hocon` (source) + `crypto_slots.network.json`
    (resolved): network `crypto_slots`, front agent `mara`, specialist
    `fairness_auditor`, `max_steps` 12, model hint `gemini-3.5-flash-lite`,
    5 sample queries (one is a must-decline: cashing out CHIPS).
  - `agent-manifest.json` (publisher-funded Firebase AI Logic default
    router; BYOK to any OpenAI-compatible provider; peer policy closed,
    no partners yet), `links.json`, `agent-mcp.json`,
    `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`.
  - `site-actions.js`: 9 actions — `get_game_state`, `get_payout_table`
    (reads); `set_bet`, `refill_chips`, `connect_demo_wallet` (writes);
    `spin`, `sell_collectible`, `fast_forward` (irreversible, dialog).
  - `runtime/runtime.js`: a minimal browser runtime written from MVP
    §3.1 for this site (validate, agent loop, site actions, consent,
    bounds, fail-closed). **Not the nsdeploy reference runtime:** the
    cloned spec repo failed an execution-risk check, so its runtime files
    could not be copied or run here — see the submission draft's limits.
  - `site.js` + `assistant.css` + "Ask Mara" chat section in
    `index.html` (with AI model settings panel); `app.js` now exports
    `App.page` (same functions the buttons call) with receipts, a
    version counter, read-only checks, and a `refillChips` faucet (the
    page referenced a faucet that did not exist); tagline updated to the
    Open Agentic Web Challenge.
  - `bridge/` (action-bridge.html, bridge-actions.js, agent-manifest.json):
    reads only — a partner can read game state, payout table, and verify
    the last spin; writes are never shared.
  - `scripts/check-conformance.mjs` (spec §2.1/§3.3 checks) and
    `scripts/serve_site.mjs` (static server with CORS on agent files).
  - `tests/agentified.test.mjs`: 20 tests (page object, registry,
    network validation, agent loop with a scripted mock model incl.
    confirm/decline spin paths, delegation to the fairness auditor,
    dialog words, published artifacts).
- **Verification this run:** engine tests **7/7 pass** (`npm test`);
  agentified tests **20/20 pass**; conformance checker **all pass**;
  `node --check` clean on all new/changed JS; local serve + curl: every
  published file 200, CORS header present on the agent artifacts.
- **Secrets scan: clean** (conformance checker verifies the published
  files; only the public Firebase client apiKey is present anywhere).
- **Not done:** no GitHub push, no deploy, no live-model browser test
  (mock-model tests only), no partner linked, no video recorded (the
  Kiroween video cannot be reused — the demo must be narrated by Sidney
  himself; a 90-second script is in the submission draft).

## What this run (Dec 8, 2026) checked and fixed

- **Firebase config placeholders: NONE REMAIN.** `app/firebase-config.js`
  already holds the real good-lyfe-checks project values (apiKey,
  authDomain, projectId, storageBucket, messagingSenderId, appId) — the
  Dec 3 placeholder note was stale. Nothing was changed; nothing needed
  inventing. The apiKey is a public client identifier, not a secret.
  The importmap in `app/index.html` maps `firebase/app`, `firebase/ai`,
  and `firebase/app-check` to the gstatic CDN.
- **Engine tests: 7/7 pass** (`npm test`, Dec 8). RTP simulation:
  0.9659 on a 20,000-spin run — analytic 96.30%, inside the 0.88–1.04
  band.
- **Serve check: all 200** — `app/`, `app.js`, `ai-merchant.js`,
  `firebase-config.js`, `index.html`, `styles.css` via local HTTP server.
- **Mara wiring confirmed**: "Ask Mara" UI in `index.html`; `app.js`
  dynamically imports `./ai-merchant.js` on Ask; `ai-merchant.js`
  imports the Firebase config and Firebase AI Logic with an
  `isConfigured()` gate. Syntax checks pass (`node --check` on app.js;
  ESM parse on ai-merchant.js).
- **Secrets scan: clean.** Only the public Firebase client apiKey is
  present. No private keys, service-account keys, or tokens anywhere in
  `app/`, `engine/`, `contracts/`, or `docs/*.md` (the only "private
  key" hits are comments warning never to put one in the repo).
- **No code changes were needed in this run.** The build was already
  complete; this run verified it.

## Uncommitted — what the commit would contain

Modified (4 files, +206/−17):
- `README.md`, `app/app.js`, `app/index.html`, `app/styles.css`

Untracked — agent rebuild (Dec 8, 2026):
- `app/agent-manifest.json`, `app/agent-mcp.json`, `app/links.json`,
  `app/crypto_slots.hocon`, `app/crypto_slots.network.json`,
  `app/site-actions.js`, `app/site.js`, `app/assistant.css`,
  `app/runtime/`, `app/bridge/`, `app/.well-known/`
- `scripts/` (`check-conformance.mjs`, `serve_site.mjs`),
  `tests/agentified.test.mjs`
- `docs/OPEN-AGENTIC-WEB-SUBMISSION.md` (new Dec 8)

Untracked — earlier work:
- `.kiro/` (steering, Frankenstein spec, hooks)
- `app/ai-merchant.js`, `app/firebase-config.js`
- `docs/BUILDHYBRIDAI-SUBMISSION.md`, `docs/DEMO-RECORDING-SETUP.md`,
  `docs/DEMO-VIDEO-PLAN.md`, `docs/HYBRID-AI.md`,
  `docs/KIROWEEEN-SUBMISSION.md`, `docs/XR-PORT-PLAN.md`,
  `docs/YouTube-Title-Description.md`,
  `docs/BUILD-WITH-AI-XR-SUBMISSION.md` (new Dec 8),
  `docs/BUILD-STATUS.md` (this file)
- `docs/media-generation-crypto-slots-machine-0-41f42765-e001-44b9-b337-b57f4eae3633.webp`,
  `docs/media-generation-crypto-slots-machine-1795564668.json`
- `docs/media/` (assembled video, parts, captions, transcripts, frames)

## Remaining steps — Sidney's signed-in steps

1. **Push to GitHub** — `git add -A && git commit && git push` to
   https://github.com/srbohanen-coder/Crypto-. `gh` is unauthenticated on
   this machine, so the push is Sidney's signed-in step. The repo URL
   is referenced in every submission draft, so nothing is submittable
   until the code is public.
2. **Deploy the demo live** — the Mara preview channel (good-lyfe-checks
   project) expires Dec 11, 2026. A permanent host needs a signed-in
   deploy; no console access from here. Recommended: GitHub Pages after
   the push (see `docs/OPEN-AGENTIC-WEB-SUBMISSION.md` for the exact
   steps, including the CORS check). Until then, the demo runs locally
   only (`node scripts/serve_site.mjs app 8080`,
   `http://localhost:8080/`).
3. **Submissions** — all Devpost submissions are Sidney's signed-in
   step. See below.

## Hackathon status (Dec 8, 2026)

| Hackathon | Deadline | Status |
|---|---|---|
| NEAR Hackathon (Games With Real Economies) | Nov 14, 2026 | Lapsed — never submitted |
| Meta Global AI Dev Hackathon (Grief VR) | Oct 25 / Nov 4, 2026 | Lapsed |
| #BuildHybridAI 2026 | Nov 30, 2026 | **Lapsed** — draft in `docs/BUILDHYBRIDAI-SUBMISSION.md`, video in it, do not submit |
| Kiroween 2026 (Frankenstein) | Dec 4, 2026, 5 PM ET | **Lapsed** — draft in `docs/KIROWEEEN-SUBMISSION.md`, video in it, do not submit |
| Open Agentic Web Challenge 2027 | Jan 11, 2027, 8:00 AM PT | **Open — REBUILT Dec 8, 2026** — draft in `docs/OPEN-AGENTIC-WEB-SUBMISSION.md`. Rules check passed (no gambling bar). Needs Sidney's push, GitHub Pages deploy, self-narrated video, and Devpost submission. |
| Build with AI — PICO Space Program (XR Bootcamp) | Feb 1, 2027, 12 PM PT | **Open, but NOT viable unless PICO grants an exemption** — draft in `docs/BUILD-WITH-AI-XR-SUBMISSION.md`. PICO's Content Guidelines ban apps that promote gambling (no play-token exception); eligibility email sent Dec 4, no reply on file. Do not submit, do not create a PICO developer account, do not join the Discord unless the organizers grant an exemption in writing. |

## Other open hackathons checked (Dec 8, 2026)

A quick Devpost check found **no genuine new fit** for the
play-tokens-only slots demo:
- Cosmo Hacks 2026 (Dec 19–Jan 18), Syntax Hacks 2026 (Dec 14–Jan 17),
  CodeTheCure Winter (Dec 19–Jan 6), Checkpoint 1: Games for Good
  (Jan 8–10), HackTheCure (Dec 26–Jan 3), SunnyHacks Jan 2027
  (Jan 25–31), BurHacks (Feb 5–12) — all **student-only (ages 13–18
  or enrolled students)**. Sidney is not eligible.
- HackTheFashion Global'26 (Dec 8–31) — requires integrating the
  Clothsy AI try-on API. Not a fit.
- **Open Agentic Web Challenge 2027** (Nov 11, 2026–Jan 11, 2027,
  8:00 AM PT; https://opportunitylab.net/open-agentic-web-challenge-2027/)
  — adult-open, $10,000+, on Devpost. **Rebuilt for it Dec 8, 2026:**
  the rules contain no gambling bar (checked in full), and the site now
  follows the open agentic web specification — see the rebuild section
  above and `docs/OPEN-AGENTIC-WEB-SUBMISSION.md`. This supersedes the
  earlier "not a genuine fit without rework" note.

## Compliance (applies to every use)

Play tokens only, no real money, no licence claim. The engine is not a
licence — operators need their own gambling licence, KYC/AML,
responsible-gambling hooks, and geo-blocking. No native token at launch;
CHIPS cannot be bought, sold, or cashed out. This demo is not a casino,
not a token sale, and not legal advice.

## Demo video — visual track (Dec 8, 2026)

- **File:** `docs/media/Open-Agentic-Demo-Visuals.mp4` — 90.0 s, 1920×1080
  landscape, H.264, silent (no audio). Shot list:
  `docs/media/OPEN-AGENTIC-DEMO-SHOTLIST.md`.
- Recorded in headless Chromium (Playwright) against the site served
  locally. All five script beats are in it: game, spin + verify, Ask Mara
  chat + confirmation dialog, manifest + network file, back to the game.
  Script lines are burned in as captions at their timestamps.
- **Mara did NOT answer live in this recording** — this VM's browser cannot
  reach any external site (Chromium CONNECT fails), so the Firebase AI
  Logic call could not run. The questions were typed, not sent; no answer
  was faked. The confirmation dialog is real (triggered through the site's
  own review path with the exact item the agent loop passes). Sidney must
  test Mara live on the deployed site before submitting.
- **Two real bugs were found and fixed while recording** (see the shotlist):
  the assistant could not load at all (`runtime.js` fetched the manifest
  from `app/runtime/`), and the SPIN button did nothing in any browser
  (the click event was passed as the bet). Both fixed; engine 7/7 and
  agentified 20/20 tests pass after the fixes.
- Still Sidney's steps: record his voiceover over this track, push, deploy
  to GitHub Pages, upload the finished video Public to YouTube, submit on
  Devpost before Jan 11, 2027, 11:00 AM ET.
