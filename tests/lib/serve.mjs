// Minimal static file server for the e2e and equivalence tests (no dependencies).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { withBaseTag } from '../../tools/site-base.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.map': 'application/json', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };

// Serves a build folder for the tests.
//   prefix      mount the folder under a path, as the main site does (e.g. '/commslab/'); '/commslab' also serves index.html
//   vercelJson  apply that file's `headers` rules the way Vercel does (a rule applies when its `source` matches the path)
//   baseHref    insert <base href> into index.html (see tools/site-base.mjs)
// Like Vercel's cleanUrls, /x also serves x.html, and /folder serves /folder/index.html (without a redirect).
export function serve(dir, { vercelJson, prefix = '/', baseHref } = {}) {
  const root = path.resolve(dir);
  const rules = vercelJson ? (JSON.parse(fs.readFileSync(vercelJson, 'utf8')).headers || []).map((h) => ({ re: new RegExp('^' + h.source + '$'), headers: h.headers })) : [];
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let rel;
    if (prefix === '/') rel = p;
    else if (p === prefix.slice(0, -1)) rel = '/';
    else if (p.startsWith(prefix)) rel = '/' + p.slice(prefix.length);
    else { res.writeHead(404); res.end('not found'); return; }
    if (rel.endsWith('/')) rel += 'index.html';
    let file = path.join(root, rel);
    if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';
    if (fs.existsSync(file) && fs.statSync(file).isDirectory() && fs.existsSync(path.join(file, 'index.html'))) file = path.join(file, 'index.html');   // /folder serves /folder/index.html, as on Vercel
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    const headers = { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' };
    for (const r of rules) if (r.re.test(p)) for (const { key, value } of r.headers) headers[key.toLowerCase()] = value;
    res.writeHead(200, headers);
    if (baseHref && path.basename(file) === 'index.html') res.end(withBaseTag(fs.readFileSync(file, 'utf8'), baseHref));
    else fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}${prefix}`, origin: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => server.close(r)) })));
}
