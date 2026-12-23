// Every simulator screen of the app has a registry entry, and every simulator entry is shown somewhere. A new simulator added to the lab
// catalogues without an entry fails here; an entry that names no screen fails here too.
import { describe, it, expect } from 'vitest';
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
    // Entries that no test compares with an independent value use the shared sentence, so the gap is easy to find and to close.
    const none = MODELS_SIMULATORS.filter((m) => /No test compares this model/.test(m.validation.note)).map((m) => m.id).sort();
    expect(none).toEqual(['lab-bh', 'lab-das', 'lab-dc', 'lab-dt', 'lab-sa', 'lab-tna', 'spec-ip', 'spec-sec', 'spec-wl']);
  });
});
