// Finds identifiers that are used but never declared: the typical result of moving code between modules and forgetting an
// import ("NrDo is not defined" only shows when that screen is opened). Uses the parser that ships with Vite, so there is no
// extra dependency.
//
// This is a small scope analysis, not a linter. It follows the rules that matter for this code base:
//   * imports, var / let / const, function and class declarations, parameters (with defaults, destructuring and rest), catch
//     parameters, named function expressions and `arguments` declare names in the scope they belong to;
//   * `var` and function declarations are hoisted to the enclosing function (or module) scope, and a module-level
//     declaration is visible before it appears in the file;
//   * object keys, member names (a.b), labels, and import / export specifier names are not references.
// It errs on the side of silence: a `let` or `const` in a nested block is treated as visible in the whole function, and `with`
// and `eval` are not understood. A name it reports is therefore really missing (or a browser global missing from the list the
// caller passes in).
import { parseAst } from 'vite';
import vm from 'node:vm';

// The names of the ECMAScript built-ins (Object, Math, Promise, ...), taken from a fresh context so that Node-only names such
// as `process` or `Buffer` are not accepted by accident.
export const ES_GLOBALS = new Set(vm.runInNewContext('Object.getOwnPropertyNames(globalThis)'));

function patternNames(p, add) {
  if (!p) return;
  switch (p.type) {
    case 'Identifier': add(p.name); break;
    case 'ObjectPattern': p.properties.forEach((q) => patternNames(q.type === 'RestElement' ? q.argument : q.value, add)); break;
    case 'ArrayPattern': p.elements.forEach((e) => patternNames(e, add)); break;
    case 'RestElement': patternNames(p.argument, add); break;
    case 'AssignmentPattern': patternNames(p.left, add); break;
  }
}

const isFunction = (n) => n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression';
const children = (n) => Object.keys(n).flatMap((k) => { const v = n[k]; return Array.isArray(v) ? v : [v]; }).filter((c) => c && typeof c.type === 'string');

// Declares into `scope` everything a function body (or the module) hoists: var, function, class, import.
function hoist(root, scope) {
  (function walk(n, isRoot) {
    if (n.type === 'VariableDeclaration') n.declarations.forEach((d) => patternNames(d.id, (x) => scope.add(x)));
    if ((n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') && n.id) scope.add(n.id.name);
    if (n.type === 'ImportDeclaration') n.specifiers.forEach((s) => scope.add(s.local.name));
    if (!isRoot && (isFunction(n) || n.type === 'ClassBody')) return;     // another scope: its own declarations are not ours
    children(n).forEach((c) => walk(c, false));
  })(root, true);
}

/** Names used in `code` (an ES module) that no enclosing scope declares, in order of first use, without duplicates. */
export function findUndefinedNames(code) {
  const ast = parseAst(code);
  const used = new Set();

  function visitPattern(p, chain) {          // default values and computed keys inside a pattern are expressions
    if (!p) return;
    if (p.type === 'AssignmentPattern') { visitPattern(p.left, chain); visit(p.right, chain); }
    else if (p.type === 'ObjectPattern') p.properties.forEach((q) => (q.type === 'RestElement' ? visitPattern(q.argument, chain) : (q.computed && visit(q.key, chain), visitPattern(q.value, chain))));
    else if (p.type === 'ArrayPattern') p.elements.forEach((e) => visitPattern(e, chain));
    else if (p.type === 'RestElement') visitPattern(p.argument, chain);
  }

  function visit(n, chain) {
    if (!n || typeof n.type !== 'string') return;
    switch (n.type) {
      case 'Identifier':
        if (!chain.some((s) => s.has(n.name))) used.add(n.name);
        return;
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': {
        const s = new Set(['arguments']);
        if (n.type === 'FunctionExpression' && n.id) s.add(n.id.name);
        n.params.forEach((p) => patternNames(p, (x) => s.add(x)));
        if (n.body.type === 'BlockStatement') hoist(n.body, s);
        const c = [...chain, s];
        n.params.forEach((p) => visitPattern(p, c));
        visit(n.body, c);
        return;
      }
      case 'ClassExpression': case 'ClassDeclaration': {
        const c = [...chain, new Set(n.id ? [n.id.name] : [])];
        visit(n.superClass, c); visit(n.body, c);
        return;
      }
      case 'BlockStatement': case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': case 'SwitchStatement': {
        const s = new Set();
        const declare = (st) => { if (st && st.type === 'VariableDeclaration') st.declarations.forEach((d) => patternNames(d.id, (x) => s.add(x))); };
        const body = Array.isArray(n.body) ? n.body : [];
        body.forEach(declare); declare(n.init); declare(n.left);
        if (n.type === 'SwitchStatement') n.cases.forEach((cs) => cs.consequent.forEach(declare));
        body.forEach((st) => { if ((st.type === 'ClassDeclaration' || st.type === 'FunctionDeclaration') && st.id) s.add(st.id.name); });
        const c = [...chain, s];
        children(n).forEach((k) => visit(k, c));
        return;
      }
      case 'CatchClause': { const s = new Set(); patternNames(n.param, (x) => s.add(x)); visit(n.body, [...chain, s]); return; }
      case 'MemberExpression': visit(n.object, chain); if (n.computed) visit(n.property, chain); return;
      case 'Property': case 'PropertyDefinition': case 'MethodDefinition': if (n.computed) visit(n.key, chain); if (n.value) visit(n.value, chain); return;
      case 'LabeledStatement': visit(n.body, chain); return;
      case 'BreakStatement': case 'ContinueStatement': case 'ImportDeclaration': case 'ExportSpecifier': return;
      case 'ExportNamedDeclaration': if (n.declaration) visit(n.declaration, chain); return;
      case 'VariableDeclarator': visitPattern(n.id, chain); visit(n.init, chain); return;
    }
    children(n).forEach((c) => visit(c, chain));
  }

  const moduleScope = new Set();
  hoist(ast, moduleScope);
  visit(ast, [moduleScope]);
  return [...used];
}
