# Open Agentic Web Challenge 2027 — submission draft

**Challenge:** Open Agentic Web Challenge, hosted by Cognizant (Cognizant AI
Lab, MIT NANDA, Mozilla Otari, AWS) on Devpost —
https://cognizant-agenticweb.devpost.com/
**Deadline:** Monday, January 11, 2027, 8:00 AM PT (11:00 AM ET / 16:00 UTC)
**Prizes:** 1st $5,000 + $1,500 Otari credits · 2nd $3,000 + $750 · 3rd $2,000 + $500
**Project:** Virtual Crypto Slots — an open agentic website
**Site URL (after deploy):** https://srbohanen-coder.github.io/Crypto-/app/
**Repo:** https://github.com/srbohanen-coder/Crypto- (public after Sidney pushes)
**Entrant:** Sidney Bohanen (solo)

## Rules check (done Dec 8, 2026 — no gambling bar)

Read in full before building:

- **Official rules** (https://cognizant-agenticweb.devpost.com/rules, all
  15 sections): the word **"gambling" does not appear anywhere**, and there
  is **no casino, betting, or prohibited-content exclusion** for projects.
  The only content bars are: original work, no IP violation, no
  viruses/malware, no third-party trademarks or copyrighted material in the
  video, and no violation of applicable law. The Sponsor may disqualify an
  entry acting "in a manner that is inappropriate, unsportsmanlike, not in
  the best interests of this Hackathon, or a violation of any applicable
  law" (Rules §11.2) — a discretionary clause, not a gambling bar.
- **Devpost Terms of Service** (https://info.devpost.com/terms, incorporated
  by reference in Rules §14): "gambling" and "casino" do not appear. Its
  Section 4 code of conduct bars unlawful, hateful, pornographic, infringing,
  and malware content — nothing about games of chance.
- Note for the record: a *different* Devpost hackathon (Global AI Builder's
  Challenge) does bar projects that "promote gambling or betting, or enable
  wagering with money or anything of real-world value." This challenge's
  rules do not. Our project also stays outside that framing anyway: **play
  tokens only — CHIPS cannot be bought, sold, or cashed out, and no money or
  anything of real-world value is ever wagered.**

## What to submit on Devpost (paste-ready)

### Project title

Virtual Crypto Slots — an open agentic website

### Text description (paste into the submission form)

> Virtual Crypto Slots is a play-tokens-only demo slot machine rebuilt as
> an open agentic website. The problem it tackles is twofold: slot engines
> are black boxes players cannot verify, and AI agents are locked inside
> the platforms that build them. This site fixes both in the open.
>
> The site is a complete 3-reel slot demo with a provably-fair engine
> (commit-reveal in the demo, Chainlink VRF in production), an analytic RTP
> of 96.30%, and a player-owned economy run by Mara, an AI merchant whose
> prices move with her stock and demand. Every spin can be verified against
> its cryptographic proof on the page, and every payout comes from a public
> payout table — nothing is a black box.
>
> For the Open Agentic Web Challenge the site was agentified to the MVP
> Profile 0.3 specification. It publishes `agent-manifest.json` describing
> the `crypto_slots` agent network, a resolved `crypto_slots.network.json`
> with two agents — Mara, the front agent, and a fairness-auditor
> specialist — a browser runtime (`runtime/runtime.js`) that runs the
> network in the visitor's browser, and a chat interface where visitors
> talk to Mara in plain words. Mara's nine site actions (`website_*`
> tools) read live game state, spin, set bets, sell collectibles,
> fast-forward a week of trading, verify spins, and refill demo CHIPS.
> Irreversible actions ask the visitor to confirm in a dialog that shows
> the exact bet or price first. The runtime is fail-closed: an action it
> cannot validate or authorize never runs and is never reported as a
> success.
>
> Inference is publisher-funded by default — Firebase AI Logic (Gemini),
> paid by the site, so no visitor key is needed — with optional
> bring-your-own-key to any OpenAI-compatible provider from the settings
> panel. The key stays in the visitor's browser and is sent only to the
> chosen provider. Other agent sites can discover this network through
> `.well-known/nsdeploy.json`, load it after the visitor agrees on a
> consent card, and call its three shared read actions through the bridge
> (`bridge/action-bridge.html`); writes are never shared.
>
> Everything is open source (MIT), free, and static — HTML, CSS, and
> JavaScript with no build step. Play tokens only: CHIPS cannot be bought,
> sold, or cashed out, and this demo is not a casino, not a token sale,
> and not legal advice.

### How it meets the specification

| Requirement (Devpost rules §4) | Where it is on the site |
|---|---|
| Publicly accessible conforming `.json` describing an agent network and its capabilities | `agent-manifest.json` + `crypto_slots.network.json` (Neuro SAN data model, JSON serialization of HOCON — see `crypto_slots.hocon`, the source) |
| A `runtime` file that runs the agent network in the browser | `runtime/runtime.js` — written for this site from MVP Profile 0.3 §3.1 (parse/validate, agent loop, site actions, consent, bounds, fail-closed) |
| An interface that lets users or agents interact with the agent network | "Ask Mara" chat in `index.html` (`#agent-chat`, `#agent-input`, sample queries) |
| Optional interface to configure LLMs and keys | "AI model settings" panel in `index.html` (BYOK to any OpenAI-compatible provider; key stays in the browser) |
| Agent network can interact with the website, other agentic websites, and/or be called by other agentic websites | Site actions act on the page; `.well-known/nsdeploy.json` + `bridge/` expose the network to other sites (reads only); peer calls go through a consent card and `allowed_peers` (currently closed — no partners yet) |
| Publicly accessible, runs in a current browser, functions as shown | Static site; verified locally with `node scripts/check-conformance.mjs` (all checks pass) and `node --test tests/agentified.test.mjs` (20/20) |

### Significant updates since November 11, 2026 (required — the project existed before the submission period)

The slot engine, demo page, and Mara merchant existed before the
submission period (built for the NEAR Hackathon in early November 2026).
During the submission period it was significantly updated:

- **Dec 3, 2026:** Mara's AI merchant integrated with Firebase AI Logic
  hybrid inference (Gemini Nano on-device in Chrome, cloud Gemini
  otherwise), grounded in live game state.
- **Dec 4, 2026:** Kiroween demo video assembled and published (Unlisted).
- **Dec 8, 2026 — the agent rebuild (this entry):** the site was rebuilt
  as an open agentic website to MVP Profile 0.3 — agent network
  (`crypto_slots.hocon` / `crypto_slots.network.json`, two agents: Mara
  and a fairness auditor), `agent-manifest.json`, `links.json`,
  `agent-mcp.json`, `.well-known/` discovery files, a browser runtime
  (`runtime/runtime.js`), nine registered site actions
  (`site-actions.js`), the "Ask Mara" chat interface with AI model
  settings, a read-only cross-site bridge (`bridge/`), a demo CHIPS
  refill (the page referenced a faucet that did not exist), and a
  20-test Node suite plus a conformance checker
  (`scripts/check-conformance.mjs`). The slot engine, payout math, and
  Mara's merchant behavior are unchanged.
- **Dec 9, 2026 — Mara verified live in a browser (evening):** the
  site-paid Firebase model answers from live game state — "You have
  1,000 CHIPS in your demo balance" — and an agent-initiated spin shows
  the confirmation dialog with the exact bet (25 CHIPS) and balance
  (1,000 CHIPS) before anything runs. Fixes made the same evening:
  model moved to `gemini-3.5-flash-lite` after `gemini-2.5-flash` was
  retired by Google (404); tool results now ride back as role `user`
  (Vertex AI rejects role `function`); the model's `thoughtSignature`
  is preserved and replayed on function-call parts (required by
  Gemini 3.x). Verified live at
  https://srbohanen-coder.github.io/Crypto-/app/ with screenshots.

### Screenshots checklist (take after deploy, from the live site)

1. The slot machine with a spin result and the audit log visible.
2. The "Ask Mara" chat: a question answered from live game state
   (e.g. "How many CHIPS do I have?").
3. The confirmation dialog on an agent-initiated spin (bet + balance shown).
4. The AI model settings panel.
5. `agent-manifest.json` open in the browser (or the network JSON),
   showing the published agent files.

### Demo video — requirements

- **Under 2 minutes.** Judges are not required to watch beyond 2 minutes.
- **Public on YouTube** (not Unlisted), link on the submission form.
- **Sidney himself explains the project on camera, in his own voice.**
  AI-generated narration is NOT allowed — so the existing Kiroween video
  (https://www.youtube.com/shorts/RSJktyRcbdg) **CANNOT** be reused.
- Must show the project running in a web browser.
- No third-party trademarks, copyrighted music, or other material without
  permission.

### Demo video — 90-second script for Sidney (record in your own voice)

Record the screen and your voice in one take, about 90 seconds. Show the
live site in a browser throughout.

> **[0–10s, site on screen]** "Hi, I'm Sidney Bohanen. This is Virtual
> Crypto Slots — a play-tokens-only demo slot machine I rebuilt as an open
> agentic website, so AI agents can discover it, trust it, and work with
> it."
>
> **[10–30s, spin once]** "Here's the game. I'll spin — and every spin is
> provably fair. See the audit log? Each spin carries its commitment and
> reveal, and I can verify it right here on the page. The payout table is
> public, and the RTP is 96.3 percent."
>
> **[30–55s, open the Ask Mara chat]** "Now meet Mara, the assistant.
> I'll ask her how many CHIPS I have — she answers from the live page,
> not from memory. And I'll ask her to spin for me. Watch — she asks me
> to confirm first, showing the exact bet, before anything happens."
> *(Click Send, let her answer, confirm the dialog when it appears.)*
>
> **[55–75s, open agent-manifest.json in a browser tab]** "Under the
> hood, the site publishes its agent network as open files — the manifest,
> the network description, and a runtime that runs it all in the browser.
> Any other agent site can find Mara, load her network, and call her —
> with my visitor's permission. And if you'd rather bring your own AI
> key, there's a settings panel for that."
>
> **[75–90s, back to the game]** "Play tokens only — no real money, no
> cash-out. The code is open source on GitHub. Thanks for watching."

Recording notes: phone or screen recorder is fine; speak naturally, don't
read it word for word. Keep it under 2 minutes. Upload as **Public** to
YouTube (your RSB channel), title suggestion: "Virtual Crypto Slots — an
open agentic website | Open Agentic Web Challenge".

## Deploy steps (Sidney's signed-in steps)

1. **Push to GitHub** (from `~/workspace/crypto-slots-hackathons`):
   `git add -A && git commit -m "Agentify Virtual Crypto Slots for the Open Agentic Web Challenge" && git push origin main`
   (`gh` is unauthenticated here, so the push is Sidney's signed-in step.)
2. **Enable GitHub Pages:** repo Settings → Pages → Build and deployment
   → Deploy from a branch → `main`, folder `/ (root)` → Save. The site
   will be at `https://srbohanen-coder.github.io/Crypto-/app/` (the app
   lives in the `app/` folder, so the manifest is at `.../app/agent-manifest.json`).
3. **Verify the live site** (run after Pages is up):
   `curl -s -o /dev/null -w "%{http_code}\n" https://srbohanen-coder.github.io/Crypto-/app/agent-manifest.json`
   `curl -sI https://srbohanen-coder.github.io/Crypto-/app/agent-manifest.json | grep -i access-control`
   Expect 200 and an `Access-Control-Allow-Origin: *` header — other
   agent sites need it to fetch the manifest cross-origin. If the header
   is missing, host instead on Firebase Hosting with a `headers` rule for
   the agent files (see `scripts/serve_site.mjs`, which sends the same
   header locally).
4. **Record the video** (script above), upload **Public** to YouTube.
5. **Register on Devpost:** open https://cognizant-agenticweb.devpost.com/
   → Join Hackathon (free Devpost account, or log in).
6. **Submit before Jan 11, 2027, 11:00 AM ET:** site URL, the text
   description above, screenshots, the video link, and the
   significant-updates text above.
7. **Keep the site live and free** until judging ends Jan 18, 2027.

## What was NOT done here (honest limits)

- **The official nsdeploy runtime was not used.** The spec repo's
  `skills/agentify-website/runtime/` could not be copied into this
  project — the cloned spec content failed an execution-risk check, so
  its files may not be run, copied, or installed here. `runtime/runtime.js`
  was therefore written from the MVP spec text (§3.1) for this site. It
  passes the local conformance checks and the 20-test Node suite
  (including the agent loop against a scripted model), and on Dec 9,
  2026 it was exercised against the live model in a browser on the
  live site — Mara answered from live game state and the spin
  confirmation dialog appeared.
- **No partner site is linked yet.** `allowed_peers` is empty and the
  peer policy is closed. The runtime supports peer calls (consent card +
  manifest fetch + local execution), but no second agentic site exists to
  call. The bridge shares reads only.
- **Live-model browser test — done Dec 9, 2026, 11:20 PM EST.** Mara
  answered from live game state and the spin confirmation dialog
  appeared, on the live GitHub Pages site, with the site-paid Firebase
  model (no visitor key). See the Dec 9 entry under Significant updates
  above.
- **Pushed and deployed Dec 9, 2026.** Code is on
  `srbohanen-coder/Crypto-` (main), GitHub Pages is live at
  https://srbohanen-coder.github.io/Crypto-/app/, and the demo video is
  Public on YouTube (https://youtu.be/WeWj-1d92LI). Submission is the
  remaining step.
