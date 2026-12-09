// Conformance check for the Virtual Crypto Slots open agentic website,
// against the Open Agentic Web MVP Profile 0.3 (18 Nov 2026), sections 2.1
// (minimum network content) and 3.3 (minimum public files), plus the
// challenge's submission requirements (Devpost rules, section 4).
//
// Checks the published artifacts only — it does not run the model loop.
// Run: node scripts/check-conformance.mjs [site-dir]
// Exit 0 when every check passes, 1 otherwise.
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dir = resolve(process.argv[2] || 'app');
let failures = 0;
function check(ok, label, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}
function readJson(name) {
  const raw = readFileSync(join(dir, name), 'utf8');
  return JSON.parse(raw);
}

// --- Section 3.3: minimum public files ---
const manifestPath = join(dir, 'agent-manifest.json');
check(existsSync(manifestPath), 'agent-manifest.json is published');
const manifest = readJson('agent-manifest.json');
check(Array.isArray(manifest.networks) && manifest.networks.length >= 1, 'manifest lists at least one network');
const entry = manifest.networks[0];
check(typeof entry.name === 'string' && entry.name, 'network has a name', entry.name);
check(typeof entry.front_man === 'string' && entry.front_man, 'network has a front agent (front_man)', entry.front_man);
check(typeof entry.hocon === 'string' && entry.hocon, 'network declares its definition location', entry.hocon);
check(existsSync(join(dir, entry.hocon)), 'network definition file exists at the declared location', entry.hocon);
check(manifest.llm_router && typeof manifest.llm_router === 'object', 'manifest declares LLM router metadata');
check(manifest.peer_policy && typeof manifest.peer_policy.mode === 'string', 'manifest declares a peer policy', manifest.peer_policy?.mode);
check(Array.isArray(manifest.allowed_peers), 'manifest declares allowed_peers');
check(existsSync(join(dir, 'links.json')), 'links.json (peer-network link map) is published');
check(existsSync(join(dir, 'agent-mcp.json')), 'agent-mcp.json discovery file is published');
check(existsSync(join(dir, '.well-known', 'nsdeploy.json')), '.well-known/nsdeploy.json discovery file is published');
check(existsSync(join(dir, '.well-known', 'nsdeploy-agent.json')), '.well-known/nsdeploy-agent.json discovery file is published');

// --- Section 2.1: minimum network content ---
const network = readJson(entry.hocon.replace(/^\.\//, ''));
check(network.metadata && typeof network.metadata.description === 'string', 'network has a description');
check(network.llm_config && typeof network.llm_config.model_name === 'string', 'network declares a model hint', network.llm_config?.model_name);
check(Array.isArray(network.tools) && network.tools.length >= 1, 'network defines at least one agent');
const names = new Set(network.tools.map((a) => a.name));
check(names.size === network.tools.length, 'agent names are unique');
check(names.has(entry.front_man), 'front agent is defined in the network', entry.front_man);
for (const agent of network.tools) {
  check(typeof agent.function?.description === 'string', `agent ${agent.name} has a function description`);
  check(agent.function?.parameters?.properties?.request, `agent ${agent.name} takes a "request" input`);
  check(typeof agent.instructions === 'string' && agent.instructions.length > 0, `agent ${agent.name} has instructions`);
  check(Array.isArray(agent.tools), `agent ${agent.name} lists its tools`);
  for (const ref of agent.tools) {
    check(names.has(ref) || /^https?:\/\//.test(ref), `agent ${agent.name} tool reference resolves`, ref);
  }
}
// No unresolved template markers.
const networkText = JSON.stringify(network);
check(!networkText.includes('<') || !/<[A-Z_]+>/.test(networkText), 'network has no leftover <...> template markers');
check(!networkText.includes('TODO'), 'network has no leftover TODO markers');

// --- Runtime and interface (challenge submission requirements) ---
check(existsSync(join(dir, 'runtime', 'runtime.js')), 'runtime file exists', 'runtime/runtime.js');
check(existsSync(join(dir, 'site-actions.js')), 'site actions module exists', 'site-actions.js');
check(existsSync(join(dir, 'site.js')), 'assistant mount exists', 'site.js');
const html = readFileSync(join(dir, 'index.html'), 'utf8');
for (const id of ['agent-chat', 'agent-input', 'agent-send', 'agent-samples', 'assistant-status', 'agent-provider', 'agent-model', 'agent-key']) {
  check(html.includes(`id="${id}"`), `interface element present in index.html`, `#${id}`);
}
check(html.includes('runtime/runtime.js') || html.includes('site.js'), 'index.html loads the assistant');

// --- Manifest / network / actions consistency ---
const actionNames = new Set(manifest.actions?.agentTools || []);
check(actionNames.size > 0, 'manifest lists agentTools');
const siteActionsSrc = readFileSync(join(dir, 'site-actions.js'), 'utf8');
for (const name of actionNames) {
  check(siteActionsSrc.includes(`name: '${name}'`), `site-actions.js registers ${name}`);
}
const registered = [...siteActionsSrc.matchAll(/name: '([a-z_]+)'/g)].map((m) => m[1]);
for (const name of registered) {
  check(actionNames.has(name), `registered action ${name} is listed in the manifest`);
}
check(existsSync(join(dir, 'bridge', 'action-bridge.html')), 'bridge page exists', 'bridge/action-bridge.html');
check(existsSync(join(dir, 'bridge', 'bridge-actions.js')), 'bridge actions module exists', 'bridge/bridge-actions.js');
check(existsSync(join(dir, 'bridge', 'agent-manifest.json')), 'bridge manifest exists', 'bridge/agent-manifest.json');

// --- No secrets in published files ---
const published = ['agent-manifest.json', 'links.json', 'agent-mcp.json', entry.hocon.replace(/^\.\//, ''), 'crypto_slots.hocon', 'site-actions.js', 'runtime/runtime.js'];
const secretPattern = /(api[_-]?key|secret|password|token)\s*[:=]\s*['"][A-Za-z0-9_\-]{16,}['"]/i;
for (const file of published) {
  const text = readFileSync(join(dir, file), 'utf8');
  check(!secretPattern.test(text), `no secret-looking value in ${file}`);
}

console.log(failures === 0 ? '\nAll conformance checks passed.' : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
