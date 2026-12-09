// Firebase configuration for the AI merchant (Mara) — #BuildHybridAI 2026 / Kiroween 2026.
// Wired Dec 3, 2026 from the Good Lyfe Checks Firebase project
// (Project settings → Your apps → Web app "Good Lyfe Checks Web").
// AI Logic is enabled on that project with the Gemini Developer API provider
// (free, Spark plan, no billing). App Check enforcement for Firebase AI Logic
// is set to "Unenforced (monitoring only)" for this demo — Firebase says it
// will auto-enforce on January 21, 2027, so register the app with App Check
// (or re-check enforcement) before then.
// A Firebase web config is a public identifier, not a credential. Never put a
// service-account key or a private key in this repo.
export const firebaseConfig = {
  apiKey: 'AIzaSyA_A97OeL-3K2DAVhW0kga7Lktk1r6bmsg',
  authDomain: 'good-lyfe-checks.firebaseapp.com',
  projectId: 'good-lyfe-checks',
  storageBucket: 'good-lyfe-checks.firebasestorage.app',
  messagingSenderId: '979996666147',
  appId: '1:979996666147:web:5cba097f551915a4564496',
};

// Optional: Firebase App Check reCAPTCHA Enterprise site key. Leave empty to
// skip App Check. If your Firebase project enforces App Check for AI Logic,
// add the site key here (or turn enforcement off for the demo) — otherwise
// Mara's AI calls will fail and she will say so. See docs/HYBRID-AI.md.
export const appCheckSiteKey = '';

export function isConfigured() {
  return Object.values(firebaseConfig).every(
    (v) => typeof v === 'string' && v.length > 0 && !v.startsWith('YOUR_'),
  );
}
