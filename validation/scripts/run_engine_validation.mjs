// Runs the engine regression suite in Node and writes validation/results/engine-regression-latest.json.
//   node validation/scripts/run_engine_validation.mjs
// Exits 1 if any case fails or is skipped. The numbers in docs/VALIDATION_REPORT.md are copied from this file, not typed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { runSelfTests } = await import(pathToFileURL(path.join(root, 'src/engine/selftest.js')).href);
const { appCases } = await import(pathToFileURL(path.join(root, 'src/tools/engine-regression-panel.js')).href);
const res = runSelfTests(appCases());
res.node = process.version;
const file = path.join(root, 'validation/results/engine-regression-latest.json');
fs.writeFileSync(file, JSON.stringify(res, null, 1) + '\n');
const by = {}; for (const r of res.results) by[r.category] = (by[r.category] || 0) + 1;
console.log(`${res.passed}/${res.total} cases passed, ${res.failed} failed, ${res.skipped} skipped; ${res.points} values compared`);
console.log('by category:', JSON.stringify(by));
console.log(`max abs error ${res.maxAbsErr.toExponential(2)}, max rel error ${res.maxRelErr.toExponential(2)}, max log error ${res.maxLogErr.toExponential(2)} dB`);
console.log('wrote', path.relative(root, file));
process.exit(res.failed || res.skipped ? 1 : 0);
