#!/usr/bin/env node
// One-off migration tool: recover modular source from the CommsLab v34 single-file build.
//
//   node tools/migrate/split.mjs legacy/commslab-v34.html src
//
// 1. analyze.mjs parses the v34 main script with the TypeScript compiler API and resolves every identifier with the
//    type checker, so a local variable that shares a name with a top-level binding is never confused with it. It
//    classifies each use as eager (runs while the module loads) or lazy (inside a function body, runs later).
// 2. Statements are assigned to modules from module-map.mjs (stretches of the original, in the original order).
// 3. ES modules may import each other in cycles, but cycles must not change what happens at load time. The tool
//    therefore computes what must be evaluated before what (eager uses, and the original relative order of any
//    statements that touch the same shared table such as DEP or AUD.items), *simulates* the ES-module evaluation
//    order, and repairs it by adding load-order imports. Only if that fails does it merge two modules.
// 4. It writes one file per module (imports/exports generated, statement text copied verbatim) plus src/main.js.
//
// The generated source is the new source of truth and is edited by hand from here on. This script is kept as a
// record of how it was derived.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { MODULES } from './module-map.mjs';
import { POST_EDITS } from './patches.mjs';
import { extractMainScript, analyze } from './analyze.mjs';

const [htmlPath, outDir] = process.argv.slice(2);
if (!htmlPath || !outDir) { console.error('usage: split.mjs <v34.html> <outDir>'); process.exit(2); }

const { sf, stmts, ownerOfName, orderEdges } = analyze(extractMainScript(htmlPath));
const log = [];

// ---------------------------------------------------------------- module assignment
// Several stretches may name the same file (a module made of non-contiguous stretches); they share one module id.
const FILES = [...new Set(MODULES.map((m) => m[1]))];
const DESC = new Map(); MODULES.forEach((m) => { if (m[2] && !DESC.has(m[1])) DESC.set(m[1], m[2]); });
const modOf = (line) => { let m = 0; for (let k = 0; k < MODULES.length; k++) if (line >= MODULES[k][0]) m = k; return FILES.indexOf(MODULES[m][1]); };
for (const st of stmts) st.mod = modOf(st.s);
const parent = FILES.map((_, i) => i);
const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
const mergedInto = new Map(); // root -> [files folded in]
const union = (a, b, why) => {
  a = find(a); b = find(b); if (a === b) return;
  const keep = Math.min(a, b), drop = Math.max(a, b); parent[drop] = keep;
  mergedInto.set(keep, [...(mergedInto.get(keep) || []), FILES[drop], ...(mergedInto.get(drop) || [])]);
  log.push(`merge ${FILES[drop]} -> ${FILES[keep]}: ${why}`);
};
const modId = (st) => find(st.mod);

// init-less `var a, b, c;` stubs are re-declared inside the module that uses them
const stubStmts = stmts.filter((s) => s.kind === 'var' && s.node.declarationList.declarations.every((d) => !d.initializer));
const stubHome = new Map(); // name -> original module id
for (const stub of stubStmts) {
  stub.dropped = true;
  for (const name of stub.names) {
    const users = stmts.filter((s) => s !== stub && s.refs.get(stub.i)?.names.has(name));
    if (!users.length) { stubHome.set(name, stub.mod); continue; }
    stubHome.set(name, users[0].mod);
    for (const u of users.slice(1)) union(users[0].mod, u.mod, `stub ${name} is used in both`);
  }
}
const isStubRef = (t) => stmts[t].dropped;

// a top-level binding that is re-assigned from another module cannot be an import: keep both in one module
for (const st of stmts) for (const n of st.assigned) {
  const o = stmts[ownerOfName.get(n)];
  if (!o.dropped && modId(o) !== modId(st)) union(o.mod, st.mod, `${n} is re-assigned outside the module that declares it`);
}

// ---------------------------------------------------------------- what must be evaluated before what
const live = stmts.filter((s) => !s.dropped);
function buildGraph() {
  const need = new Map(), uses = new Map();  // module -> Set(modules)
  const add = (m, a, b) => { if (a === b) return; if (!m.has(a)) m.set(a, new Set()); m.get(a).add(b); };
  const why = new Map(); // "a>b" -> description of the first statement pair that causes it
  const useWhy = new Map();
  for (const st of live) {
    const a = modId(st);
    for (const [t, r] of st.refs) { if (isStubRef(t)) continue; const b = modId(stmts[t]); add(uses, a, b); if (a !== b && !useWhy.has(a + '>' + b)) useWhy.set(a + '>' + b, `${[...r.names][0]} at line ${st.s}${r.eager ? ' (load time)' : ''}`); if (r.eager) { add(need, a, b); why.set(a + '>' + b, why.get(a + '>' + b) || `eager use at line ${st.s} of ${[...r.names][0]}`); } }
    for (const t of st.eagerTargets) { if (isStubRef(t)) continue; const b = modId(stmts[t]); add(need, a, b); why.set(a + '>' + b, why.get(a + '>' + b) || `load-time call at line ${st.s} reaches ${stmts[t].names[0] || 'statement@' + stmts[t].s}`); add(uses, a, b); }
  }
  for (const [x, y] of orderEdges) { if (stmts[x].dropped || stmts[y].dropped) continue; const a = modId(stmts[x]), b = modId(stmts[y]); add(need, a, b); why.set(a + '>' + b, why.get(a + '>' + b) || `statements at lines ${stmts[y].s} and ${stmts[x].s} touch the same shared table, in that order`); add(uses, a, b); }
  return { need, uses, why, useWhy };
}
const sccs = (nodes, edges) => {
  let idx = 0; const index = new Map(), low = new Map(), on = new Set(), S = [], out = [];
  const strong = (v) => { index.set(v, idx); low.set(v, idx); idx++; S.push(v); on.add(v);
    for (const w of edges.get(v) || []) { if (!index.has(w)) { strong(w); low.set(v, Math.min(low.get(v), low.get(w))); } else if (on.has(w)) low.set(v, Math.min(low.get(v), index.get(w))); }
    if (low.get(v) === index.get(v)) { const c = []; let w; do { w = S.pop(); on.delete(w); c.push(w); } while (w !== v); out.push(c); } };
  for (const v of nodes) if (!index.has(v)) strong(v);
  return out;
};

// 1) modules that need each other at load time cannot be separated
for (let round = 0; round < 100; round++) {
  const { need, why } = buildGraph();
  const nodes = [...new Set(live.map(modId))];
  const bad = sccs(nodes, need).filter((c) => c.length > 1);
  if (!bad.length) break;
  for (const c of bad) { const note = c.slice(0, 2).map((x, k, a) => why.get(x + '>' + a[(k + 1) % a.length]) || '').filter(Boolean)[0] || 'mutual load-time dependency'; for (let i = 1; i < c.length; i++) union(c[0], c[i], note); }
}

// 2) strict rule: if X must be evaluated after Y, then Y must not (even lazily) import X, directly or through other
//    modules. Then no choice of entry module can ever evaluate X before Y, so every module can be imported on its own
//    (tests do this) and the result does not depend on the order of the imports in main.js.
{
  const { need, uses, why, useWhy } = buildGraph();
  const reach = (from) => { const seen = new Set([from]); const q = [from]; while (q.length) { const v = q.pop(); for (const w of uses.get(v) || []) if (!seen.has(w)) { seen.add(w); q.push(w); } } return seen; };
  const R = new Map([...new Set(live.map(modId))].map((m) => [m, reach(m)]));
  const bad = [];
  for (const [x, ys] of need) for (const y of ys) if (R.get(y).has(x)) bad.push([x, y]);
  if (bad.length && !process.argv.includes('--repair')) {
    console.error(`${bad.length} module pair(s) depend on their evaluation order through an import cycle:`);
    const pathTo = (from, to) => { const prev = new Map([[from, null]]); const q = [from]; while (q.length && !prev.has(to)) { const v = q.shift(); for (const w of uses.get(v) || []) if (!prev.has(w)) { prev.set(w, v); q.push(w); } } const p = []; for (let v = to; v !== null; v = prev.get(v)) p.unshift(v); return p; };
    for (const [x, y] of bad) { const p = pathTo(y, x); console.error(`  ${FILES[x]} must run after ${FILES[y]} (${why.get(x + '>' + y)}), but ${FILES[y]} reaches it again: ${p.map((m) => FILES[m]).join(' > ')}\n      first step ${FILES[p[0]]} > ${FILES[p[1]]}: ${useWhy.get(p[0] + '>' + p[1])}`); }
    console.error('Adjust tools/migrate/module-map.mjs (usually: keep data and stores in lower modules than the UI that uses them), or pass --repair to fix it with load-order imports.');
    process.exit(1);
  }
}

// ---------------------------------------------------------------- simulate ES-module evaluation, repair load order
const entryName = '<entry>';
let g = buildGraph();
const modules = [...new Set(live.map(modId))];
const startLine = new Map(modules.map((m) => [m, Math.min(...live.filter((s) => modId(s) === m).map((s) => s.s))]));
// topological rank (dependencies first)
const rank = new Map(); { const seen = new Set(); const visit = (m) => { if (seen.has(m)) return; seen.add(m); for (const d of [...(g.need.get(m) || [])].sort((a, b) => startLine.get(a) - startLine.get(b))) visit(d); rank.set(m, rank.size); }; [...modules].sort((a, b) => startLine.get(a) - startLine.get(b)).forEach(visit); }
// import lists: module -> ordered array of imported modules (static uses + synthetic load-order imports)
const imports = new Map(modules.map((m) => [m, []]));
const synthetic = new Map(modules.map((m) => [m, new Set()]));
const byRankDesc = (a, b) => rank.get(b) - rank.get(a);
for (const m of modules) imports.set(m, [...(g.uses.get(m) || [])].sort(byRankDesc));
// closure targets that are not directly imported still need to be evaluated first
for (const m of modules) for (const b of g.need.get(m) || []) if (!imports.get(m).includes(b)) { imports.get(m).push(b); synthetic.get(m).add(b); }
let entryOrder = [...modules].sort(byRankDesc);
const importedBy = (m) => m;

function simulate() {
  const order = [], state = new Map(), parentOf = new Map();
  const visit = (m, from) => { state.set(m, 1); parentOf.set(m, from); for (const d of (m === entryName ? entryOrder : imports.get(m))) if (!state.has(d)) visit(d, m); state.set(m, 2); if (m !== entryName) order.push(m); };
  visit(entryName, null);
  const pos = new Map(order.map((m, i) => [m, i]));
  const violations = [];
  for (const [x, ys] of g.need) for (const y of ys) if (pos.get(y) > pos.get(x)) violations.push([x, y]);
  return { pos, parentOf, violations, order };
}
let repairs = 0;
for (let it = 0; it < 400; it++) {
  const { parentOf, violations } = simulate();
  if (!violations.length) break;
  const [x, y] = violations[0];                       // x needs y first, but y was still being entered when x ran
  const p = parentOf.get(y);                          // the module through which y was reached
  const list = p === entryName ? entryOrder : imports.get(p);
  const iy = list.indexOf(y); const ix = list.indexOf(x);
  if (p !== x && (ix === -1 || ix > iy)) {              // enter x before y
    if (ix !== -1) list.splice(ix, 1);
    list.splice(list.indexOf(y), 0, x);
    if (p !== entryName && !(g.uses.get(p) || new Set()).has(x)) synthetic.get(p).add(x);
    repairs++; continue;
  }
  // could not repair by ordering: merge the two modules
  union(x, y, `load-order conflict that import ordering cannot fix (${g.why.get(x + '>' + y) || 'eager use'})`);
  throw new Error('merge during repair: rerun the tool (module map or analysis needs attention): ' + log.slice(-1));
}
const final = simulate();
if (final.violations.length) throw new Error('unresolved load-order violations: ' + final.violations.length);
log.push(`load order: ${modules.length} modules, ${repairs} order repairs, ${[...synthetic.values()].reduce((n, s) => n + s.size, 0)} load-order-only imports`);

// ---------------------------------------------------------------- emit
const fileOf = (m) => FILES[m];
const descOf = (m) => DESC.get(FILES[m]) || '';
const rel = (from, to) => { let r = path.posix.relative(path.posix.dirname(from), to); if (!r.startsWith('.')) r = './' + r; return r; };
const stmtsOf = new Map(modules.map((m) => [m, live.filter((s) => modId(s) === m)]));
const exportsOf = new Map(modules.map((m) => [m, new Set()]));
const namesFrom = new Map(modules.map((m) => [m, new Map()])); // module -> (target module -> Set(names))
const stubDecl = new Map(modules.map((m) => [m, []]));
for (const [name, home] of stubHome) stubDecl.get(find(home))?.push(name);
for (const st of live) {
  const m = modId(st);
  for (const [t, r] of st.refs) {
    if (isStubRef(t)) continue; const tm = modId(stmts[t]); if (tm === m) continue;
    const nm = namesFrom.get(m); if (!nm.has(tm)) nm.set(tm, new Set());
    for (const n of r.names) { nm.get(tm).add(n); exportsOf.get(tm).add(n); }
  }
}
if (fs.existsSync(outDir) && fs.readdirSync(outDir).length && !process.argv.includes('--force')) {
  console.error(`${outDir} already exists. The source in src/ has been edited by hand since the split: re-running would overwrite it. Pass --force only to regenerate into a scratch directory.`);
  process.exit(1);
}
fs.rmSync(outDir, { recursive: true, force: true });
const sizes = [];
for (const m of modules) {
  const list = stmtsOf.get(m); const file = fileOf(m);
  const lines = [`// ${descOf(m)}`, `// Recovered from CommsLab v34 (main script lines ${list[0].s}-${list.at(-1).e}${(mergedInto.get(m) || []).length ? '; also ' + mergedInto.get(m).join(', ') : ''}).`];
  if (list.some((s) => s.free.has('React'))) lines.push("import * as React from 'react';");
  for (const d of imports.get(m)) {
    const names = namesFrom.get(m).get(d);
    if (names && names.size) lines.push(`import { ${[...names].sort().join(', ')} } from '${rel(file, fileOf(d))}';`);
    else lines.push(`import '${rel(file, fileOf(d))}'; // load order: ${fileOf(d)} must be evaluated first`);
  }
  if (stubDecl.get(m).length) lines.push(`var ${stubDecl.get(m).join(', ')};`);
  lines.push('');
  const ex = exportsOf.get(m);
  // every top-level declaration is exported: tests import the physics and data directly, and production builds tree-shake
  for (const st of list) lines.push(st.kind !== 'expr' ? 'export ' + st.text : st.text);
  const exStubs = stubDecl.get(m);
  if (exStubs.length) lines.push(`export { ${exStubs.join(', ')} };`);
  fs.mkdirSync(path.dirname(path.join(outDir, file)), { recursive: true });
  fs.writeFileSync(path.join(outDir, file), lines.join('\n') + '\n');
  sizes.push([file, list.at(-1).e - list[0].s + 1]);
}
const appM = modId(stmts[ownerOfName.get('App')]);
{ const f = path.join(outDir, fileOf(appM)); const t = fs.readFileSync(f, 'utf8'); if (!/^export function App\b/m.test(t)) fs.writeFileSync(f, t.replace(/^function App\b/m, 'export function App')); }
// styles: block 1 is the pre-compiled utility subset, block 2 the hand-written theme (both were <style data-keep>)
const styles = [...fs.readFileSync(htmlPath, 'utf8').matchAll(/<style data-keep>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
fs.mkdirSync(path.join(outDir, 'styles'), { recursive: true });
fs.writeFileSync(path.join(outDir, 'styles/utilities.css'), '/* Utility classes used by the recovered v34 code (a pre-compiled Tailwind subset). */\n' + styles[0].trim() + '\n');
fs.writeFileSync(path.join(outDir, 'styles/theme.css'), styles[1].trim() + '\n');
const all = [
  '// Loads every module of the app, in an order that builds the shared tables (practice problems, content-review register)',
  '// exactly as the v34 single-file build did. Importing this file runs no UI, so tests can use it; src/main.js renders.',
  '// Generated by tools/migrate/split.mjs; keep new modules listed here.',
  ...entryOrder.map((m) => (m === appM ? `export { App } from '${rel('all.js', fileOf(m))}';` : `import '${rel('all.js', fileOf(m))}';`)),
  '',
];
fs.writeFileSync(path.join(outDir, 'all.js'), all.join('\n'));
const entry = [
  '// CommsLab entry point: styles, every module, then render.',
  "import * as React from 'react';",
  "import * as ReactDOM from 'react-dom/client';",
  "import './styles/utilities.css';",
  "import './styles/theme.css';",
  "import { App } from './all.js';",
  '',
  "ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App, null));",
  '',
];
fs.writeFileSync(path.join(outDir, 'main.js'), entry.join('\n'));
for (const { file, find, replace } of POST_EDITS) {
  const f = path.join(outDir, file); const txt = fs.readFileSync(f, 'utf8');
  if (txt.split(find).length !== 2) throw new Error(`post edit for ${file} did not match exactly once: ${find}`);
  fs.writeFileSync(f, txt.replace(find, () => replace));
}
execFileSync(process.execPath, [path.join(path.dirname(new URL(import.meta.url).pathname), '../gen-icons.mjs'), outDir], { stdio: 'inherit' });
console.log(`modules: ${modules.length} (planned ${FILES.length}), statements: ${live.length}`);
log.forEach((l) => console.log('  ' + l));
sizes.sort((a, b) => a[0].localeCompare(b[0])).forEach(([f, n]) => console.log(String(n).padStart(6), f));
