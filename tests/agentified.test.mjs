// Tests for the agentified Virtual Crypto Slots site.
// Runs in Node with a minimal DOM stand-in; no browser, no model key, and
// no network calls. The agent loop is tested with a scripted mock model.
// Run: node --test tests/agentified.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const appDir = join(root, 'app');

// --- Minimal DOM stand-in (must exist before app.js is imported) ---
function makeElement(id) {
  return {
    id, textContent: '', innerHTML: '', value: id === 'betSelect' ? '10' : '',
    disabled: false, dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute() {}, getAttribute() { return null; },
    addEventListener() {}, append() {}, remove() {}, focus() {}, click() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    scrollIntoView() {},
  };
}
const elements = new Map();
globalThis.document = {
  getElementById: (id) => {
    if (!elements.has(id)) elements.set(id, makeElement(id));
    return elements.get(id);
  },
  querySelectorAll: () => [],
  querySelector: () => null,
  addEventListener: () => {},
  createElement: (tag) => makeElement(tag),
  body: { append() {}, remove() {} },
  activeElement: null,
  hidden: false,
};
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};

// Seed a known game state before the page module loads it.
store.set('virtual-crypto-slots-v1', JSON.stringify({
  balance: 1000,
  inventory: { 'Lucky Bell': 2 },
  audit: [],
  merchantStock: { 'Golden Reel': 2, 'Lucky Bell': 5, 'Cherry Charm': 8, 'Star Token': 10 },
  merchantSales: {},
  version: 0,
}));

const { App } = await import('../app/app.js');
const { SiteActions } = await import('../app/site-actions.js');
const runtime = await import('../app/runtime/runtime.js');
const { AssistantMount } = await import('../app/site.js');

const network = JSON.parse(readFileSync(join(appDir, 'crypto_slots.network.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(appDir, 'agent-manifest.json'), 'utf8'));

function makeEngine(modelCall, { onActionConfirm = async () => true } = {}) {
  const registry = runtime.createRegistry();
  SiteActions.registerActions(registry);
  return {
    network,
    registry,
    origin: 'http://localhost:8000',
    maxSteps: network.max_steps,
    replacementStrings: network.commondefs.replacement_strings,
    allowedPeers: [],
    peerPolicy: { mode: 'closed' },
    linkLabels: {},
    sessionAllowed: new Set(),
    peerCalls: 0,
    trace: [],
    onActionConfirm,
    onConsent: async () => 'decline',
    modelCall,
  };
}

// --- Page object ---

test('page state starts from the seeded balance and inventory', () => {
  const s = App.page.getState();
  assert.equal(s.balance, 1000);
  assert.equal(s.inventory['Lucky Bell'], 2);
  assert.equal(s.spinsTotal, 0);
});

test('setBet accepts 25 and refuses 7', () => {
  assert.equal(App.page.setBet(25).ok, true);
  assert.equal(App.page.getState().bet, 25);
  const bad = App.page.setBet(7);
  assert.equal(bad.ok, false);
  assert.match(bad.reason, /1, 5, 10, 25, 50 or 100/);
  App.page.setBet(10);
});

test('spin deducts the bet, returns a receipt, and the receipt matches state', async () => {
  const before = App.page.getState().balance;
  const receipt = await App.page.spin(10);
  assert.equal(receipt.ok, true);
  assert.equal(receipt.bet, 10);
  assert.equal(receipt.reels.length, 3);
  assert.equal(receipt.balance, before - 10 + receipt.payout);
  assert.equal(App.page.getState().balance, receipt.balance);
  assert.equal(App.page.getState().spinsTotal, 1);
});

test('verifyLastSpin verifies a real spin', async () => {
  const result = await App.page.verifyLastSpin();
  assert.equal(result.ok, true);
  assert.equal(result.verified, true);
  assert.equal(result.reels.length, 3);
});

test('sellCollectible sells an owned item and refuses one not owned', () => {
  const sold = App.page.sellCollectible('Lucky Bell');
  assert.equal(sold.ok, true);
  assert.equal(typeof sold.price, 'number');
  assert.equal(App.page.getState().inventory['Lucky Bell'], 1);
  const refused = App.page.sellCollectible('Golden Reel');
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /do not own/);
});

test('refillChips tops up a low balance and refuses a full one', async () => {
  const seed = (balance) => store.set('virtual-crypto-slots-v1', JSON.stringify({
    balance, inventory: {}, audit: [],
    merchantStock: { 'Golden Reel': 2, 'Lucky Bell': 5, 'Cherry Charm': 8, 'Star Token': 10 },
    merchantSales: {}, version: 0,
  }));
  seed(50);
  const low = await import('../app/app.js?refill-low');
  const topped = low.App.page.refillChips();
  assert.equal(topped.ok, true);
  assert.equal(topped.balance, 1000);
  assert.equal(low.App.page.getState().balance, 1000);
  seed(1500);
  const high = await import('../app/app.js?refill-high');
  const refused = high.App.page.refillChips();
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /already/);
  assert.equal(high.App.page.getState().balance, 1500);
});

test('checkSpin and checkSell refuse bad input without changing state', () => {
  const before = App.page.getState();
  assert.equal(App.page.checkSpin(7).ok, false);
  assert.equal(App.page.checkSell('Nope').ok, false);
  assert.equal(App.page.checkSell('Golden Reel').ok, false);
  assert.equal(App.page.getState().balance, before.balance);
  assert.equal(App.page.getState().version, before.version);
});

// --- Action registry ---

test('registry holds the nine manifest actions with matching effects', () => {
  const registry = runtime.createRegistry();
  SiteActions.registerActions(registry);
  assert.deepEqual(
    registry.names().sort(),
    [...manifest.actions.agentTools].sort(),
  );
  assert.equal(registry.get('spin').effect, 'irreversible');
  assert.equal(registry.get('sell_collectible').effect, 'irreversible');
  assert.equal(registry.get('fast_forward').effect, 'irreversible');
  assert.equal(registry.get('get_game_state').effect, 'read');
  assert.equal(registry.get('set_bet').effect, 'write');
});

test('validateArgs accepts good arguments and refuses bad ones', () => {
  const registry = runtime.createRegistry();
  SiteActions.registerActions(registry);
  const spinSchema = registry.get('spin').inputSchema;
  assert.equal(runtime.validateArgs(spinSchema, { bet: 25 }).ok, true);
  assert.equal(runtime.validateArgs(spinSchema, {}).ok, true);
  assert.equal(runtime.validateArgs(spinSchema, { bet: 7 }).ok, false);
  assert.equal(runtime.validateArgs(spinSchema, { bet: '25' }).ok, false);
  const sellSchema = registry.get('sell_collectible').inputSchema;
  assert.equal(runtime.validateArgs(sellSchema, {}).ok, false);
  assert.equal(runtime.validateArgs(sellSchema, { name: 'Lucky Bell' }).ok, true);
  assert.equal(runtime.validateArgs(sellSchema, { name: 'Nope' }).ok, false);
});

// --- Network validation ---

test('validateNetwork accepts the real network', () => {
  const result = runtime.validateNetwork(network, 'mara');
  assert.equal(result.ok, true, result.errors?.join(' '));
});

test('validateNetwork rejects a network with a duplicate agent and a missing front agent', () => {
  const broken = JSON.parse(JSON.stringify(network));
  broken.tools.push(JSON.parse(JSON.stringify(broken.tools[0])));
  assert.equal(runtime.validateNetwork(broken, 'mara').ok, false);
  assert.equal(runtime.validateNetwork(network, 'nobody').ok, false);
});

test('expandInstructions replaces placeholders once', () => {
  const out = runtime.expandInstructions('Hello {site_name}, {missing} stays.', { site_name: 'Slots' });
  assert.equal(out, 'Hello Slots, {missing} stays.');
});

// --- Agent loop with a scripted mock model ---

test('runAgent answers a balance question from the live game state', async () => {
  const modelCall = async ({ messages }) => {
    const hasToolResult = messages.some((m) => m.role === 'tool');
    if (hasToolResult) return { text: 'Your balance is 1,000 CHIPS.', toolCalls: [] };
    return { text: '', toolCalls: [{ id: 'c1', name: 'website_get_game_state', args: {} }] };
  };
  const engine = makeEngine(modelCall);
  const result = await runtime.runAgent(engine, 'mara', 'How many CHIPS do I have?');
  assert.match(result.text, /1,000 CHIPS/);
  assert.ok(result.trace.some((t) => t.kind === 'tool' && t.name === 'website_get_game_state' && t.status === 'succeeded'));
});

test('runAgent spins when the visitor confirms, and reports the receipt', async () => {
  const before = App.page.getState();
  const modelCall = async ({ messages }) => {
    const hasToolResult = messages.some((m) => m.role === 'tool');
    if (hasToolResult) return { text: 'Done — check the reels.', toolCalls: [] };
    return { text: '', toolCalls: [{ id: 'c1', name: 'website_spin', args: { bet: 10 } }] };
  };
  const engine = makeEngine(modelCall, { onActionConfirm: async () => true });
  const result = await runtime.runAgent(engine, 'mara', 'Spin for me at 10 CHIPS.');
  assert.match(result.text, /Done/);
  assert.equal(App.page.getState().spinsTotal, before.spinsTotal + 1);
});

test('runAgent does not spin when the visitor declines', async () => {
  const before = App.page.getState();
  const modelCall = async ({ messages }) => {
    const hasToolResult = messages.some((m) => m.role === 'tool');
    if (hasToolResult) return { text: 'Understood — nothing spun.', toolCalls: [] };
    return { text: '', toolCalls: [{ id: 'c1', name: 'website_spin', args: { bet: 10 } }] };
  };
  const engine = makeEngine(modelCall, { onActionConfirm: async () => false });
  const result = await runtime.runAgent(engine, 'mara', 'Spin for me at 10 CHIPS.');
  assert.match(result.text, /nothing spun/);
  assert.equal(App.page.getState().spinsTotal, before.spinsTotal);
  assert.equal(App.page.getState().balance, before.balance);
});

test('runAgent delegates fairness questions to the specialist', async () => {
  const modelCall = async ({ messages }) => {
    const last = messages[messages.length - 1];
    if (last.role === 'tool' && last.name === 'fairness_auditor') {
      return { text: 'The auditor says the spin was verified.', toolCalls: [] };
    }
    if (last.role === 'tool') return { text: 'Verified: yes.', toolCalls: [] };
    if (messages.some((m) => m.role === 'tool' && m.name === 'website_verify_last_spin')) {
      return { text: 'The spin was verified — both hashes match.', toolCalls: [] };
    }
    // Front agent delegates to the specialist; the specialist verifies.
    if (messages.length > 2) return { text: '', toolCalls: [{ id: 'c2', name: 'website_verify_last_spin', args: {} }] };
    return { text: '', toolCalls: [{ id: 'c1', name: 'fairness_auditor', args: { request: 'Verify my last spin.' } }] };
  };
  const engine = makeEngine(modelCall);
  const result = await runtime.runAgent(engine, 'mara', 'Was my last spin fair?');
  assert.match(result.text, /verif/i);
});

// --- Dialog words (site.js) ---

test('confirmation dialog shows the bet and balance for a spin', () => {
  const state = App.page.getState();
  const content = AssistantMount.dialogContent({
    action: 'spin', origin: 'http://localhost:8000', effect: 'irreversible', arguments: { bet: 10 },
  });
  assert.equal(content.title, 'Spin the slots?');
  assert.equal(content.details.Bet, '10 CHIPS');
  assert.equal(content.details.Balance, `${state.balance} CHIPS`);
});

test('confirmation dialog refuses a spin the page cannot afford', () => {
  const content = AssistantMount.dialogContent({
    action: 'spin', origin: 'http://localhost:8000', effect: 'irreversible', arguments: { bet: 7 },
  });
  assert.match(content.refusal, /1, 5, 10, 25, 50 or 100/);
});

test('confirmation dialog shows the price for a sale', () => {
  const content = AssistantMount.dialogContent({
    action: 'sell_collectible', origin: 'http://localhost:8000', effect: 'irreversible', arguments: { name: 'Lucky Bell' },
  });
  assert.equal(content.title, 'Sell this collectible?');
  assert.match(content.details['Mara pays'], /CHIPS$/);
});

// --- Published artifacts ---

test('published artifacts are present and consistent', () => {
  for (const file of [
    'agent-manifest.json', 'crypto_slots.hocon', 'crypto_slots.network.json',
    'links.json', 'agent-mcp.json', 'site-actions.js', 'site.js',
    'runtime/runtime.js', 'assistant.css',
    'bridge/action-bridge.html', 'bridge/bridge-actions.js', 'bridge/agent-manifest.json',
    '.well-known/nsdeploy.json', '.well-known/nsdeploy-agent.json',
  ]) {
    assert.ok(existsSync(join(appDir, file)), `${file} exists`);
  }
  assert.equal(manifest.networks[0].name, 'crypto_slots');
  assert.equal(manifest.networks[0].front_man, 'mara');
  assert.equal(manifest.networks[0].hocon, './crypto_slots.network.json');
  const links = JSON.parse(readFileSync(join(appDir, 'links.json'), 'utf8'));
  assert.deepEqual(Object.keys(links.networks), ['crypto_slots']);
  const html = readFileSync(join(appDir, 'index.html'), 'utf8');
  for (const id of ['agent-chat', 'agent-input', 'agent-send', 'agent-samples', 'assistant-status']) {
    assert.ok(html.includes(`id="${id}"`), `index.html has #${id}`);
  }
  assert.ok(html.includes('site.js'), 'index.html loads site.js');
  assert.ok(!JSON.stringify(network).includes('TODO'), 'network has no TODO markers');
});
