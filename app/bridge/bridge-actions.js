// Actions this site shares with other agent sites through
// bridge/action-bridge.html. READS ONLY: no spin, no sale, no fast-forward
// leaves this site. A partner site can read the live game state, the payout
// table, and verify the last spin — it cannot change anything here.
//
// This module is self-contained: it reads the same localStorage state the
// page keeps (the bridge frame runs on this site's origin), and duplicates
// the small read-only rules from app.js (the source of truth) so it never
// imports the page script, which wires page buttons at load time.
'use strict';

const STORE_KEY = 'virtual-crypto-slots-v1';
const PAYOUTS = { '7️⃣|7️⃣|7️⃣': 90, '💎|💎|💎': 40, '⭐|⭐|⭐': 22, '🔔|🔔|🔔': 14, '🍋|🍋|🍋': 7, '🍒|🍒|🍒': 5 };
const COLLECTIBLES = { 'Golden Reel': 250, 'Lucky Bell': 120, 'Cherry Charm': 60, 'Star Token': 40 };

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && typeof s.balance === 'number') return s;
  } catch { /* fall through */ }
  return { balance: 1000, inventory: {}, audit: [], merchantStock: {}, merchantSales: {} };
}

function merchantPrice(state, name) {
  const base = COLLECTIBLES[name];
  const sales = state.merchantSales[name] || 0;
  const stock = state.merchantStock[name] || 0;
  const price = Math.max(5, Math.round(base * (1 - 0.10 * sales) * (1 + 0.05 * Math.max(0, 5 - stock))));
  return { price, reason: `Base ${base} CHIPS, −10% × ${sales} recent sale(s) of this item, +5% × ${Math.max(0, 5 - stock)} short of target stock (she holds ${stock}).` };
}

// The three reads this site shares. Each returns plain JSON; a refusal is
// { ok: false, reason } and nothing is ever written.
export const BridgeActions = {
  list() {
    return [
      {
        name: 'get_game_state',
        description: 'Read the live game state: CHIPS balance, your collectibles, Mara\'s stock and the price she pays for each collectible, and recent spins.',
        effect: 'read',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        execute: () => {
          const state = loadState();
          return {
            balance: state.balance,
            inventory: { ...state.inventory },
            merchantStock: { ...state.merchantStock },
            merchantPrices: Object.fromEntries(Object.keys(COLLECTIBLES).map((n) => [n, merchantPrice(state, n)])),
            recentSpins: state.audit.slice(-5).map((a) => ({ bet: a.bet, reels: a.reels, payout: a.payout, collectible: a.collectible || null, key: a.key })),
            spinsTotal: state.audit.length,
          };
        },
      },
      {
        name: 'get_payout_table',
        description: 'Read the payout table, the analytic RTP of 96.30%, the collectible drop rate, and how provably-fair commit-reveal works in this demo.',
        effect: 'read',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        execute: () => ({
          rtpAnalytic: '96.30%',
          payouts: Object.entries(PAYOUTS).map(([result, mult]) => ({ result, pays: `${mult}× bet` })),
          pairPays: 'Exactly two 7️⃣ or exactly two 💎 pays 1× bet. Anything else pays 0×.',
          collectibleDrop: '~1% of spins drop a collectible; a jackpot always drops a Golden Reel. Collectibles have no cash value in this demo.',
          fairness: 'Demo randomness is commit-reveal: commitment = SHA-256(reveal), outcome = SHA-256(commitment + reveal).',
        }),
      },
      {
        name: 'verify_last_spin',
        description: 'Verify the most recent spin against its commit-reveal proof. Returns verified true or false with the bet, reels, and payout.',
        effect: 'read',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        execute: async () => {
          const state = loadState();
          const last = state.audit[state.audit.length - 1];
          if (!last) return { ok: false, reason: 'No spin to verify yet.' };
          const verified = (await sha256Hex(last.reveal)) === last.commitment
            && (await sha256Hex(last.commitment + last.reveal)) === last.randomHex;
          return { ok: true, verified, bet: last.bet, reels: last.reels, payout: last.payout };
        },
      },
    ];
  },
};
