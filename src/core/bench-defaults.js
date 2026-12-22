// Default state of the live bench and the band-isolation helper
// Recovered from CommsLab v34 (main script lines 63390-63431).
import { BANDS } from './bench-model.js';

export var DEFAULTS = {
  band: 'AM',
  fc: 1.010,
  fLO: 1.465,
  track: true,
  Q: 100,
  vol: 60,
  rfGain: 20,
  imgRel: 10,
  mode: 'AM',
  Vc: 5,
  Vm: 3,
  amFm: 1,
  df: 25,
  fmFm: 5,
  dig: 'QPSK',
  fb: 64,
  esn0: 18,
  tieSnr: false,
  run: true,
  B: 10000,
  T: 290,
  Ps: 0,
  dist: 800,
  Gt: 2,
  Gr: 2,
  feed: 1.5,
  lnaG: 15,
  lnaNF: 2.5,
  mixG: -7,
  mixNF: 7,
  ifG: 30,
  ifNF: 4,
  feedT: 290
};
export var isoBand = function isoBand(b) {
  return {
    band: b,
    fc: BANDS[b].def,
    fLO: +(BANDS[b].def + BANDS[b].IF).toPrecision(8),
    track: true
  };
};
