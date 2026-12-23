// Digital communications lab (module 17), the parts that are not the BER curves (those are compared with scipy in tests/engine): pulse
// shaping, PCM quantisation, time-division framing, line codes and the Hamming code. Every expected value below is a textbook definition or
// property worked out in this file (the Nyquist criterion, 6.02n + 1.76 dB, 193 x 8000, a line code that decodes to what was sent, a code that
// corrects every single error), not an output of the lab's own functions.
import { describe, it, expect } from 'vitest';
import '../src/all.js';
import { DG } from '../src/digital/digital-lab.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
const bitsOf = (n, seed) => { const r = seeded(seed); return Array.from({ length: n }, () => (r() < 0.5 ? 0 : 1)); };

describe('pulse shaping', () => {
  const sinc = (x) => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
  it('the raised cosine is the textbook pulse: unity at 0, zero at every other whole symbol time (Nyquist), and sinc·cos(παt)/(1 − 4α²t²) between', () => {
    for (const a of [0, 0.1, 0.25, 0.35, 0.5, 0.75, 1]) {
      expect(DG.rc(0, a)).toBeCloseTo(1, 12);
      for (let k = 1; k <= 12; k++) { expect(Math.abs(DG.rc(k, a)), `a=${a} k=${k}`).toBeLessThan(1e-9); expect(Math.abs(DG.rc(-k, a))).toBeLessThan(1e-9); }
      for (const t of [0.13, 0.4, 0.77, 1.5, 2.31, 3.9]) { if (Math.abs(1 - 4 * a * a * t * t) < 1e-6) continue; expect(DG.rc(t, a), `a=${a} t=${t}`).toBeCloseTo(sinc(t) * Math.cos(Math.PI * a * t) / (1 - 4 * a * a * t * t), 12); }
    }
  });
  it('sampled on time there is no intersymbol interference at all (eye opening 1), and the bandwidth is (1 + α)·Rs/2', () => {
    for (const a of [0.1, 0.35, 1]) expect(DG.eyeOpen(0, a, 120), `a=${a}`).toBeCloseTo(1, 9);
    expect(DG.rcBw(1e6, 0.35)).toBeCloseTo(675000, 6); expect(DG.rcBw(2400, 0)).toBeCloseTo(1200, 9);
  });
  it('sampled half a symbol early the eye is narrower, and a narrower roll-off closes it faster (the reason excess bandwidth is spent)', () => {
    expect(DG.eyeOpen(0.25, 0.5, 120)).toBeLessThan(1); expect(DG.eyeOpen(0.25, 1, 120)).toBeGreaterThan(DG.eyeOpen(0.25, 0.25, 120));
  });
});

describe('PCM and time-division framing', () => {
  it('the signal-to-quantisation-noise ratio of a full-scale sine approaches 6.02n + 1.76 dB from below as n grows (measured by the lab: 1 dB short at 2 bits, within 0.1 dB from 10 bits)', () => {
    // The formula assumes the error is uniform over one step; with few levels it is not (it follows the sine's slope), so the measured value is lower.
    for (let n = 2; n <= 12; n++) { const dev = DG.sqnrSine(n, 1) - (6.02 * n + 1.76); expect(dev, `n=${n}`).toBeLessThan(0.05); expect(dev, `n=${n}`).toBeGreaterThan(-1.1); if (n >= 10) expect(Math.abs(dev), `n=${n}`).toBeLessThan(0.1); }
  });
  it('a sine of half full scale is 6.02 dB worse, and the closed form the lab quotes says the same', () => {
    expect(Math.abs((DG.sqnrSine(10, 1) - DG.sqnrSine(10, 0.5)) - 6.02)).toBeLessThan(0.4); expect(DG.sqnrTheory(10, 0.5)).toBeCloseTo(6.02 * 10 + 1.76 - 6.0206, 3);
  });
  it('mu-law compression followed by its inverse returns the input, and compresses: small signals gain more than large ones', () => {
    for (const x of [-1, -0.5, -0.01, 0, 0.003, 0.2, 0.9, 1]) expect(DG.muInv(DG.mu(x, 255), 255), `x=${x}`).toBeCloseTo(x, 12);
    expect(DG.mu(0.01, 255) / 0.01).toBeGreaterThan(DG.mu(0.9, 255) / 0.9);
    expect(DG.mu(1, 255)).toBeCloseTo(1, 12);          // ln(1 + mu) / ln(1 + mu)
  });
  it('the North American T1 frame is 24 x 8 + 1 = 193 bits every 125 µs, which is 1.544 Mbit/s; the quantiser has 2^n levels', () => {
    const t1 = DG.tdm(24, 8, 1, 8000); expect(t1.frame).toBe(193); expect(t1.rate).toBe(1544000); expect(t1.period).toBeCloseTo(125e-6, 12);
    const levels = new Set(); for (let i = 0; i <= 2000; i++) levels.add(DG.quant(-1 + 2 * i / 2000 * 0.9999, 3, 1).val); expect(levels.size).toBe(8);
  });
});

describe('line codes', () => {
  const KINDS = ['nrz', 'pnrz', 'nrzi', 'urz', 'prz', 'manchester', 'ami', 'hdb3', 'b8zs'];
  const zeroRuns = [bitsOf(300, 7), [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], new Array(40).fill(0), [1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]];
  it('every line code decodes to exactly the bits that were sent (9 codes × 5 bit strings, including long runs of zeros)', () => {
    for (const kind of KINDS) for (let i = 0; i < zeroRuns.length; i++) expect(DG.unline(DG.line(zeroRuns[i], kind), kind), `${kind} #${i}`).toEqual(zeroRuns[i]);
  });
  it('AMI marks alternate in polarity; HDB3 never lets more than 3 zeros run on, B8ZS never more than 7 (checked on the sent symbols)', () => {
    const sym = (lv) => lv.filter((_, i) => i % 2 === 0);
    const run = (s) => { let m = 0, c = 0; for (const x of s) { if (x === 0) { c++; m = Math.max(m, c); } else c = 0; } return m; };
    const ami = sym(DG.line(bitsOf(400, 11), 'ami')).filter((x) => x !== 0); for (let i = 1; i < ami.length; i++) expect(ami[i]).toBe(-ami[i - 1]);
    for (const bits of zeroRuns) { expect(run(sym(DG.line(bits, 'hdb3')))).toBeLessThanOrEqual(3); expect(run(sym(DG.line(bits, 'b8zs')))).toBeLessThanOrEqual(7); }
    expect(run(sym(DG.line(new Array(40).fill(0), 'ami')))).toBe(40);          // plain AMI has no such limit: that is why HDB3 and B8ZS exist
  });
  it('Manchester always changes level in the middle of a bit, and the two conventions are opposites', () => {
    const bits = bitsOf(200, 3), a = DG.line(bits, 'manchester'), b = DG.line(bits, 'manchester', { conv: 'ieee' });
    for (let i = 0; i < bits.length; i++) { expect(a[2 * i]).toBe(-a[2 * i + 1]); expect(b[2 * i]).toBe(-b[2 * i + 1]); expect(a[2 * i]).toBe(-b[2 * i]); }
  });
});

describe('Hamming (7,4) code', () => {
  const words = Array.from({ length: 16 }, (_, w) => [w & 1, (w >> 1) & 1, (w >> 2) & 1, (w >> 3) & 1]);
  it('corrects every one of the 7 single-bit errors in each of the 16 code words (112 cases) and reports clean words as clean', () => {
    for (const d of words) {
      const c = DG.ham74.enc(d); expect(c.length).toBe(7); expect(DG.ham74.dec(c.slice()).data).toEqual(d);
      for (let e = 0; e < 7; e++) { const r = c.slice(); r[e] ^= 1; expect(DG.ham74.dec(r).data, `data ${d} error at ${e}`).toEqual(d); }
    }
  });
  it('the 16 code words are at least 3 apart (the minimum distance that makes single-error correction possible)', () => {
    const cw = words.map((d) => DG.ham74.enc(d)); let dmin = 99;
    for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) dmin = Math.min(dmin, cw[i].reduce((s, x, k) => s + (x ^ cw[j][k]), 0));
    expect(dmin).toBe(3);
  });
  it('for small channel error probability p the word error rate is 21·p² (7 choose 2 double errors defeat the code), computed by hand', () => {
    for (const p of [1e-3, 1e-4, 1e-5]) expect(Math.abs(DG.ham74Ber(p).blockErr / (21 * p * p) - 1), `p=${p}`).toBeLessThan(0.02);
  });
});
