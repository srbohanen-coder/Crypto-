# Mara, the AI merchant — Firebase AI Logic hybrid inference

## What it is

"Ask Mara" in the market section of the demo (`app/index.html`, wired in
`app/app.js`, logic in `app/ai-merchant.js`). The player asks Mara a question
about her prices, stock, or collectibles; she answers in character, grounded
only in the live game state (balance, inventory, her stock and prices, recent
spins). She never quotes real crypto prices and never gives financial advice —
everything is play CHIPS, which cannot be bought, sold, or cashed out.

## How the AI works (verified API)

Firebase AI Logic hybrid inference, per the official docs ("Build hybrid
experiences in Web apps with on-device and cloud-hosted models",
firebase.google.com/docs/ai-logic/hybrid/web/get-started) and the
`firebase/ai` SDK v13.3.0:

```js
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode } from 'firebase/ai';
const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() });
const model = getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE });
await model.initializeDeviceModel();        // after a user click, before generateContent()
const result = await model.generateContent(prompt);
result.response.text();                     // the answer
result.response.inferenceSource;            // "on_device" | "in_cloud"
```

- **On-device** runs Gemini Nano in Chrome on Desktop (v139+) via the Prompt
  API; it only supports single-turn text generation (not chat), which is why
  every question is one self-contained `generateContent()` call with the full
  game state in the prompt.
- **Cloud fallback** is automatic when the on-device model is unavailable.
  The UI shows which path actually ran ("Answered on-device…" /
  "Answered in the cloud…"), so judges can verify hybrid inference directly.
- The app has no build step, so Firebase loads from the CDN via an import map
  in `app/index.html` (`firebase@13.3.0`).

## Sidney's setup (his signed-in steps)

1. In the Firebase console, create a project (or add Firebase to an existing
   Google Cloud project).
2. Go to **AI Services → AI Logic → Get started**; choose the **Gemini
   Developer API** provider (free to start, no billing needed).
3. Register the web app and copy the Firebase config object into
   `app/firebase-config.js` (replace the `YOUR_…` placeholders).
4. If your project enforces App Check for AI Logic, either add your
   reCAPTCHA Enterprise site key as `appCheckSiteKey` in
   `app/firebase-config.js`, or turn enforcement off for the demo. On
   localhost the debug provider is used automatically.
5. For on-device inference in Chrome: use Chrome v139+, enable
   `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`, restart,
   and let the model download (first Ask Mara click starts it).
6. Serve the demo (`npm run serve`, then open `http://localhost:8000/app/`)
   and ask Mara a question, e.g. "Why is the Golden Reel so cheap right now?"

## Without a Firebase config

The demo still works: "Ask Mara" shows an offline message and Mara keeps
using her rule-based pricing (base price −10% per recent sale +5% per unit
short of target stock of 5). No AI call is attempted and nothing breaks.

## Compliance

Play tokens only, no real money, no licence claim — same as the rest of the
demo (see README "Compliance"). The AI never sees a real wallet, seed phrase,
or payment detail, and no game state leaves the browser except the prompt
sent to Gemini.
