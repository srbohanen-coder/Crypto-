# Build with AI — PICO Space Program: XR port plan for Virtual Crypto Slots

> **Submission draft:** `docs/BUILD-WITH-AI-XR-SUBMISSION.md` — the
> prepared application, with the demo video
> (https://www.youtube.com/shorts/RSJktyRcbdg) and repo
> (https://github.com/RossyBohanen/Crypto-) in it.
>
> **Build status:** `docs/BUILD-STATUS.md` — the web demo is complete
> and verified Dec 8, 2026 (tests 7/7, Mara wired, no secrets).

## RULES CHECK — DONE Dec 4, 2026: NOT ALLOWED, do not build for this competition

Official pages read directly (browser, Dec 4, 5:52–5:54 PM ET):
- PICO Content Guidelines (Non-Chinese Mainland App Content Review Guidelines): "We do not allow Apps that promote and/or contain the following type of content on the Pico App Store" — bullet under "Illegal activities and regulated goods": "Promotes gambling." No exception for simulated, play-token, or no-cash-out gambling anywhere on the page.
- PICO App Information Review Guidelines: app info "must not depict gambling."
- Devpost hackathon Official Rules (pico-space-program.devpost.com/rules): the words "gambling" and "casino" never appear, BUT Section 4 "Content standards" requires the project to "comply with the PICO Developer Terms, PICO Content Guidelines, and all other applicable PICO policies" — so the PICO gambling ban reaches the submission by incorporation. No textual basis for treating a play-token slot machine as exempt.
- Submission format (for the record): no PICO Store listing is required — repo + installable APK + testing instructions + demo video under 3 min + form. That does not save the entry, because the content standards still apply.
- Do NOT create the PICO developer account or join the Discord for this entry. The video (YouTube, Unlisted) stands on its own; the engine/demo live on for other uses.
- Dec 4, ~6:17 PM ET: Sidney said "ask" — ask the organizers whether a play-token demo is exempt. Organizer channel found: email hello@picospaceprogram.com ("Email the hackathon manager", per the Devpost FAQ/Rules); no Discussion forum exists for this hackathon; PICO Developer Discord is https://discord.gg/bCFgjmjKCr (needs a Discord account). **Question SENT Dec 4, ~6:19 PM ET** from sbohanen@gmail.com to hello@picospaceprogram.com (subject "Eligibility question — play-tokens-only slot machine demo", sent msg 1a2435ad8ed26cc5). Awaiting the organizers' reply — watch sbohanen Gmail and flag it when it lands.
- **Dec 8, 2026: submission draft prepared** (`docs/BUILD-WITH-AI-XR-SUBMISSION.md`) with the demo video and repo in it. Still blocked on the organizers' reply — no reply is on file as of Dec 8. Do not submit, do not create the PICO developer account, do not join the Discord unless the organizers grant an exemption in writing.

## The competition (verified from the Devpost page, Nov 22, 2026)

- **Build with AI – PICO Space Program**, Devpost: https://pico-space-program.devpost.com/
- Submissions: **Nov 18, 2026 – Feb 1, 2027**. $50,000 cash prizes; top
  prize $10,000 (Best Android Track Submission). 32 prizes total.
- **Tracks:** Android (PICO Spatial SDK, Kotlin / Android Studio) or Unity (C#).
- **Award categories:** Best Use of Frontier Models, Best Use of Agentic
  Workflow, Best Mobile App Port, Best XR App Port, Most Viral on Social.
- **No headset needed** — build and test in the official PICO emulator.
- **Finale:** up to 20 finalists present live in San Jose, CA, Feb 2027;
  travel covered for one person per finalist.

## The port idea

Port the Virtual Crypto Slots web demo into a spatial app for the PICO
Platform — a 3D casino-floor style slot machine the player stands in front
of, with Mara the AI merchant as a spatial character/panel beside the machine.

- **Recommended track: Android** (PICO Spatial SDK, Kotlin). The slot
  engine (`engine/slot-engine.js`: payout table, commit-reveal, RTP 96.30%)
  is plain logic and ports cleanly; the AI merchant (`app/ai-merchant.js`,
  Firebase AI Logic) becomes the "frontier model" in the app.
- **Categories to enter:** Best Android Track Submission; Best Use of
  Frontier Models (Mara's AI, powered by Gemini); Best Use of Agentic
  Workflow (built with the PICO CLI + an AI coding agent). **Do not count
  on Best Mobile App Port** — that category is for existing iOS/Android
  apps, and this is a web app being ported.
- **Existing apps are eligible:** a port must be built after Nov 18, 2026,
  and the submission must explain what was ported or added.

## What to submit

1. Code repo on GitHub (public or private; if private, add
   `@picospaceprogram-judge` as a read-only collaborator), with source,
   assets, build/run instructions, and a license.
2. Installable APK as a repo release or download link (must stay available
   and unchanged until winners are announced).
3. Testing instructions for the judges.
4. Demo video under 3 minutes, public on YouTube, showing the app running
   on PICO or the official emulator.
5. Submission form: inspiration, how it was built (AI tools/models used),
   track and categories, future plans, and a summary of what was ported.
6. At least one public post about the project on X, LinkedIn, Instagram,
   TikTok, or YouTube between Nov 18, 2026 and Feb 1, 2027, tagging PICO
   and including **#PICOSpaceProgram** (link goes in the submission form).

## Sidney's setup steps (his signed-in steps)

1. Create a **PICO developer account** (required) at developer.picoxr.com.
2. Join the **PICO Developer Discord** (required by submission time).
3. Go to picospaceprogram.com, pick Android app, and follow the video to
   paste the setup prompt into your coding agent (Claude Code, Codex,
   Cursor, or Copilot) with the PICO CLI.
4. Kickoff celebration: **Nov 24, 2026, 10:00 AM PT** (optional, on Luma).

## Judging (25% each)

Innovation & Creativity (use of PICO spatial capabilities: multi-window
layouts, passthrough, hand/eye input, scene understanding); Spatial
Experience Design; Technical Implementation (reliability on PICO/emulator,
correct SDK use, effective AI-assisted workflow); Polish & Presentation
(real captured gameplay in the video, not AI-generated footage).

## Checks before building

- **Gambling content:** the project is a slot machine. Check the PICO
  Content Guidelines and Developer Terms for gambling/casino restrictions
  before building — the same caution as the other hackathons. The demo is
  play tokens only, no real money, and must stay that way.
- **Scope:** this is the biggest lift of the three entries (a new Android
  app, not an adaptation). The other two entries come first — #BuildHybridAI
  is due Nov 30, Kiroween Dec 4. Start the PICO setup (account + Discord +
  kickoff) now, build after the first two are submitted.

## Compliance

Play tokens only, no real money, no licence claim — same as the rest of
the demo. The engine is not a licence; operators need their own gambling
licence, KYC/AML, responsible-gambling hooks, and geo-blocking.
