// P1-3: unit selectors on the formula calculators. Every calculator formula works in one unit per input (the unit written beside it); the selector lets the
// user type another unit of the same dimension and converts it with the engine's Quantity. These tests check that
//   1. a field left in its own unit goes through exactly as before the selectors existed,
//   2. a value typed in another unit gives the same result as typing the converted value, for EVERY calculator and EVERY alternative unit, with the
//      conversion factors written out again here from the SI definitions (the engine's table is not used to compute the expected value),
//   3. the inputs that get a selector are the ones intended, and temperature is offered only where the input is an absolute temperature.
import { describe, it, expect } from 'vitest';
import '../src/all.js';
import { FORMS } from '../src/reference/formula-data.js';
import { readInputs, unitChoices } from '../src/reference/calc-units.js';

// SI definitions, written independently of src/engine/quantity.js: factor to the base unit of the dimension (base: Hz, s, W, V, A, Ω, H, F, m, rad, S, b/s, baud).
const PREFIX = { p: 1e-12, n: 1e-9, µ: 1e-6, m: 1e-3, c: 1e-2, k: 1e3, M: 1e6, G: 1e9, T: 1e12 };
const SI = (base, prefixes) => Object.fromEntries([[base, 1], ...prefixes.map((p) => [p + base, PREFIX[p]])]);
const FACTOR = {
  frequency: SI('Hz', ['k', 'M', 'G', 'T']), time: SI('s', ['m', 'µ', 'n', 'p']), power: SI('W', ['k', 'm', 'µ', 'n', 'p']), voltage: SI('V', ['k', 'm', 'µ']),
  current: SI('A', ['m', 'µ']), resistance: SI('Ω', ['k', 'M', 'm']), inductance: SI('H', ['m', 'µ', 'n', 'p']), capacitance: SI('F', ['m', 'µ', 'n', 'p']),
  length: { ...SI('m', ['k', 'c', 'm', 'µ']), mi: 1609.344, ft: 0.3048 },                  // international mile and foot, exact by definition
  angle: { rad: 1, '°': Math.PI / 180 }, conductance: SI('S', ['m', 'µ']),
  bitrate: { 'b/s': 1, 'kb/s': 1e3, 'Mb/s': 1e6, 'Gb/s': 1e9 }, symbolrate: { baud: 1, kBd: 1e3, MBd: 1e6, GBd: 1e9 },
};
const DIM_OF = {};
for (const [dim, units] of Object.entries(FACTOR)) for (const u of Object.keys(units)) DIM_OF[u] = dim;

const calcs = FORMS.filter((f) => f.calc);
const near = (a, b, rel = 1e-12) => (a === b) || (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b));
const flat = (out) => out.map((r) => r[1]);
const defaults = (c) => Object.fromEntries(c.i.map((a) => [a[0], String(a[3])]));
// the logic FCalc had before the selectors existed, written out as it was
const legacy = (c, raw) => { const val = {}; let ok = true; c.i.forEach((a) => { if (a[4] === 'text') val[a[0]] = raw[a[0]]; else { const n = parseFloat(raw[a[0]]); val[a[0]] = n; if (!isFinite(n)) ok = false; } }); return { val, ok }; };

describe('calculator unit selectors', () => {
  it('there are 95 calculators and 229 inputs; the inputs that get a selector, and those that do not, are the ones listed', () => {
    expect(calcs.length).toBe(95);
    const inputs = calcs.flatMap((f) => f.calc.i.map((a) => ({ f: f.id, a })));
    expect(inputs.length).toBe(229);
    const withSel = inputs.filter((x) => x.a[4] !== 'text' && unitChoices(x.a[2]));
    expect(withSel.length).toBe(143);
    const without = {};
    for (const x of inputs) if (!(x.a[4] !== 'text' && unitChoices(x.a[2]))) without[x.a[2] || '(none)'] = (without[x.a[2] || '(none)'] || 0) + 1;
    // not converted on purpose: no unit; decibel-type, ratio and count units; compound units; a length in wavelengths (needs the frequency); and the three text inputs
    expect(without).toEqual({ '(none)': 48, dB: 9, ratio: 9, dBm: 3, bits: 3, octets: 2, dBi: 2, 'rad/V': 1, 'Ω/m': 1, 'nH/m': 1, 'µS/m': 1, 'pF/m': 1, 'λ': 1, 'el/m³': 1, 'µW/m²': 1, turns: 1, 'dB/km': 1 });
  });

  it('the temperature selector exists only on the six inputs that are absolute temperatures (thermal noise power and voltage, antenna, three cascade stages)', () => {
    const k = calcs.flatMap((f) => f.calc.i.filter((a) => a[2] === 'K' && unitChoices('K')).map((a) => f.id + ':' + a[0]));
    expect(k).toEqual(['F26:t', 'F27:t', 'F33:ta', 'F37:t1', 'F37:t2', 'F37:t3']);
    expect(unitChoices('K')).toEqual(['K', '°C']);
  });

  it('the choices offered are of the same dimension as the declared unit, each unit once, declared unit included, and match the independent table', () => {
    const declared = new Set(calcs.flatMap((f) => f.calc.i.map((a) => a[2])).filter((u) => unitChoices(u)));
    for (const u of declared) {
      const list = unitChoices(u);
      expect(list, u).toContain(u); expect(new Set(list).size, u).toBe(list.length);
      if (u === 'K') continue;                                       // temperature has an offset, checked below
      for (const x of list) expect(DIM_OF[x], `${x} offered for ${u}`).toBe(DIM_OF[u]);
      expect(list.length, `units of ${u}`).toBe(Object.keys(FACTOR[DIM_OF[u]]).length);
    }
    for (const dB of ['dB', 'dBm', 'dBi', 'ratio', 'bits', 'λ', 'Ω/m', '', undefined]) expect(unitChoices(dB), String(dB)).toBeNull();
  });

  it('a field left in its own unit is used exactly as before: the same numbers, the same ok flag, the same outputs, on all 95 calculators', () => {
    for (const f of calcs) {
      const c = f.calc, raw = defaults(c), a = readInputs(c, raw, {}), b = legacy(c, raw);
      expect(a.ok, f.id).toBe(b.ok); expect(a.val, f.id).toEqual(b.val); expect(a.notes, f.id).toEqual({});
      expect(flat(c.o(a.val)), f.id).toEqual(flat(c.o(b.val)));
      const same = readInputs(c, raw, Object.fromEntries(c.i.map((x) => [x[0], x[2]])));      // the selector set to the declared unit changes nothing either
      expect(same.val, f.id).toEqual(b.val); expect(same.notes, f.id).toEqual({});
    }
  });

  it('typing x in another unit gives the result of typing x converted by hand, for every calculator input and every alternative unit (560 combinations)', () => {
    let combos = 0;
    for (const f of calcs) {
      const c = f.calc, raw = defaults(c);
      for (const a of c.i) {
        const choices = a[4] === 'text' ? null : unitChoices(a[2]);
        if (!choices || a[2] === 'K') continue;
        for (const u of choices) {
          if (u === a[2]) continue;
          const x = parseFloat(raw[a[0]]);
          const byHand = x * FACTOR[DIM_OF[u]][u] / FACTOR[DIM_OF[a[2]]][a[2]];
          const viaSelector = readInputs(c, raw, { [a[0]]: u });
          expect(viaSelector.ok, `${f.id}:${a[0]} in ${u}`).toBe(true);
          expect(near(viaSelector.val[a[0]], byHand), `${f.id}:${a[0]} ${x} ${u}: ${viaSelector.val[a[0]]} vs ${byHand}`).toBe(true);
          const expected = c.o({ ...legacy(c, raw).val, [a[0]]: byHand });
          const got = c.o(viaSelector.val);
          for (let k = 0; k < expected.length; k++) expect(near(got[k][1], expected[k][1], 1e-12) || typeof expected[k][1] === 'string' && got[k][1] === expected[k][1], `${f.id}:${a[0]} in ${u}: output ${k}`).toBe(true);
          expect(viaSelector.notes[a[0]], `${f.id}:${a[0]}`).toMatch(new RegExp(' ' + u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' = '));
          combos++;
        }
      }
    }
    expect(combos).toBe(560);
  });

  it('scaling: 1 GHz typed as 1 GHz, 1000 MHz, 1e6 kHz and 1e9 Hz give the same frequency; a unit never changes the number of a field it was not set on', () => {
    const c = calcs.find((f) => f.calc.i.some((a) => a[2] === 'GHz')).calc, key = c.i.find((a) => a[2] === 'GHz')[0], other = c.i.find((a) => a[0] !== key);
    const raw = defaults(c);
    for (const [x, u] of [['1', 'GHz'], ['1000', 'MHz'], ['1000000', 'kHz'], ['1000000000', 'Hz']]) {
      const r = readInputs(c, { ...raw, [key]: x }, { [key]: u });
      expect(near(r.val[key], 1)).toBe(true);
      if (other && other[4] !== 'text') expect(r.val[other[0]]).toBe(parseFloat(raw[other[0]]));
    }
  });

  it('temperature: 16.85 °C is 290 K, 0 °C is 273.15 K, below absolute zero is refused with a reason and not computed, and kelvin left as kelvin is not checked (as before)', () => {
    const f = calcs.find((x) => x.id === 'F26'), c = f.calc, key = c.i.find((a) => a[2] === 'K')[0], raw = defaults(c);
    expect(near(readInputs(c, { ...raw, [key]: '16.85' }, { [key]: '°C' }).val[key], 290)).toBe(true);
    expect(near(readInputs(c, { ...raw, [key]: '0' }, { [key]: '°C' }).val[key], 273.15)).toBe(true);
    const bad = readInputs(c, { ...raw, [key]: '-300' }, { [key]: '°C' });
    expect(bad.ok).toBe(false); expect(bad.notes[key]).toMatch(/below absolute zero/); expect(Number.isNaN(bad.val[key])).toBe(true);
    const k = readInputs(c, { ...raw, [key]: '-5' }, { [key]: 'K' });
    expect(k.ok).toBe(true); expect(k.val[key]).toBe(-5);     // v34 behaviour kept: the declared unit is not validated (logged in KNOWN_LIMITATIONS)
  });

  it('an empty or non-numeric field is not ok whatever the unit, and text inputs pass through untouched', () => {
    const f = calcs.find((x) => x.calc.i.some((a) => a[2] === 'kHz')), c = f.calc, a = c.i.find((x) => x[2] === 'kHz');
    expect(readInputs(c, { ...defaults(c), [a[0]]: '' }, { [a[0]]: 'MHz' }).ok).toBe(false);
    expect(readInputs(c, { ...defaults(c), [a[0]]: 'abc' }, { [a[0]]: 'MHz' }).ok).toBe(false);
    const t = calcs.find((x) => x.calc.i.some((y) => y[4] === 'text'));
    const ti = t.calc.i.find((y) => y[4] === 'text');
    expect(readInputs(t.calc, { ...defaults(t.calc), [ti[0]]: 'hello' }, {}).val[ti[0]]).toBe('hello');
  });
});
