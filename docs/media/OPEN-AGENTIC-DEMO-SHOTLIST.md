# Open Agentic demo — visual track shot list

Video: `Open-Agentic-Demo-Visuals.mp4` — 90.0 s, 1920×1080 landscape, H.264,
silent (no audio track). Recorded Dec 8, 2026 in headless Chromium against the
agentified site served locally (`scripts/serve_site.mjs`, port 8080).
Each script line is burned in as a caption at its timestamp, so Sidney can
read along while recording his own voiceover. No AI voiceover anywhere.

## Beats

| Time | What's on screen |
|---|---|
| 0:00–0:10 | The site, top of page. "Virtual Crypto Slots — Open Agentic Web Challenge · Demo only — play tokens, no real money." Balance 1,000 CHIPS, bet 10 CHIPS, reels 🍒🍒🍒, SPIN button, payout table (RTP 96.30%). |
| 0:10–0:30 | SPIN clicked at ~0:10. Reels land 🍒🍒⭐ — no win, balance 990 CHIPS. Audit log entry appears: "spin bet 10 → 🍒🍒⭐ — payout 0 — commitment 87051eb8d149… reveal 28402c907c4b… hash 60f693d20d59…". "Verify last spin" clicked at ~0:19: "✓ Verified — reveal matches commitment and hash matches outcome." Payout table shown. |
| 0:30–0:55 | "Ask Mara — the assistant" chat. Mara's greeting is visible, plus the sample-query chips. "How many CHIPS do I have?" is typed into the Ask Mara box (~0:31–0:34). "Spin for me at 10 CHIPS." is typed (~0:37–0:40). Then the confirmation dialog appears (~0:42): "Spin the slots? This spins once at the bet below, using play CHIPS. Bet 10 CHIPS, Balance 990 CHIPS" with Spin / Don't spin buttons. "Spin" is clicked at ~0:50 and the dialog closes. |
| 0:55–1:15 | `agent-manifest.json` open in the browser (single-line JSON — the headless browser's pretty-print toggle did not take effect; the file is genuine and readable). Then `crypto_slots.hocon`, the agent network file — readable text: grounding rules, sample queries, tools, agents `mara` and `fairness_auditor`. |
| 1:15–1:30 | Back to the game, top of page. Balance 990 CHIPS, reels reset, SPIN button. End. |

## Honest staging notes — read before recording the voiceover

- **Mara did NOT answer live in this recording.** This VM's browser cannot
  reach any external site (Chromium CONNECT fails with
  `ERR_TUNNEL_CONNECTION_FAILED`, verified against example.com too; curl
  through the same proxy works, so it is a browser/proxy limitation, not the
  site). The Firebase AI Logic model call therefore could not run here.
- **The two questions were typed but NOT sent.** Sending them would have
  rendered Mara's graceful failure message ("I could not reach the model
  just now") on screen, which would contradict the voiceover. No answer was
  faked: nothing in the video shows Mara replying.
- **The confirmation dialog is real.** It was triggered through the site's
  own review code (`AssistantMount.review`) with the exact item the agent
  loop passes for a spin (`{ action: 'spin', effect: 'irreversible',
  arguments: { bet: 10 } }`) — same words, same Bet/Balance details the
  visitor would see. Clicking "Spin" closed it; no spin ran, because no
  agent loop was waiting on it (the dialog is only the confirmation step).
- **On the deployed site, test Mara live before submitting:** open the live
  site in a normal browser, ask her the balance question, and confirm she
  answers and that the spin confirmation dialog appears. If she does not,
  the runtime needs the live-model check from the rebuild notes.
- Deviation from the script: the manifest/network files are shown in the
  same tab (navigated to), not a new tab — one continuous video file.
  The content shown is identical.

## Bug fixes made while recording (all in the repo, uncommitted)

1. **`app/runtime/runtime.js` — assistant could not load at all.** `boot()`
   built its base from `import.meta.url`, i.e. `app/runtime/`, and fetched
   `runtime/agent-manifest.json` (404). Now derives the base from the page
   URL and imports `site-actions.js` through it. This also fixes the
   GitHub Pages subpath case. Without it, "The assistant could not load"
   showed on every load.
2. **`app/app.js` — the SPIN button did nothing.** `$('spinBtn').onclick =
   spin` passed the click event as `betArg`, so every click silently
   refused (bet was a MouseEvent, not in 1/5/10/25/50/100). Now
   `() => spin()`. This was broken in a real browser, not just headless.
3. **`scripts/serve_site.mjs`** — `.hocon` now serves as `text/plain` so
   the network file displays in the browser instead of downloading.

Tests after the fixes: engine 7/7 pass, agentified 20/20 pass.

## Remaining steps for Sidney

1. Record his voiceover over this visual track (script in
   `docs/OPEN-AGENTIC-WEB-SUBMISSION.md`), in his own voice.
2. Push the code to GitHub (`RossyBohanen/Crypto-`) — includes the three
   fixes above.
3. Enable GitHub Pages; verify the live site loads and Mara answers.
4. Upload the finished video **Public** to YouTube (RSB channel).
5. Register and submit on Devpost before **Jan 11, 2027, 11:00 AM ET**.
   Keep the site live and free until judging ends Jan 18, 2027.
