// Minimal static file server for the e2e and equivalence tests (no dependencies).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.map': 'application/json', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };

// With { vercelJson } the response headers of that file are applied the way Vercel does (rules whose `source` matches the path).
export function serve(dir, { vercelJson } = {}) {
  const root = path.resolve(dir);
  const rules = vercelJson ? (JSON.parse(fs.readFileSync(vercelJson, 'utf8')).headers || []).map((h) => ({ re: new RegExp('^' + h.source + '$'), headers: h.headers })) : [];
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(root, p);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    const headers = { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' };
    for (const r of rules) if (r.re.test(p)) for (const { key, value } of r.headers) headers[key.toLowerCase()] = value;
    res.writeHead(200, headers);
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise((r) => server.close(r)) })));
}
