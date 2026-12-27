// SHA-256 against the FIPS 180-4 published vectors and against node:crypto on many lengths (padding boundaries 55/56/63/64 bytes included).
import { describe, it, expect } from 'vitest';
import crypto from 'node:crypto';
import { sha256Hex, utf8Bytes } from '../../src/engine/hash.js';

describe('sha256Hex', () => {
  it('matches the published vectors', () => {
    expect(sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(sha256Hex('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')).toBe('248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
  });
  it('matches node:crypto for every length from 0 to 200 bytes and for a long input', () => {
    for (let n = 0; n <= 200; n++) { const b = new Uint8Array(n).map((_, i) => (i * 31 + n) & 255); expect(sha256Hex(b), `length ${n}`).toBe(crypto.createHash('sha256').update(b).digest('hex')); }
    const big = new Uint8Array(1 << 20).map((_, i) => (i * 2654435761) >>> 24);
    expect(sha256Hex(big)).toBe(crypto.createHash('sha256').update(big).digest('hex'));
  });
  it('hashes strings as UTF-8, including characters outside the Basic Multilingual Plane', () => {
    const s = 'Eb/N0 = 9.6 dB, φ = 15°, 𝔾 ✓';
    expect(sha256Hex(s)).toBe(crypto.createHash('sha256').update(s, 'utf8').digest('hex'));
    expect(Array.from(utf8Bytes('é'))).toEqual([0xc3, 0xa9]);
  });
  it('rejects anything else', () => { expect(() => sha256Hex(12)).toThrow(TypeError); });
});
