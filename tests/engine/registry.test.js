// The model registry must be complete and must not point at tests that do not exist.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELS, CLASSES, byId, ENGINE_VERSION, LAST_VERIFIED } from '../../src/engine/registry.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FIELDS = ['id', 'name', 'version', 'cls', 'module', 'summary', 'equations', 'variables', 'units', 'assumptions', 'validity', 'numerics', 'approximations', 'limitations', 'references', 'validation'];
describe('model registry', () => {
  it('every entry has every field the Model Information panel shows, a known class and a unique id', () => {
    const ids = new Set();
    for (const m of MODELS) {
      for (const f of FIELDS) expect(m[f] !== undefined && m[f] !== null && m[f] !== '', `${m.id}.${f}`).toBe(true);
      expect(Object.keys(CLASSES), m.id).toContain(m.cls); expect(ids.has(m.id), 'duplicate ' + m.id).toBe(false); ids.add(m.id);
      expect(m.equations.length, m.id).toBeGreaterThan(0); expect(m.variables.every((v) => v.length === 3), m.id).toBe(true); expect(m.references.length, m.id).toBeGreaterThan(0);
      expect(m.validation.tests.length, m.id).toBeGreaterThan(0); expect(typeof m.validation.independent, m.id).toBe('boolean');
    }
  });
  it('every module file and every test file a model names exists', () => {
    for (const m of MODELS) {
      for (const f of m.module.split(',').map((x) => x.trim())) expect(fs.existsSync(path.join(root, f)), `${m.id}: ${f}`).toBe(true);
      for (const t of m.validation.tests) { const file = t.split(':')[0].trim(); expect(fs.existsSync(path.join(root, file)), `${m.id}: ${file}`).toBe(true); }
    }
  });
  it('no entry claims a page number, an edition, a compliance or an approval it cannot back', () => {
    const text = JSON.stringify(MODELS);
    expect(text).not.toMatch(/\bpp\.\s*\d|\bp\.\s+\d|page \d|\d(st|nd|rd|th) edition|compliant|certified|accredited|approved by|endorsed/i);
    expect(ENGINE_VERSION).toMatch(/^\d+\.\d+\.\d+$/); expect(LAST_VERIFIED).toMatch(/^\d{4}-\d{2}-\d{2}$/); expect(byId('nope')).toBeNull();
  });
});
