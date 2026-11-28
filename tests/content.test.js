// Content inventory and the app's own answer checker. These guard against silently losing lessons, formulas or
// glossary terms, and run the in-app "second route" verification of every calculator on each test run.
import { describe, it, expect } from 'vitest';
import '../src/all.js';
import { TRACKS, LESSONS, COMPS, poolAll } from '../src/learn/course-content.js';
import { GL } from '../src/learn/glossary-data.js';
import { FORMS } from '../src/reference/formula-data.js';
import { DEP } from '../src/practice/problem-data.js';
import { AUD } from '../src/review/audit-data.js';
import { DVD } from '../src/derivation/derivation-data.js';
import { NV } from '../src/nav/model.js';
import { CK } from '../src/tools/answer-checker.js';
import { LAB_SIMS } from '../src/labs/lab-content.js';
import { SPEC_SIMS } from '../src/specialty/content.js';

describe('content inventory (v34 had exactly these counts)', () => {
  it('lessons per track', () => {
    const by = {}; LESSONS.forEach((l) => { by[l.track] = (by[l.track] || 0) + 1; });
    expect(by).toEqual({ P: 5, M: 6, D: 7, T: 9 }); expect(Object.keys(TRACKS)).toEqual(['P', 'M', 'D', 'T']);
  });
  it('formulas, glossary, competencies, derivations, design problems, quiz pool, review register', () => {
    expect(FORMS.length).toBe(120); expect(FORMS.filter((f) => f.calc).length).toBe(95);
    expect(GL.length).toBe(251); expect(Object.keys(COMPS).length || COMPS.length).toBe(66);
    expect(DVD.length).toBe(9); expect(DEP.design.length).toBe(16); expect(poolAll().length).toBe(288);
    const by = {}; AUD.items.forEach((i) => { by[i.st] = (by[i.st] || 0) + 1; });
    expect(AUD.items.length).toBe(568); expect(by).toEqual({ ok: 496, part: 67, gap: 5 });
  });
  it('simulators and modules', () => {
    expect(LAB_SIMS.length).toBe(9); expect(SPEC_SIMS.length).toBe(11);
    expect(NV.mods.length).toBe(19); expect(NV.cats.flatMap((c) => c.mods).sort()).toEqual(NV.ids.slice().sort());
  });
});

describe('answer checker (every calculator against a second, separately written route)', () => {
  it('course constants: no mismatch in over 100,000 comparisons', () => {
    const r = CK.run(FORMS, DEP, {});
    expect(r.tot.bad).toBe(0); expect(r.tot.formulas).toBe(95); expect(r.tot.compared).toBeGreaterThan(100000); expect(r.tot.noSecond).toEqual([]);
    expect(r.tot.maxRel).toBeLessThan(1e-9);
  });
  it('CODATA constants: within the 1 % tolerance that the course rounding allows', () => {
    const r = CK.run(FORMS, DEP, { codata: true });
    expect(r.tot.bad).toBe(0); expect(r.tot.maxRel).toBeLessThan(0.01);
  });
});
