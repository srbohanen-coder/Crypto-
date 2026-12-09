// Static server for the agentified site. Unlike `python3 -m http.server`,
// it sends `Access-Control-Allow-Origin: *` on the public agent artifacts
// (manifest, network definition, links, discovery files, bridge), so other
// agent sites can fetch them cross-origin, as the Open Agentic Web MVP
// Profile 0.3 section 3.3 requires. Content-Type is set for .json, .js,
// .html, and .css.
//
// Run: node scripts/serve_site.mjs [site-dir] [port]
// Then open http://localhost:<port>/ (default 8080).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';

const dir = resolve(process.argv[2] || 'app');
const port = Number(process.argv[3] || 8080);
const PUBLIC_AGENT_FILES = new Set([
  'agent-manifest.json', 'agent-mcp.json', 'links.json',
]);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.hocon': 'text/plain; charset=utf-8',
  '.png': 'image/png',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let path = decodeURIComponent(url.pathname);
    if (path === '/') path = '/index.html';
    const file = join(dir, path);
    if (!file.startsWith(dir)) { res.writeHead(403); res.end('Forbidden'); return; }
    const isAgentArtifact = PUBLIC_AGENT_FILES.has(path.slice(1))
      || path.includes('.network.json') || path.endsWith('.hocon')
      || path.startsWith('/.well-known/') || path.startsWith('/bridge/');
    const data = await readFile(file);
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
      ...(isAgentArtifact ? { 'Access-Control-Allow-Origin': '*' } : {}),
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});
server.listen(port, () => console.log(`Serving ${dir} at http://localhost:${port}/`));
