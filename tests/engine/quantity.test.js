// Units and Quantity. The expected conversion factors are written out here from the SI and international definitions (prefix x base unit, 1 mi = 1609.344 m,
// 1 ft = 0.3048 m, 0 °C = 273.15 K); nothing is read back from the engine's own table to compute an expected value.
import { describe, it, expect } from 'vitest';
import { near } from './helpers.js';
import { Quantity, convert, UNITS, compatibleUnits, canonicalUnit, dimensionOf, DimensionError, EngineeringError } from '../../src/engine/quantity.js';

const code = (f) => { try { f(); } catch (e) { return e instanceof EngineeringError ? e.code : 'other:' + e.message; } return 'no error'; };
const P = { p: 1e-12, n: 1e-9, u: 1e-6, µ: 1e-6, m: 1e-3, c: 1e-2, k: 1e3, M: 1e6, G: 1e9, T: 1e12 };
// [unit, expected factor to the base unit of its dimension, dimension]
const EXPECT = [];
const prefixed = (dim, base, list) => { EXPECT.push([base, 1, dim]); for (const p of list) EXPECT.push([p + base, P[p], dim]); };
prefixed('frequency', 'Hz', ['k', 'M', 'G', 'T']); prefixed('time', 's', ['m', 'u', 'µ', 'n', 'p']); prefixed('power', 'W', ['k', 'm', 'u', 'µ', 'n', 'p']);
prefixed('voltage', 'V', ['k', 'm', 'u', 'µ']); prefixed('current', 'A', ['m', 'u', 'µ']); prefixed('resistance', 'Ω', ['k', 'M', 'm']);
prefixed('resistance', 'ohm', ['k', 'M', 'm']); prefixed('inductance', 'H', ['m', 'u', 'µ', 'n', 'p']); prefixed('capacitance', 'F', ['m', 'u', 'µ', 'n', 'p']);
prefixed('length', 'm', ['k', 'c', 'm', 'u', 'µ']); EXPECT.push(['mi', 1609.344, 'length'], ['ft', 0.3048, 'length']);
EXPECT.push(['rad', 1, 'angle'], ['deg', Math.PI / 180, 'angle'], ['°', Math.PI / 180, 'angle']);
prefixed('conductance', 'S', ['m', 'u', 'µ']);
for (const [spell, f] of [['bit/s', 1], ['b/s', 1], ['bps', 1], ['kbit/s', 1e3], ['kb/s', 1e3], ['kbps', 1e3], ['Mbit/s', 1e6], ['Mb/s', 1e6], ['Mbps', 1e6], ['Gbit/s', 1e9], ['Gb/s', 1e9], ['Gbps', 1e9]]) EXPECT.push([spell, f, 'bitrate']);
for (const [spell, f] of [['baud', 1], ['Bd', 1], ['kBd', 1e3], ['MBd', 1e6], ['GBd', 1e9]]) EXPECT.push([spell, f, 'symbolrate']);

describe('unit table', () => {
  it('every unit (with its dimension and factor) matches the SI definitions written out above, and no unit is missing from either side', () => {
    for (const [u, f, dim] of EXPECT) { expect(UNITS[u], u).toBeDefined(); expect(UNITS[u].dim, u).toBe(dim); near(UNITS[u].factor, f, { rel: 1e-15 }, u); expect(UNITS[u].offset, u).toBe(0); }
    const named = new Set(EXPECT.map((e) => e[0])); named.add('K'); named.add('C'); named.add('°C');
    expect(Object.keys(UNITS).filter((u) => !named.has(u)), 'units in the engine that the test does not know').toEqual([]);
    expect(UNITS['K']).toMatchObject({ dim: 'temperature', factor: 1, offset: 0 }); expect(UNITS['°C']).toMatchObject({ dim: 'temperature', factor: 1, offset: 273.15 });
  });
  it('every pair of units of one dimension converts both ways and comes back (1e-12 relative)', () => {
    const byDim = {}; for (const [u, , dim] of EXPECT) (byDim[dim] ||= []).push(u);
    for (const list of Object.values(byDim)) for (const a of list) for (const b of list) {
      const x = 12.345; near(convert(x, a, b), x * UNITS[a].factor / UNITS[b].factor, { rel: 1e-14 }, `${a} -> ${b}`);
      near(convert(convert(x, a, b), b, a), x, { rel: 1e-12 }, `${a} <-> ${b}`);
    }
  });
  it('spellings of one unit agree: kb/s = kbit/s = kbps = 1000 b/s; ohm = Ω; us = µs; 1 mS = 0.001 S; bit rate and symbol rate are different dimensions', () => {
    for (const [a, b] of [['kb/s', 'kbit/s'], ['kb/s', 'kbps'], ['Mb/s', 'Mbps'], ['Ω', 'ohm'], ['kΩ', 'kohm'], ['us', 'µs'], ['uS', 'µS'], ['°', 'deg'], ['Bd', 'baud']]) near(convert(1, a, b), 1, { abs: 0 }, `${a} = ${b}`);
    near(convert(1, 'kb/s', 'b/s'), 1000, { abs: 0 }); near(convert(1, 'mS', 'S'), 1e-3, { rel: 1e-15 });
    expect(code(() => convert(1, 'kb/s', 'kBd'))).toBe('dimension-mismatch');
  });
});

describe('compatibleUnits and canonicalUnit', () => {
  it('list each unit once, in the course spelling, without the aliases, and always include the unit asked about', () => {
    expect(compatibleUnits('kHz')).toEqual(['Hz', 'kHz', 'MHz', 'GHz', 'THz']);
    expect(compatibleUnits('ohm')).toEqual(['Ω', 'kΩ', 'MΩ', 'mΩ']); expect(compatibleUnits('Ω')).toEqual(['Ω', 'kΩ', 'MΩ', 'mΩ']);
    expect(compatibleUnits('Mb/s')).toEqual(['b/s', 'kb/s', 'Mb/s', 'Gb/s']); expect(compatibleUnits('mS')).toEqual(['S', 'mS', 'µS']);
    expect(compatibleUnits('K')).toEqual(['K', '°C']); expect(compatibleUnits('°')).toEqual(['rad', '°']); expect(compatibleUnits('km')).toEqual(['m', 'km', 'cm', 'mm', 'µm', 'mi', 'ft']);
    expect(compatibleUnits('baud')).toEqual(['baud', 'kBd', 'MBd', 'GBd']);
    expect(canonicalUnit('uV')).toBe('µV'); expect(canonicalUnit('mV')).toBe('mV'); expect(canonicalUnit('C')).toBe('°C'); expect(canonicalUnit('kbps')).toBe('kb/s');
    expect(code(() => compatibleUnits('dB'))).toBe('unknown-unit'); expect(code(() => canonicalUnit('furlong'))).toBe('unknown-unit');
  });
  it('every listed unit is a unit of the table, of one dimension, and is not an alias of another listed unit', () => {
    for (const u of Object.keys(UNITS)) {
      const list = compatibleUnits(u); expect(new Set(list).size, u).toBe(list.length);
      for (const x of list) expect(dimensionOf(x), `${x} listed for ${u}`).toBe(dimensionOf(u));
      const keys = list.map((x) => `${UNITS[x].factor}|${UNITS[x].offset}`); expect(new Set(keys).size, `two listed units of ${u} are the same unit`).toBe(keys.length);
    }
  });
});

describe('Quantity', () => {
  it('converts with .to and .valueIn, keeps its own value and unit, and is immutable', () => {
    const q = new Quantity(5, 'MHz');
    expect(q.value).toBe(5); expect(q.unit).toBe('MHz'); expect(q.dimension).toBe('frequency'); expect(String(q)).toBe('5 MHz');
    near(q.valueIn('kHz'), 5000, { abs: 0 }); const k = q.to('kHz'); expect(k).toBeInstanceOf(Quantity); near(k.value, 5000, { abs: 0 }); expect(k.unit).toBe('kHz'); expect(q.value).toBe(5);
    near(new Quantity(2.4, 'GHz').to('MHz').to('Hz').value, 2.4e9, { rel: 1e-14 });
    expect(() => { q.value = 6; }).toThrow(TypeError); expect(Object.isFrozen(q)).toBe(true);
    near(new Quantity(1, 'mi').valueIn('m'), 1609.344, { abs: 0 }); near(new Quantity(1, 'ft').valueIn('cm'), 30.48, { rel: 1e-15 });
    near(new Quantity(180, '°').valueIn('rad'), Math.PI, { rel: 1e-15 });
  });
  it('refuses a unit of another dimension, an unknown unit, NaN and infinity, with named errors', () => {
    const e = (() => { try { new Quantity(1, 'km').to('kHz'); } catch (x) { return x; } })();
    expect(e).toBeInstanceOf(DimensionError); expect(e.code).toBe('dimension-mismatch');
    expect(code(() => new Quantity(1, 'furlong'))).toBe('unknown-unit'); expect(code(() => new Quantity(NaN, 'Hz'))).toBe('non-finite-input'); expect(code(() => new Quantity(Infinity, 'Hz'))).toBe('non-finite-input');
    expect(code(() => new Quantity(1, 'Hz').to('dB'))).toBe('unknown-unit'); expect(code(() => new Quantity(1, 'Hz').valueIn('m'))).toBe('dimension-mismatch');
    expect(code(() => new Quantity(1, 'b/s').to('Hz'))).toBe('dimension-mismatch');
  });
  it('temperature is absolute: 0 °C = 273.15 K, 100 °C = 373.15 K, -273.15 °C = 0 K, 290 K = 16.85 °C; below absolute zero is refused', () => {
    near(new Quantity(0, '°C').valueIn('K'), 273.15, { abs: 1e-12 }); near(new Quantity(100, '°C').valueIn('K'), 373.15, { abs: 1e-12 });
    near(new Quantity(-273.15, '°C').valueIn('K'), 0, { abs: 1e-12 }); near(new Quantity(290, 'K').valueIn('°C'), 16.85, { abs: 1e-12 });
    near(new Quantity(0, 'K').valueIn('°C'), -273.15, { abs: 1e-12 }); near(new Quantity(16.85, 'C').to('K').value, 290, { abs: 1e-12 });
    expect(code(() => new Quantity(-273.16, '°C'))).toBe('below-absolute-zero'); expect(code(() => new Quantity(-1, 'K'))).toBe('below-absolute-zero');
    expect(code(() => convert(-300, '°C', 'K'))).toBe('below-absolute-zero');
  });
});
