// Every simulator screen of the app has a registry entry, and every simulator entry is shown somewhere. A new simulator added to the lab
// catalogues without an entry fails here; an entry that names no screen fails here too.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../src/all.js';
import { MODELS, byId, CLASSES } from '../../src/engine/registry.js';
import { MODELS_SIMULATORS, SCREENS, simScreen } from '../../src/engine/registry-simulators.js';
import { LAB_SIMS } from '../../src/labs/lab-content.js';
import { SPEC_SIMS } from '../../src/specialty/content.js';

describe('simulator registry: completeness', () => {
  it('each of the 9 module 9 simulators and 11 module 10 simulators has exactly one entry of its own, named after it', () => {
    expect(LAB_SIMS.length).toBe(9); expect(SPEC_SIMS.length).toBe(11);
    for (const [kind, sims] of [['lab', LAB_SIMS], ['spec', SPEC_SIMS]]) for (const sim of sims) {
      const ids = SCREENS[kind + ':' + sim.id]; expect(ids, `${kind}:${sim.id}`).toEqual([kind + '-' + sim.id]);
      const m = byId(ids[0]); expect(m, ids[0]).not.toBeNull(); expect(m.name.startsWith(sim.name), `${m.name} vs ${sim.name}`).toBe(true);
      expect(simScreen(sim.id)).toBe(kind + ':' + sim.id);
    }
  });
  it('the bench modules 1 to 3, the Smith chart (module 15) and each Digital Lab page (module 17) show at least one entry', () => {
    for (const key of ['m1', 'm2', 'm3', 'm15', 'm17:ber', 'm17:nyq', 'm17:line', 'm17:pcm', 'm17:cod']) expect(SCREENS[key]?.length, key).toBeGreaterThan(0);
    expect(SCREENS.m3).toEqual(expect.arrayContaining(['bench-scope', 'bench-spectrum', 'analog-am-fm-pcm', 'digital-ber']));
    expect(SCREENS.m15).toContain('smith-chart');
  });
  it('every id a screen lists is in the registry, and every simulator entry is shown on at least one screen', () => {
    const used = new Set(Object.values(SCREENS).flat());
    for (const [key, ids] of Object.entries(SCREENS)) for (const id of ids) expect(byId(id), `${key} lists ${id}`).not.toBeNull();
    for (const m of MODELS_SIMULATORS) expect(used.has(m.id), `${m.id} is not shown on any screen`).toBe(true);
    expect(MODELS.length).toBeGreaterThanOrEqual(10 + MODELS_SIMULATORS.length);
  });
  it('the registry stays honest: an entry without an independent check says so in plain words, one with a check names what it does not cover', () => {
    for (const m of MODELS_SIMULATORS) {
      expect(Object.keys(CLASSES), m.id).toContain(m.cls);
      if (!m.validation.independent) expect(m.validation.note, `${m.id}: not independent, so the note must say what is unchecked`).not.toBe('');
      const text = JSON.stringify(m.validation.tests);
      if (!m.validation.independent) expect(text, `${m.id}: lists only render/load tests unless it names the part it covers`).toMatch(/e2e|modules\.test|covers|only|bound/);
    }
    // P1-4b gave the last nine simulators an independent check, so the "no test compares this model" sentence is gone. If a simulator is added
    // without one, the entry has to either carry a check or say plainly that it has none.
    const none = MODELS_SIMULATORS.filter((m) => /No test compares this model/.test(m.validation.note)).map((m) => m.id).sort();
    expect(none).toEqual([]);
  });
  it('the nine P1-4b entries point at the reference test, say it is not a comparison with measurements, and list what stays unchecked', () => {
    for (const id of ['lab-das', 'lab-dt', 'lab-tna', 'lab-bh', 'lab-dc', 'lab-sa', 'spec-wl', 'spec-ip', 'spec-sec']) {
      const m = byId(id); expect(m.validation.independent, id).toBe(true);
      expect(m.validation.tests.filter((t) => /^tests\/engine\/simulator-reference\.test\.js: /.test(t)).length, id).toBeGreaterThanOrEqual(3);
      // P1-4d added lines for the parts these entries had listed as unchecked, from a second test file
      for (const t of m.validation.tests) expect(t, id).toMatch(/^tests\/engine\/(simulator-reference|unchecked-parts-reference)\.test\.js: /);
      expect(m.validation.note, id).toMatch(/They are not comparisons with measurements/); expect(m.validation.note, id).toMatch(/Not checked: /);
    }
  });
  it('the seven P1-4c entries name the partial-simulator reference test, say it is not a comparison with measurements, and list what stays unchecked', () => {
    for (const id of ['lab-tv', 'lab-fo', 'spec-opt', 'spec-mimo', 'bench-block-diagram', 'lab-mw', 'spec-vhf']) {
      const m = byId(id); expect(m.validation.independent, id).toBe(true);
      expect(m.validation.tests.filter((t) => /^tests\/engine\/partial-simulator-reference\.test\.js: /.test(t)).length, id).toBeGreaterThanOrEqual(2);
      expect(m.validation.note, id).toMatch(/They are not comparisons with measurements/); expect(m.validation.note, id).toMatch(/Not checked: /);
    }
  });
  it('the five P1-4d entries name the unchecked-parts reference test, keep the "not comparisons with measurements" sentence, and still list what stays unchecked', () => {
    for (const id of ['lab-dt', 'lab-sa', 'spec-ip', 'lab-tna', 'lab-mw']) {
      const m = byId(id); expect(m.validation.independent, id).toBe(true);
      expect(m.validation.tests.filter((t) => /^tests\/engine\/unchecked-parts-reference\.test\.js: /.test(t)).length, id).toBeGreaterThanOrEqual(1);
      expect(m.validation.note, id).toMatch(/They are not comparisons with measurements/); expect(m.validation.note, id).toMatch(/Not checked: /);
    }
    // the findings are written where the panel shows them
    expect(byId('lab-dt').validation.note).toMatch(/one sample late/); expect(byId('lab-dt').validation.note).toMatch(/2\.315 σ/);
    expect(byId('lab-sa').validation.note).toMatch(/1\.5e-7/); expect(byId('lab-mw').validation.note).toMatch(/not a validation of either method/);
    // lab-sa has a phase-noise skirt, so its limitations must not say it has none
    expect(byId('lab-sa').limitations.join(' ')).not.toMatch(/No phase noise/);
  });
  it('P1-4c left no simulator entry with only a partial check; the panel keeps its wording for an entry that is added without one', () => {
    expect(MODELS_SIMULATORS.filter((m) => !m.validation.independent).map((m) => m.id)).toEqual([]);
    const src = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/ui/model-info.js'), 'utf8');
    expect(src).toContain('Internal consistency checks only (not independent)');
  });
  it('every test file a validation entry names exists, so a rename cannot leave the registry pointing nowhere', () => {
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
    for (const m of [...MODELS, ...MODELS_SIMULATORS]) for (const t of m.validation?.tests || []) {
      const f = /^(tests\/[A-Za-z0-9_./-]+?\.(?:js|mjs)):/.exec(t); if (f) expect(fs.existsSync(path.join(root, f[1])), `${m.id}: ${f[1]}`).toBe(true);
    }
  });
});
