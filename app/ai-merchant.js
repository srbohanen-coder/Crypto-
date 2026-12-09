// Mara, the AI merchant — the Gen AI feature for #BuildHybridAI 2026.
// Uses Firebase AI Logic hybrid inference: Gemini Nano runs on-device in
// Chrome (Desktop, v139+) when available, and the SDK falls back to a
// cloud-hosted Gemini model otherwise. API verified against the official
// Firebase AI Logic docs ("Build hybrid experiences in Web apps with
// on-device and cloud-hosted models"):
//   getAI(app, { backend: new GoogleAIBackend() })
//   getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE })
//   model.initializeDeviceModel(progress => ...)  — after a user click,
//     before the first generateContent() call
//   model.generateContent(prompt) -> result.response.text()
//   result.response.inferenceSource -> "on_device" | "in_cloud"
//
// On-device inference only supports single-turn text generation (not chat),
// so every question is one self-contained generateContent() call with the
// live game state in the prompt. Nothing here is financial advice and nothing
// leaves the demo's play-token economy: CHIPS cannot be bought, sold, or
// cashed out, and Mara never quotes real crypto prices.
import { initializeApp } from 'firebase/app';
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode } from 'firebase/ai';
import { firebaseConfig, appCheckSiteKey, isConfigured } from './firebase-config.js';

let modelPromise = null;

function getModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      if (!isConfigured()) return null;
      const app = initializeApp(firebaseConfig);
      // App Check is optional: only initialise it when a site key is set.
      // On localhost the debug provider is used (see docs/HYBRID-AI.md).
      if (appCheckSiteKey) {
        const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import('firebase/app-check');
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
          self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
        }
        initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(appCheckSiteKey) });
      }
      const ai = getAI(app, { backend: new GoogleAIBackend() });
      return getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE });
    })();
  }
  return modelPromise;
}

function buildPrompt(question, ctx) {
  const stockLines = Object.keys(ctx.prices).map((name) => {
    const { price, reason } = ctx.prices[name];
    return `- ${name}: Mara holds ${ctx.stock[name] || 0}, pays ${price} CHIPS. ${reason}`;
  }).join('\n');
  const owned = Object.entries(ctx.inventory).filter(([, n]) => n > 0)
    .map(([name, n]) => `${name} × ${n}`).join(', ') || 'none yet';
  const recent = (ctx.recentSpins || []).map((s) =>
    `bet ${s.bet} → ${s.reels.join(' ')} — payout ${s.payout}${s.collectible ? `, dropped ${s.collectible}` : ''}`).join('\n') || 'no spins yet';
  return `You are Mara, the merchant in a demo slot game called Virtual Crypto Slots. All money is play tokens called CHIPS — they cannot be bought, sold, or cashed out, and this is not real gambling. Answer the player's question in 2-3 short sentences, in Mara's friendly merchant voice. Use ONLY the facts below; do not invent prices, items, or payouts. If the player asks about real money, real crypto prices, or financial advice, say you only trade play CHIPS in this demo.

Live facts:
- Player balance: ${ctx.balance} CHIPS
- Player collectibles: ${owned}
- Mara's stock and prices:
${stockLines}
- Her pricing rule: base price, minus 10% per recent sale of that item to her, plus 5% per unit she is short of her target stock of 5.
- Recent spins:
${recent}

Player question: "${question}"`;
}

// Ask Mara one question. Returns { text, source, reason } where source is
// "on_device" | "in_cloud" | "unavailable" | "error".
export async function askMara(question, ctx) {
  let model;
  try {
    model = await getModel();
  } catch (err) {
    return { text: null, source: 'error', reason: String(err && err.message ? err.message : err) };
  }
  if (!model) return { text: null, source: 'unavailable', reason: 'not-configured' };
  try {
    // Must run after a user interaction (the Ask button click) and before
    // the first generateContent() call. Starts the on-device model download
    // in the background if it is not there yet.
    try {
      await model.initializeDeviceModel();
    } catch {
      // Device init failing must not block the cloud fallback.
    }
    const result = await model.generateContent(buildPrompt(question, ctx));
    const response = result.response;
    return {
      text: response.text(),
      source: response.inferenceSource || 'unknown',
      reason: null,
    };
  } catch (err) {
    return { text: null, source: 'error', reason: String(err && err.message ? err.message : err) };
  }
}
