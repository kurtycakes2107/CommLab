// Unit selectors for the formula calculators (module 7).
//
// Every calculator formula works in ONE unit per input: the unit written beside the input ("kHz", "Ω", "mm"). That is unchanged. This module lets the
// user type the number in another unit of the same dimension and converts it into the formula's unit with the engine's `Quantity`, so the arithmetic of
// the conversion (and the refusal to convert a length into a frequency, or a temperature below absolute zero) is the engine's and nobody else's.
// Outputs are not converted: they are in the units printed beside them, as before.
import { Quantity, compatibleUnits, EngineeringError } from '../engine/quantity.js';
import { fnum } from './formula-data.js';

/** The units a calculator input offered by the selector, or null when the declared unit is not one the engine knows (dB, ratio, bits, Ω/m, ...)
 *  or when it has no other unit of its dimension. The declared unit is always one of them and is the default. */
export function unitChoices(declared) {
  if (!declared) return null;
  let list;
  try { list = compatibleUnits(declared); } catch (e) { if (e instanceof EngineeringError) return null; throw e; }
  return list.includes(declared) ? (list.length > 1 ? list : null) : (list.length > 0 ? [declared, ...list] : null);
}

/**
 * Turn what the user typed into the numbers the formula takes.
 *   c      the calculator: c.i = [[key, label, declaredUnit, default, 'text'?], ...]
 *   raw    {key: string}, the text of every field
 *   units  {key: unit} for the fields whose unit was changed; a field not in it is in its declared unit
 * Returns { val, ok, notes }: val {key: number | string}, ok false when a field is empty, not finite or cannot be converted, and notes
 * {key: string} with the converted value ("5 MHz = 5000 kHz") or the reason it could not be converted.
 * A field left in its declared unit is NOT converted at all (it behaves exactly as before the selectors existed).
 */
export function readInputs(c, raw, units) {
  const val = {}, notes = {}; let ok = true;
  for (const a of c.i) {
    const key = a[0];
    if (a[4] === 'text') { val[key] = raw[key]; continue; }
    const n = parseFloat(raw[key]);
    val[key] = n;
    if (!isFinite(n)) { ok = false; continue; }
    const sel = units && units[key];
    if (!sel || sel === a[2]) continue;
    try {
      const v = new Quantity(n, sel).valueIn(a[2]);
      val[key] = v; notes[key] = `${fnum(n)} ${sel} = ${fnum(v)} ${a[2]}`;
    } catch (err) {
      if (!(err instanceof EngineeringError)) throw err;
      ok = false; val[key] = NaN; notes[key] = err.message;
    }
  }
  return { val, ok, notes };
}
