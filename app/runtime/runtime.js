// Virtual Crypto Slots agent runtime — written for this site from the
// Open Agentic Web MVP Profile 0.3 (18 November 2026), spec section 3.1.
//
// It is NOT the nsdeploy reference runtime: that runtime's files could not be
// copied into this project (the cloned spec repo failed an execution-risk
// check), so this runtime was written from the spec text instead. It
// implements the minimum runtime behavior: parse and validate the network,
// run the agent loop with tool calls, dispatch local site actions, ask the
// visitor before irreversible actions and before contacting a peer origin,
// bound execution, and fail closed (an action that cannot be validated,
// resolved, or authorized never runs and is never reported as successful).
//
// Inference (spec section 4, pluggable inference):
// - Default: publisher-funded Firebase AI Logic (Gemini) through the site's
//   Firebase project. The site pays; the visitor needs no key. The agent loop
//   always uses the cloud model, because on-device Gemini Nano cannot do
//   function calling.
// - Optional BYOK: the visitor may supply an OpenAI-compatible base URL,
//   model, and key in AI model settings. The key stays in the visitor's
//   browser (localStorage, origin-scoped) and is sent only to the chosen
//   provider — never to this site, never to a peer site, never in a prompt,
//   trace, or published file.
'use strict';

// ---------------------------------------------------------------------------
// Network validation (spec section 2.1)
// ---------------------------------------------------------------------------

function validateNetwork(network, frontAgentName) {
  const errors = [];
  if (!network || typeof network !== 'object') return { ok: false, errors: ['Network definition is not an object.'] };
  if (!network.metadata || typeof network.metadata.description !== 'string') {
    errors.push('metadata.description is missing.');
  }
  if (!network.llm_config || typeof network.llm_config.model_name !== 'string') {
    errors.push('llm_config.model_name is missing.');
  }
  if (!Array.isArray(network.tools) || network.tools.length === 0) {
    errors.push('tools must be a non-empty array of agents.');
    return { ok: false, errors };
  }
  const names = new Set();
  for (const agent of network.tools) {
    if (!agent || typeof agent.name !== 'string' || !agent.name) {
      errors.push('Every agent needs a non-empty name.');
      continue;
    }
    if (names.has(agent.name)) errors.push(`Duplicate agent name: ${agent.name}.`);
    names.add(agent.name);
    if (!agent.function || typeof agent.function.description !== 'string') {
      errors.push(`Agent ${agent.name} is missing function.description.`);
    }
    const params = agent.function && agent.function.parameters;
    if (!params || params.type !== 'object' || !params.properties || !params.properties.request) {
      errors.push(`Agent ${agent.name} needs function.parameters with a "request" string property.`);
    }
    if (typeof agent.instructions !== 'string' || !agent.instructions.trim()) {
      errors.push(`Agent ${agent.name} is missing instructions.`);
    }
    if (!Array.isArray(agent.tools)) {
      errors.push(`Agent ${agent.name} needs a tools array (possibly empty).`);
      continue;
    }
    for (const ref of agent.tools) {
      if (typeof ref !== 'string') {
        errors.push(`Agent ${agent.name} has a non-string tool reference.`);
        continue;
      }
      const isUrl = /^https?:\/\//.test(ref);
      if (!isUrl && !names.has(ref) && !network.tools.some((a) => a && a.name === ref)) {
        errors.push(`Agent ${agent.name} references unknown agent or URL: ${ref}.`);
      }
    }
  }
  if (frontAgentName && !names.has(frontAgentName)) {
    errors.push(`Front agent "${frontAgentName}" is not in the network.`);
  }
  if (typeof network.max_steps !== 'number' || network.max_steps < 1) {
    errors.push('max_steps must be a positive number.');
  }
  return { ok: errors.length === 0, errors };
}

// Expand {placeholders} once from commondefs.replacement_strings.
function expandInstructions(text, replacementStrings) {
  if (!replacementStrings) return text;
  return text.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(replacementStrings, key) ? replacementStrings[key] : match);
}

// ---------------------------------------------------------------------------
// Action registry
// ---------------------------------------------------------------------------

function createRegistry() {
  const actions = new Map();
  return {
    register(def) {
      if (!def || typeof def.name !== 'string' || !def.name) throw new Error('Action needs a name.');
      if (!['read', 'write', 'irreversible'].includes(def.effect)) {
        throw new Error(`Action ${def.name} has an unknown effect: ${def.effect}.`);
      }
      if (typeof def.execute !== 'function') throw new Error(`Action ${def.name} has no execute function.`);
      if (!def.inputSchema || def.inputSchema.type !== 'object') {
        throw new Error(`Action ${def.name} needs an object inputSchema.`);
      }
      actions.set(def.name, def);
    },
    get(name) { return actions.get(name); },
    list() { return [...actions.values()]; },
    names() { return [...actions.keys()]; },
  };
}

// Minimal JSON Schema validation for action arguments: required, type,
// enum, minimum/maximum, minLength/maxLength. Returns { ok, reason }.
function validateArgs(schema, args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    return { ok: false, reason: 'Arguments must be an object.' };
  }
  const props = schema.properties || {};
  for (const key of Object.keys(args)) {
    if (schema.additionalProperties === false && !Object.prototype.hasOwnProperty.call(props, key)) {
      return { ok: false, reason: `Unknown argument: ${key}.` };
    }
  }
  for (const req of schema.required || []) {
    if (args[req] === undefined) return { ok: false, reason: `Missing required argument: ${req}.` };
  }
  for (const [key, rule] of Object.entries(props)) {
    const value = args[key];
    if (value === undefined) continue;
    if (rule.type === 'string' && typeof value !== 'string') return { ok: false, reason: `${key} must be a string.` };
    if (rule.type === 'integer' && (!Number.isInteger(value))) return { ok: false, reason: `${key} must be an integer.` };
    if (rule.type === 'number' && typeof value !== 'number') return { ok: false, reason: `${key} must be a number.` };
    if (rule.type === 'boolean' && typeof value !== 'boolean') return { ok: false, reason: `${key} must be a boolean.` };
    if (Array.isArray(rule.enum) && !rule.enum.includes(value)) {
      return { ok: false, reason: `${key} must be one of: ${rule.enum.join(', ')}.` };
    }
    if (typeof rule.minimum === 'number' && value < rule.minimum) return { ok: false, reason: `${key} must be at least ${rule.minimum}.` };
    if (typeof rule.maximum === 'number' && value > rule.maximum) return { ok: false, reason: `${key} must be at most ${rule.maximum}.` };
    if (typeof rule.minLength === 'number' && typeof value === 'string' && value.length < rule.minLength) {
      return { ok: false, reason: `${key} must be at least ${rule.minLength} characters.` };
    }
    if (typeof rule.maxLength === 'number' && typeof value === 'string' && value.length > rule.maxLength) {
      return { ok: false, reason: `${key} must be at most ${rule.maxLength} characters.` };
    }
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Inference adapters. Both return { text, toolCalls: [{ id, name, args }] }.
// toolCalls use OpenAI-style message shape internally; the Firebase adapter
// converts to and from Gemini's function-call parts.
// ---------------------------------------------------------------------------

// Gemini function declarations accept only a subset of JSON Schema, and the
// Vertex AI endpoint validates it strictly:
// - `additionalProperties` (used by the site's tool schemas to forbid extra
//   args) is rejected with "Unknown name 'additionalProperties'".
// - `enum` entries must be strings: the numeric bet options (1, 5, 10, 25,
//   50, 100) were rejected with "...enum[4] (TYPE_STRING), 50".
// Both broke Mara's live answers on the deployed site (Dec 9, 2026).
// Sanitize recursively before sending. The runtime's own arg validation
// still enforces the original schemas, and the OpenAI adapter keeps them.
function sanitizeGeminiSchema(schema) {
  if (Array.isArray(schema)) return schema.map(sanitizeGeminiSchema);
  if (schema && typeof schema === 'object') {
    const out = {};
    for (const [key, value] of Object.entries(schema)) {
      if (key === 'additionalProperties') continue;
      if (key === 'enum' && Array.isArray(value)) { out[key] = value.map((v) => String(v)); continue; }
      out[key] = sanitizeGeminiSchema(value);
    }
    return out;
  }
  return schema;
}

async function callFirebase({ model, systemInstruction, messages, tools }) {
  const { initializeApp } = await import('firebase/app');
  const { getAI, getGenerativeModel, GoogleAIBackend } = await import('firebase/ai');
  const { firebaseConfig, isConfigured } = await import('../firebase-config.js');
  if (!isConfigured()) throw new Error('Firebase is not configured on this site.');
  if (!callFirebase._app) callFirebase._app = initializeApp(firebaseConfig);
  const ai = getAI(callFirebase._app, { backend: new GoogleAIBackend() });
  const functionDeclarations = tools.map((t) => ({
    name: t.name, description: t.description,
    parameters: sanitizeGeminiSchema(t.parameters),
  }));
  const genModel = getGenerativeModel(ai, {
    model,
    systemInstruction,
    tools: functionDeclarations.length ? [{ functionDeclarations }] : undefined,
  });
  const contents = [];
  for (const m of messages) {
    if (m.role === 'user') contents.push({ role: 'user', parts: [{ text: m.content }] });
    else if (m.role === 'assistant' && m.tool_calls) {
      contents.push({
        role: 'model',
        // Replay each functionCall with the thoughtSignature the model
        // returned for it: Gemini 3.x requires it on functionCall parts.
        parts: m.tool_calls.map((c) => {
          const part = { functionCall: { name: c.name, args: c.args } };
          if (c.thoughtSignature) part.thoughtSignature = c.thoughtSignature;
          return part;
        }),
      });
    } else if (m.role === 'assistant') contents.push({ role: 'model', parts: [{ text: m.content || '' }] });
    else if (m.role === 'tool') {
      // Tool results ride back as role 'user' carrying the functionResponse
      // part: the Vertex AI generateContent endpoint rejects role 'function'
      // (400: only 'user' and 'model' are valid roles).
      contents.push({
        role: 'user',
        parts: [{ functionResponse: { name: m.name, response: { result: m.content } } }],
      });
    }
  }
  const result = await genModel.generateContent({ contents });
  const response = result.response;
  const calls = typeof response.functionCalls === 'function' ? response.functionCalls() : [];
  // functionCalls() returns only {name, args} and drops the thoughtSignature
  // the model attaches to each functionCall part. Read the signatures from
  // the raw candidate parts (same order as the calls) so they can be replayed.
  const signatures = [];
  try {
    const rawParts = (response.candidates && response.candidates[0] && response.candidates[0].content && response.candidates[0].content.parts) || [];
    for (const p of rawParts) {
      if (p && p.functionCall && typeof p.thoughtSignature === 'string') signatures.push(p.thoughtSignature);
    }
  } catch { /* no signatures available; the server may still reject the replay */ }
  return {
    text: typeof response.text === 'function' ? response.text() : '',
    toolCalls: (calls || []).map((c, i) => ({ id: `fb-${Date.now()}-${i}`, name: c.name, args: c.args || {}, thoughtSignature: signatures[i] || undefined })),
  };
}

async function callOpenAI({ baseUrl, model, apiKey, systemInstruction, messages, tools }) {
  const url = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
  const allMessages = systemInstruction
    ? [{ role: 'system', content: systemInstruction }, ...messages]
    : messages;
  const body = {
    model,
    messages: allMessages.map((m) => {
      if (m.role === 'tool') return { role: 'tool', tool_call_id: m.tool_call_id, content: m.content };
      if (m.role === 'assistant' && m.tool_calls) {
        return {
          role: 'assistant', content: m.content || null,
          tool_calls: m.tool_calls.map((c) => ({ id: c.id, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.args) } })),
        };
      }
      return { role: m.role, content: m.content };
    }),
  };
  if (tools.length) {
    body.tools = tools.map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.parameters } }));
    body.tool_choice = 'auto';
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Model provider returned HTTP ${res.status}: ${detail.slice(0, 200)}`);
  }
  const data = await res.json();
  const msg = data.choices && data.choices[0] && data.choices[0].message;
  if (!msg) throw new Error('Model provider returned no message.');
  return {
    text: msg.content || '',
    toolCalls: (msg.tool_calls || []).map((c) => {
      let args = {};
      try { args = JSON.parse(c.function.arguments || '{}'); } catch { args = {}; }
      return { id: c.id, name: c.function.name, args };
    }),
  };
}

// ---------------------------------------------------------------------------
// Agent loop
// ---------------------------------------------------------------------------

const TIME_BUDGET_MS = 90_000;
const MAX_PEER_CALLS_PER_MESSAGE = 2;

function websiteTools(registry) {
  return registry.list().map((a) => ({
    name: `website_${a.name}`,
    description: a.description,
    parameters: a.inputSchema,
  }));
}

async function runAgent(engine, agentName, request, depth = 0) {
  const agent = engine.network.tools.find((a) => a.name === agentName);
  if (!agent) throw new Error(`Unknown agent: ${agentName}.`);
  if (depth > 3) return { text: 'I cannot delegate any further on this one — please ask me directly.', trace: engine.trace };
  const instructions = expandInstructions(agent.instructions, engine.replacementStrings);
  const tools = [
    ...websiteTools(engine.registry),
    ...agent.tools
      .filter((t) => !/^https?:\/\//.test(t))
      .map((name) => {
        const other = engine.network.tools.find((a) => a.name === name);
        return {
          name, description: other ? other.function.description : name,
          parameters: other ? other.function.parameters : { type: 'object', properties: { request: { type: 'string' } }, required: ['request'] },
        };
      }),
    ...agent.tools
      .filter((t) => /^https?:\/\//.test(t))
      .map((url) => ({
        name: url, description: `Ask the agent network at ${url}.`,
        parameters: { type: 'object', properties: { request: { type: 'string' } }, required: ['request'] },
      })),
  ];
  const messages = [{ role: 'user', content: request }];
  const started = Date.now();
  let steps = 0;
  let pendingText = '';
  let lastCallKey = '';
  while (steps < engine.maxSteps) {
    if (Date.now() - started > TIME_BUDGET_MS) {
      return { text: `${pendingText}I ran out of time on that one — please try a shorter request.`, trace: engine.trace };
    }
    steps += 1;
    let reply;
    try {
      reply = await engine.modelCall({ systemInstruction: instructions, messages, tools });
    } catch (err) {
      engine.trace.push({ kind: 'error', detail: `Model call failed: ${String(err && err.message ? err.message : err)}` });
      return { text: `${pendingText}I could not reach the model just now. The page still works directly — try the buttons above, or check AI model settings.`, trace: engine.trace };
    }
    if (reply.text) pendingText += reply.text;
    if (!reply.toolCalls || reply.toolCalls.length === 0) {
      return { text: pendingText.trim() || 'I have no answer for that yet — try asking about your balance, a spin, or a collectible.', trace: engine.trace };
    }
    // One assistant message holds all of this turn's tool calls; each call
    // then gets its own tool-result message. Carry thoughtSignature through:
    // the history builder replays it on the functionCall part (Gemini 3.x
    // requires it), and dropping it here silently undoes that fix.
    messages.push({
      role: 'assistant', content: reply.text || '',
      tool_calls: reply.toolCalls.map((c) => ({ id: c.id, name: c.name, args: c.args, thoughtSignature: c.thoughtSignature })),
    });
    for (const call of reply.toolCalls) {
      const callKey = `${call.name}:${JSON.stringify(call.args)}`;
      if (callKey === lastCallKey) {
        return { text: `${pendingText}I seem to be going in circles on that one — please rephrase it.`, trace: engine.trace };
      }
      lastCallKey = callKey;
      const toolResult = await dispatchTool(engine, call, depth);
      messages.push({ role: 'tool', tool_call_id: call.id, name: call.name, content: toolResult.text });
      if (toolResult.stop) return { text: toolResult.text, trace: engine.trace };
    }
  }
  return { text: `${pendingText}I have done as much as I can in one go — please ask again.`, trace: engine.trace };
}

// The Gemini adapter sends enum entries as strings (the endpoint requires
// it), so the model may return numeric args as strings ("25" for a bet).
// Coerce those back to numbers using the action's own schema, before
// validation and execution. Harmless for the OpenAI path, which returns
// numbers already.
function coerceArgs(schema, args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return args || {};
  const out = { ...args };
  for (const [key, rule] of Object.entries(schema.properties || {})) {
    const value = out[key];
    if (typeof value === 'string' && (rule.type === 'integer' || rule.type === 'number')) {
      const num = Number(value);
      if (value.trim() !== '' && Number.isFinite(num) && (rule.type === 'number' || Number.isInteger(num))) out[key] = num;
    }
  }
  return out;
}

async function dispatchTool(engine, call, depth) {
  const { name, args } = call;
  // Delegation to another agent in this network.
  if (engine.network.tools.some((a) => a.name === name)) {
    const result = await runAgent(engine, name, (args && args.request) || '', depth + 1);
    return { text: result.text };
  }
  // Peer network on another site: consent first, then load and run it here.
  if (/^https?:\/\//.test(name)) {
    return dispatchPeer(engine, name, (args && args.request) || '');
  }
  // Local site action.
  if (name.startsWith('website_')) {
    const actionName = name.slice('website_'.length);
    const def = engine.registry.get(actionName);
    if (!def) return { text: `Error from tool: no such action: ${actionName}.` };
    const coercedArgs = coerceArgs(def.inputSchema, args || {});
    const check = validateArgs(def.inputSchema, coercedArgs);
    if (!check.ok) return { text: `Error from tool: ${check.reason}` };
    if (def.effect === 'irreversible') {
      let confirmed = false;
      try {
        confirmed = await engine.onActionConfirm([{
          action: actionName, origin: engine.origin, effect: def.effect, arguments: coercedArgs,
        }]);
      } catch (err) {
        return { text: `Error from tool: ${String(err && err.message ? err.message : err)}` };
      }
      if (!confirmed) {
        engine.trace.push({ kind: 'tool', name, status: 'cancelled' });
        return { text: 'Status "cancelled": the visitor declined and nothing happened.' };
      }
    }
    try {
      const result = await def.execute(coercedArgs);
      engine.trace.push({ kind: 'tool', name, status: 'succeeded' });
      return { text: `Status "succeeded": ${JSON.stringify(result)}` };
    } catch (err) {
      // A thrown error means the outcome is unknown: it may or may not have happened.
      engine.trace.push({ kind: 'tool', name, status: 'unknown' });
      return { text: `Status "unknown": ${String(err && err.message ? err.message : err)} Ask the visitor to check the page. Do not retry.` };
    }
  }
  return { text: `Error from tool: unknown tool: ${name}.` };
}

async function dispatchPeer(engine, networkUrl, request) {
  const origin = new URL(networkUrl).origin;
  if (engine.peerPolicy && engine.peerPolicy.mode === 'closed'
    && !(engine.allowedPeers || []).includes(origin)) {
    return { text: `Error from tool: this site does not call ${origin} — it is not in allowed_peers.` };
  }
  if (engine.peerCalls >= MAX_PEER_CALLS_PER_MESSAGE) {
    return { text: 'Error from tool: too many calls to other sites in one message.' };
  }
  const label = (engine.linkLabels && engine.linkLabels[networkUrl]) || origin;
  let decision = 'decline';
  try {
    decision = await engine.onConsent({ origin, label, request: String(request).slice(0, 140) });
  } catch {
    decision = 'decline';
  }
  if (decision !== 'allow' && decision !== 'always') {
    engine.trace.push({ kind: 'consent', origin, decision: 'declined' });
    return { text: 'The user declined to contact that site.' };
  }
  if (decision === 'always') engine.sessionAllowed.add(origin);
  engine.peerCalls += 1;
  engine.trace.push({ kind: 'consent', origin, decision });
  try {
    const base = networkUrl.slice(0, networkUrl.lastIndexOf('/'));
    const networkName = networkUrl.slice(networkUrl.lastIndexOf('/') + 1);
    const manifest = await (await fetch(`${base}/agent-manifest.json`)).json();
    const entry = (manifest.networks || []).find((n) => n.name === networkName);
    if (!entry) return { text: `Error from tool: ${origin} does not publish a network named ${networkName}.` };
    const peerNetwork = await (await fetch(new URL(entry.hocon, `${base}/`).href)).json();
    const peerEngine = { ...engine, network: peerNetwork, peerCalls: 0 };
    const result = await runAgent(peerEngine, entry.front_man, request, 1);
    return { text: result.text };
  } catch (err) {
    return { text: `Error from tool: could not reach ${origin}: ${String(err && err.message ? err.message : err)}` };
  }
}

// ---------------------------------------------------------------------------
// Boot: load the manifest and network, wire the chat UI.
// ---------------------------------------------------------------------------

const SETTINGS_KEY = 'crypto-slots-agent-settings-v1';

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (s && typeof s.providerUrl === 'string' && typeof s.model === 'string') return s;
  } catch { /* fall through */ }
  return null;
}

function defaultConfirm(items) {
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    dialog.className = 'assistant-review';
    const title = document.createElement('h2');
    title.textContent = items.length === 1 ? `Do this on the page?` : 'Do these on the page?';
    const list = document.createElement('pre');
    list.textContent = items.map((i) => `${i.action} (${i.effect})\n${JSON.stringify(i.arguments, null, 2)}`).join('\n');
    const yes = document.createElement('button');
    yes.textContent = 'Yes, do it';
    yes.addEventListener('click', () => dialog.close('yes'));
    const no = document.createElement('button');
    no.textContent = 'No, don\'t';
    no.addEventListener('click', () => dialog.close('no'));
    dialog.addEventListener('close', () => { dialog.remove(); resolve(dialog.returnValue === 'yes'); });
    dialog.append(title, list, yes, no);
    document.body.append(dialog);
    dialog.showModal();
  });
}

function defaultConsent({ origin, label, request }) {
  return new Promise((resolve) => {
    const chat = document.querySelector('#agent-chat');
    const card = document.createElement('div');
    card.className = 'agent-consent';
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', `Allow contact with ${label}?`);
    const title = document.createElement('p');
    title.innerHTML = `<strong>Contact ${label}?</strong> Mara wants to ask the agent network at ${origin} this (first 140 characters):`;
    const quote = document.createElement('p');
    quote.textContent = request;
    const allow = document.createElement('button');
    allow.textContent = 'Allow once';
    allow.addEventListener('click', () => finish('allow'));
    const always = document.createElement('button');
    always.textContent = 'Always allow this site';
    always.addEventListener('click', () => finish('always'));
    const decline = document.createElement('button');
    decline.textContent = 'Decline';
    decline.addEventListener('click', () => finish('decline'));
    function finish(answer) { card.remove(); resolve(answer); }
    card.append(title, quote, allow, always, decline);
    chat.append(card);
    card.scrollIntoView({ block: 'nearest' });
  });
}

async function boot() {
  const status = document.querySelector('#assistant-status');
  // The site files (manifest, network, actions) live at the site root — the
  // page's own directory — not next to this runtime file (app/runtime/).
  // Deriving the base from the page URL is also correct when the site is
  // served from a subpath (e.g. GitHub Pages /Crypto-/app/).
  const siteBase = new URL('./', document.URL).href;
  const manifest = await (await fetch(new URL('agent-manifest.json', siteBase))).json();
  const networkEntry = manifest.networks && manifest.networks[0];
  if (!networkEntry) throw new Error('agent-manifest.json lists no network.');
  const network = await (await fetch(new URL(networkEntry.hocon, siteBase))).json();
  const validation = validateNetwork(network, networkEntry.front_man);
  if (!validation.ok) throw new Error(`Network failed validation: ${validation.errors.join(' ')}`);
  const { SiteActions } = await import(new URL('site-actions.js', siteBase).href);
  const registry = createRegistry();
  SiteActions.registerActions(registry);
  const allowedTools = new Set(manifest.actions ? manifest.actions.agentTools || [] : []);
  for (const name of registry.names()) {
    if (!allowedTools.has(name)) throw new Error(`Action ${name} is registered but not listed in the manifest's agentTools.`);
  }
  const engine = {
    network,
    registry,
    origin: new URL(siteBase).origin,
    maxSteps: network.max_steps || 12,
    replacementStrings: (network.commondefs && network.commondefs.replacement_strings) || {},
    allowedPeers: manifest.allowed_peers || [],
    peerPolicy: manifest.peer_policy || { mode: 'closed' },
    linkLabels: network.link_labels || {},
    sessionAllowed: new Set(),
    peerCalls: 0,
    trace: [],
    onActionConfirm: defaultConfirm,
    onConsent: defaultConsent,
    modelCall: null, // wired below from the settings
  };
  // Inference: default publisher-funded Firebase AI Logic; BYOK overrides it.
  const settings = loadSettings();
  function wireModel() {
    const current = loadSettings();
    if (current && current.apiKey) {
      engine.modelCall = ({ systemInstruction, messages, tools }) => callOpenAI({
        baseUrl: current.providerUrl || 'https://api.openai.com/v1',
        model: current.model || 'gpt-4o-mini',
        apiKey: current.apiKey, messages, tools,
      });
      engine.inUse = `Mara answers with ${current.model || 'your model'} at ${(current.providerUrl || 'https://api.openai.com/v1').replace(/^https?:\/\//, '')} (your key).`;
    } else {
      engine.modelCall = ({ systemInstruction, messages, tools }) => callFirebase({
        model: (manifest.llm_router && manifest.llm_router.model) || network.llm_config.model_name,
        systemInstruction, messages, tools,
      });
      engine.inUse = 'Mara answers with Gemini through Firebase AI Logic, paid by this site — no key needed.';
    }
  }
  wireModel();

  // Chat UI.
  const chat = document.querySelector('#agent-chat');
  const input = document.querySelector('#agent-input');
  const sendBtn = document.querySelector('#agent-send');
  const samples = document.querySelector('#agent-samples');
  const GREETING = 'Hi, I\'m Mara. I can check your balance and my prices, spin the demo slots, sell your collectibles, and verify any spin was fair — all in play CHIPS. What would you like to do?';
  function addMessage(text, who) {
    const div = document.createElement('div');
    div.className = `agent-msg ${who}`;
    div.textContent = text;
    chat.append(div);
    div.scrollIntoView({ block: 'nearest' });
    return div;
  }
  function addTrace(trace) {
    const calls = trace.filter((t) => t.kind === 'tool' || t.kind === 'consent' || t.kind === 'error');
    if (!calls.length) return;
    const details = document.createElement('details');
    details.className = 'agent-trace';
    const summary = document.createElement('summary');
    summary.textContent = 'What Mara did';
    details.append(summary);
    const list = document.createElement('ul');
    for (const t of calls) {
      const li = document.createElement('li');
      li.textContent = t.kind === 'tool' ? `${t.name}: ${t.status}`
        : t.kind === 'consent' ? `Contact ${t.origin}: ${t.decision}`
        : `Error: ${t.detail}`;
      list.append(li);
    }
    details.append(list);
    chat.append(details);
  }
  addMessage(GREETING, 'bot');
  for (const q of networkEntry.sample_queries || []) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'agent-sample';
    chip.textContent = q;
    chip.addEventListener('click', () => { input.value = q; send(); });
    samples.append(chip);
  }
  async function send() {
    const question = input.value.trim();
    if (!question) return;
    input.value = '';
    sendBtn.disabled = true;
    addMessage(question, 'user');
    engine.trace = [];
    engine.peerCalls = 0;
    const thinking = addMessage('Mara is thinking…', 'bot');
    try {
      const result = await runAgent(engine, networkEntry.front_man, question);
      thinking.textContent = result.text;
      addTrace(result.trace);
    } catch (err) {
      thinking.textContent = 'Something went wrong on my side — the page still works directly. Try the buttons above.';
      console.error('Assistant failed', err);
    }
    sendBtn.disabled = false;
    input.focus();
  }
  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });

  // Settings panel.
  const providerInput = document.querySelector('#agent-provider');
  const modelInput = document.querySelector('#agent-model');
  const keyInput = document.querySelector('#agent-key');
  const settingsStatus = document.querySelector('#agent-settings-status');
  if (settings) {
    providerInput.value = settings.providerUrl || '';
    modelInput.value = settings.model || '';
  }
  document.querySelector('#agent-save-settings').addEventListener('click', () => {
    const providerUrl = providerInput.value.trim();
    const model = modelInput.value.trim();
    const apiKey = keyInput.value.trim();
    if (!apiKey) {
      settingsStatus.textContent = 'Enter an API key to use your own provider, or leave the settings empty to use the site-paid model.';
      return;
    }
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ providerUrl, model, apiKey }));
    keyInput.value = '';
    wireModel();
    settingsStatus.textContent = 'Saved. Mara now answers with your provider and key.';
    status.textContent = engine.inUse;
  });
  document.querySelector('#agent-clear-settings').addEventListener('click', () => {
    localStorage.removeItem(SETTINGS_KEY);
    providerInput.value = '';
    modelInput.value = '';
    keyInput.value = '';
    wireModel();
    settingsStatus.textContent = 'Saved setup deleted. Mara answers with the site-paid model.';
    status.textContent = engine.inUse;
  });
  status.textContent = `Assistant connected to this page. ${engine.inUse}`;
  return { engine };
}

export { boot, validateNetwork, createRegistry, validateArgs, expandInstructions, runAgent, websiteTools };
