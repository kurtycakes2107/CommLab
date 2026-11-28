// Static analysis of the recovered CommsLab v34 main script: which top-level statement uses which other one,
// and whether the use happens at load time ("eager") or only when a function body later runs ("lazy").
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { ENTRY_LINE } from './module-map.mjs';
import { PATCHES } from './patches.mjs';

const require = createRequire(import.meta.url);
const ts = require('typescript');

export function extractMainScript(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const blocks = [...html.matchAll(/<script data-keep>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  let code = blocks.sort((a, b) => b.length - a.length)[0].replace(/^\n/, '');
  for (const { find, replace, why } of PATCHES) {
    const n = code.split(find).length - 1;
    if (n !== 1) throw new Error(`patch "${why}" matched ${n} times`);
    if (find.split('\n').length !== replace.split('\n').length) throw new Error(`patch "${why}" changes the line count`);
    code = code.replace(find, () => replace);
  }
  return code;
}

export function analyze(code) {
  const FILE = '/virtual/main.js';
  const sf = ts.createSourceFile(FILE, code, ts.ScriptTarget.ES2020, true, ts.ScriptKind.JS);
  const host = ts.createCompilerHost({});
  const origGet = host.getSourceFile.bind(host);
  host.getSourceFile = (f, l, ...r) => (f === FILE ? sf : origGet(f, l, ...r));
  const program = ts.createProgram([FILE], { allowJs: true, checkJs: false, noLib: true, noResolve: true, target: ts.ScriptTarget.ES2020 }, host);
  const checker = program.getTypeChecker();
  const lineOf = (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;

  // ---- statements
  const stmts = [];
  const ownerOfDecl = new Map();
  const ownerOfName = new Map();
  for (const node of sf.statements) {
    const s = lineOf(node.getStart(sf)), e = lineOf(node.end);
    if (s >= ENTRY_LINE) continue;
    if (ts.isExpressionStatement(node) && ts.isStringLiteral(node.expression)) continue; // "use strict"
    const st = { i: stmts.length, node, s, e, names: [], kind: 'expr' };
    if (ts.isFunctionDeclaration(node)) { st.kind = 'fn'; st.names = [node.name.text]; ownerOfDecl.set(node, st.i); }
    else if (ts.isVariableStatement(node)) {
      st.kind = 'var';
      for (const d of node.declarationList.declarations) {
        if (!ts.isIdentifier(d.name)) throw new Error('destructuring at line ' + s);
        st.names.push(d.name.text); ownerOfDecl.set(d, st.i);
      }
    } else if (!ts.isExpressionStatement(node)) throw new Error('unexpected statement ' + ts.SyntaxKind[node.kind] + ' at line ' + s);
    for (const n of st.names) { if (ownerOfName.has(n)) throw new Error('top-level name declared twice: ' + n); ownerOfName.set(n, st.i); }
    st.text = sf.text.slice(node.getStart(sf), node.end);
    stmts.push(st);
  }

  // ---- references
  const isFnLike = (n) => ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n) || ts.isMethodDeclaration(n) || ts.isGetAccessor(n) || ts.isSetAccessor(n) || ts.isConstructorDeclaration(n);
  const ranImmediately = (f) => { let p = f.parent; while (p && ts.isParenthesizedExpression(p)) p = p.parent; return !!p && (ts.isCallExpression(p) || ts.isNewExpression(p)); };
  const FREE_GLOBALS = new Set(['React', 'ReactDOM']);
  const isAssignOp = (k) => k >= ts.SyntaxKind.FirstAssignment && k <= ts.SyntaxKind.LastAssignment;

  for (const st of stmts) {
    st.refs = new Map();      // target stmt -> { eager, call, names:Set }
    st.free = new Set();
    st.assigned = new Set();  // top-level names re-assigned here
    const stack = [];
    const visit = (n) => {
      stack.push(n);
      if (ts.isIdentifier(n)) {
        const p = n.parent;
        const isPropName = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || (ts.isMethodDeclaration(p) && p.name === n);
        if (!isPropName) {
          const sym = ts.isShorthandPropertyAssignment(p) ? checker.getShorthandAssignmentValueSymbol(p) : checker.getSymbolAtLocation(n);
          const owner = (sym?.declarations || []).map((d) => ownerOfDecl.get(d)).find((x) => x !== undefined);
          if (owner !== undefined && owner !== st.i) {
            let eager = true;
            for (let k = stack.length - 2; k >= 0; k--) {
              const a = stack[k];
              if (isFnLike(a) && (ts.isFunctionDeclaration(a) || !ranImmediately(a))) { eager = false; break; }
              if (a === st.node) break;
            }
            const call = ts.isCallExpression(p) && (p.expression === n || p.arguments.includes(n));
            const r = st.refs.get(owner) || { eager: false, call: false, names: new Set() };
            r.eager ||= eager; r.call ||= eager && call; r.names.add(n.text);
            st.refs.set(owner, r);
            if ((ts.isBinaryExpression(p) && p.left === n && isAssignOp(p.operatorToken.kind)) || ((ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) && (p.operator === ts.SyntaxKind.PlusPlusToken || p.operator === ts.SyntaxKind.MinusMinusToken))) st.assigned.add(n.text);
          } else if (owner === undefined && !sym && FREE_GLOBALS.has(n.text)) st.free.add(n.text);
        }
      }
      ts.forEachChild(n, visit);
      stack.pop();
    };
    visit(st.node);
  }

  // ---- roots mutated by expression statements
  const rootName = (e) => {
    while (e) {
      if (ts.isIdentifier(e)) return e.text;
      if (ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e) || ts.isCallExpression(e) || ts.isNonNullExpression(e) || ts.isParenthesizedExpression(e)) e = e.expression;
      else if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.EqualsToken) return [rootName(e.left), rootName(e.right)].flat().filter(Boolean);
      else return null;
    }
    return null;
  };
  for (const st of stmts) {
    st.written = new Set();
    if (st.kind !== 'expr') continue;
    const add = (r) => { for (const x of [].concat(r || [])) if (ownerOfName.has(x)) st.written.add(x); };
    const walk = (n) => {
      if (ts.isBinaryExpression(n) && isAssignOp(n.operatorToken.kind)) add(rootName(n.left));
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)) {
        const c = n.expression;
        if (ts.isIdentifier(c.expression) && c.expression.text === 'Object' && n.arguments[0]) add(rootName(n.arguments[0]));
        else add(rootName(c.expression));
      }
      if (isFnLike(n) && !ranImmediately(n)) return;
      ts.forEachChild(n, walk);
    };
    walk(st.node);
  }

  // ---- eager targets, with the body of an eagerly *called* top-level function counted as eager too
  const closure = new Map();
  const closureOf = (i) => {
    if (closure.has(i)) return closure.get(i);
    const out = new Set(); const dfs = (k) => { for (const t of stmts[k].refs.keys()) { if (out.has(t)) continue; out.add(t); if (stmts[t].kind === 'fn') dfs(t); } };
    dfs(i); out.delete(i); closure.set(i, out); return out;
  };
  for (const st of stmts) {
    st.eagerTargets = new Set();
    for (const [t, r] of st.refs) if (r.eager) { st.eagerTargets.add(t); if (r.call && stmts[t].kind === 'fn') for (const c of closureOf(t)) st.eagerTargets.add(c); }
  }

  // ---- ordering constraints between statements that touch the same namespace object
  const touches = new Map();
  const touch = (n, i, write) => { if (!touches.has(n)) touches.set(n, []); touches.get(n).push({ i, write }); };
  for (const st of stmts) {
    const reads = new Set();
    for (const t of st.eagerTargets) if (stmts[t].kind === 'var') stmts[t].names.forEach((n) => reads.add(n));
    if (st.kind === 'var') st.names.forEach((n) => touch(n, st.i, true));
    for (const w of st.written) touch(w, st.i, true);
    for (const r of reads) if (!st.written.has(r)) touch(r, st.i, false);
  }
  const orderEdges = []; // [later, earlier]: `later` must be evaluated after `earlier`
  for (const [, list] of touches) {
    list.sort((a, b) => a.i - b.i);
    let lastWrite = null, readsSince = [];
    for (const t of list) {
      if (t.write) { if (lastWrite !== null && lastWrite !== t.i) orderEdges.push([t.i, lastWrite]); for (const r of readsSince) if (r !== t.i) orderEdges.push([t.i, r]); lastWrite = t.i; readsSince = []; }
      else { if (lastWrite !== null && lastWrite !== t.i) orderEdges.push([t.i, lastWrite]); readsSince.push(t.i); }
    }
  }
  return { sf, stmts, ownerOfName, orderEdges, touches };
}
