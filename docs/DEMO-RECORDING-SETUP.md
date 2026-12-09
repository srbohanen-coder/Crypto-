# Demo recording setup — Virtual Crypto Slots

Everything Sidney needs to record the demo video in `docs/DEMO-VIDEO-PLAN.md`
(one video, under 3 minutes, for both #BuildHybridAI 2026 and Kiroween 2026).
Sidney records and uploads it himself; no agent records or posts on his behalf.

## 1. Serve the app locally

From the repo root (`~/workspace/crypto-slots-hackathons`, or the pushed
GitHub clone once it is in sync):

```sh
npm run serve
# — or: python3 -m http.server 8000
# Open http://localhost:8000/app/ in Chrome (v139+ for the on-device path).
```

The app needs no build step and no install. Check it loads and a spin works
before recording.

## 2. Turn on Ask Mara's AI (BuildHybridAI segment)

Without this, Mara shows her offline message and the AI segment of the video
cannot be recorded — do this first.

1. In the Firebase console, open the **Good Lyfe Checks** project
   (or the Firebase project you created for this entry) → Project settings →
   Your apps → Web app, and copy the config object.
2. Paste the values into `app/firebase-config.js`, replacing every
   `YOUR_…` placeholder. A Firebase web config is a public identifier, not
   a credential — but never put a service-account key or a private key in
   this repo.
3. If your Firebase project enforces App Check for AI Logic, either add the
   reCAPTCHA Enterprise site key to `appCheckSiteKey` in the same file or
   turn enforcement off for the demo — otherwise Mara's AI calls fail and
   she will say so. See `docs/HYBRID-AI.md`.
4. In Chrome, enable `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`
   and relaunch, for the on-device Gemini Nano path.
5. Reload the app, ask Mara a question, and confirm the
   "Answered on-device" / "Answered in the cloud" badge appears. That badge
   must be visible on screen in the recording.

## 3. Frame the recording

- Phone width first (the app is mobile-first), then desktop if you want a
  second angle. The video plan's shots are written for phone width.
- Close other tabs. Hide bookmarks and any personal information.
- Do a dry run of the full plan once before recording — one full spin, one
  Mara question, one collectible sale, fast-forward a week — so nothing
  stalls on camera.
- Do not show any real wallet, seed phrase, private key, or mainnet funds.
  The demo uses play tokens ("CHIPS") only.

## 4. Record

- macOS: QuickTime Player → File → New Screen Recording (or Cmd+Shift+5).
- Windows: Xbox Game Bar (Win+G) or Snipping Tool screen recording.
- iPhone (if recording the phone itself): Settings → Control Center → add
  Screen Recording, then start it from Control Center.
- Keep sound off, or use the in-app sound toggle. Do not add music with
  unclear licensing.
- If a segment does not work live (e.g. the on-device model is unavailable),
  show the fallback path honestly and say so — do not fake the label.

## 5. Upload and link

1. Upload the finished video to YouTube as **Unlisted** (or Public — your
   choice; Devpost needs a playable link).
2. Add the YouTube link to both submission drafts:
   - `docs/BUILDHYBRIDAI-SUBMISSION.md` — #BuildHybridAI 2026
   - `docs/KIROWEEEN-SUBMISSION.md` — Kiroween 2026, Frankenstein category
3. Submit on Devpost yourself:
   - #BuildHybridAI 2026 — by **Mon Nov 30, 2026, 5:00 PM ET**
   - Kiroween 2026 — by **Fri Dec 4, 2026, 2:00 PM PT**
4. Before submitting either entry, push this clone to GitHub — both entries
   require the public repo, and the clone currently has uncommitted changes
   (`gh` is not authenticated, so pushing is your signed-in step).

## Checklist

- [ ] App serves locally and a spin works
- [x] Firebase config pasted into `app/firebase-config.js` — DONE Dec 3, 2026: Good Lyfe Checks project config wired in; AI Logic enabled with the Gemini Developer API provider (free, Spark, no billing). App Check enforcement for AI Logic set to monitoring-only for the demo (it had auto-enforced and blocked Mara); Firebase will auto-enforce on Jan 21, 2027 — register the app with App Check before then. Mara tested live on the preview channel: answered "Why is the Golden Reel so cheap right now?" with the badge "Answered in the cloud (Gemini)". Preview: https://good-lyfe-checks--mara-test-id3hhvg8.web.app/app/ (expires Dec 11).
- [ ] Chrome Prompt API flag enabled; Mara's badge shows on-device or cloud
- [ ] Dry run of the full video plan done
- [ ] Video recorded (under 3 minutes)
- [ ] Video uploaded to YouTube; link added to both submission drafts
- [ ] Repo pushed to GitHub (public) with all changes committed
- [ ] #BuildHybridAI submitted by Nov 30, 5:00 PM ET
- [ ] Kiroween submitted by Dec 4, 2:00 PM PT
