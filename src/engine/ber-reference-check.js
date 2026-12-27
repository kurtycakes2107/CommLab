// The in-page comparison of the application with the independent BER reference values (src/engine/ber-reference-data.js, REFERENCE_NUMERICAL).
// It uses the FROZEN tolerances T1, T3 to T9 of docs/validation/VALIDATION_PLAN.md and covers a compact subset (21 cells x 9 quantities + 12 bounds x 3 + 6 sizes).
// The full comparison (1,300+ rows, the simulations, the negative controls) is validation/scripts/run_ber_validation.mjs.
import { BER_REFERENCE } from './ber-reference-data.js';
import * as B from './ber-validation.js';

const EPS = 2.220446049250313e-16;
const num = (x) => (typeof x === 'string' ? Number.parseFloat(x) : x);

/** Compare the application with the reference values; returns every row so that nothing is summarised away. */
export function compareWithReference(REF = BER_REFERENCE) {
  const rows = [];
  const add = (group, id, quantity, app, ref, tol, kind) => {
    const residual = app - ref, ok = kind === 'exact' ? app === ref : Number.isFinite(residual) && Math.abs(residual) <= tol;
    rows.push({ group, id, quantity, app, ref, residual: Number.isFinite(residual) ? residual : null, tolerance: tol, toleranceKind: kind, ok });
  };
  for (const e of REF.extended) {
    const x2 = (10 ** (e.ebn0Db / 10)) * B.cosDeg(e.phaseDeg) ** 2, p = B.berBpskPhase(e.ebn0Db, e.phaseDeg), cov = B.coverageOfBounds(e.N, p, 0.95);
    add('p (T1)', e.id, 'p = 1/2 erfc(sqrt(gamma) cos phi)', p, e.p, 1e-13, 'abs');
    add('ln P(K=0) (T3)', e.id, 'ln P(K=0)', B.lnProbZeroErrorsBpsk(e.ebn0Db, e.phaseDeg, e.N), e.lnP0, (1e-12 + 8 * EPS * x2) * Math.max(1, Math.abs(e.lnP0)), 'abs');
    for (const m of ['exact', 'wald', 'wilson']) add('coverage (T7)', e.id, `coverage of the ${m} bound`, cov[m], e.coverage[m], 1e-9, 'abs');
    for (const m of ['exact', 'wald', 'wilson']) add('thresholds (T8)', e.id, `smallest k whose ${m} bound reaches p`, cov.thresholds[m], e.thresholds[m], 0, 'exact');
    add('N_detect (T9)', e.id, 'N_detect at 95 %', B.nDetect(p, 0.95).n, e.nDetect, 0, 'exact');
  }
  for (const u of REF.upperBounds) {
    const b = B.upperBounds(u.k, u.N, u.confidence);
    add('Wald (T5)', u.id, 'Wald upper bound', b.wald, u.wald, 1e-12 * Math.max(Math.abs(u.wald), 1e-300), 'rel');
    add('Wilson (T5)', u.id, 'Wilson upper bound', b.wilson, u.wilson, 1e-12 * Math.abs(u.wilson), 'rel');
    add('exact (T6)', u.id, 'exact upper bound', b.exact, u.exact, 1e-9 * Math.abs(u.exact), 'rel');
  }
  for (const r of REF.nMin) add('N_min (T9)', `NMIN-${r.target}`, `N_min for a zero-count bound of ${r.target}`, B.nMinZeroCount(r.target, r.confidence).n, r.nMin, 0, 'exact');
  const groups = {};
  for (const r of rows) { const g = (groups[r.group] = groups[r.group] || { total: 0, passed: 0, maxRatio: 0 }); g.total++; if (r.ok) g.passed++; if (r.tolerance > 0 && r.residual !== null) g.maxRatio = Math.max(g.maxRatio, Math.abs(r.residual) / r.tolerance); }
  return { rows, groups, total: rows.length, passed: rows.filter((r) => r.ok).length, failed: rows.filter((r) => !r.ok).length, provenance: REF.provenance };
}
