#!/usr/bin/env python3
"""Regenerate tests/fixtures/reference.json: reference values the unit tests compare the app against.

They come from code that does not share a line with the app:
  * scipy.special (erfc, Bessel J_n) and mpmath (Erlang B/C in exact arithmetic);
  * ITU-R P.838-3 specific-attenuation coefficients k and alpha, evaluated from the published Gaussian-sum fit. The
    coefficient tables are read from ../link-planner/src/core/p838.ts, which is validated against measured links in
    that project (see link-planner/docs/VALIDATION.md).

Not needed to run the tests (the JSON is committed). Needs: python3 -m pip install numpy scipy mpmath
    python3 tools/reference/make_fixtures.py
"""
import json, math, pathlib, re
import mpmath as mp
from scipy import special

root = pathlib.Path(__file__).resolve().parents[2]
mp.mp.dps = 50

def grab(src, name):
    m = re.search(r'export const %s = \{a:\[(.*?)\],\s*b:\[(.*?)\],\s*c:\[(.*?)\],\s*m:([-\d.]+),\s*cc:([-\d.]+)\}' % name, src)
    f = lambda t: [float(x) for x in t.split(',')]
    return dict(a=f(m.group(1)), b=f(m.group(2)), c=f(m.group(3)), m=float(m.group(4)), cc=float(m.group(5)))

src = (root.parent / 'link-planner/src/core/p838.ts').read_text()
KH, KV, AH, AV = (grab(src, n) for n in ('KH', 'KV', 'AH', 'AV'))
gs = lambda T, lf: sum(a * math.exp(-((lf - b) / c) ** 2) for a, b, c in zip(T['a'], T['b'], T['c'])) + T['m'] * lf + T['cc']

def erlang_b(N, A):  # exact, from the definition
    A = mp.mpf(A)
    return float((A ** N / mp.factorial(N)) / mp.fsum(A ** k / mp.factorial(k) for k in range(N + 1)))
def erlang_c(N, A):
    b = erlang_b(N, A)
    return 1.0 if A >= N else N * b / (N - A * (1 - b))

out = {
    '_about': 'Reference values from scipy, mpmath and the ITU-R P.838-3 coefficient fit in link-planner. Regenerate with tools/reference/make_fixtures.py.',
    'erfc': [[x / 4, float(special.erfc(x / 4))] for x in range(-12, 33)],
    'besselJ': [[n, x, float(special.jv(n, x))] for n in range(0, 26) for x in (0, 0.5, 1, 2.4048, 5, 10, 20, 40)],
    'p838': [[f, 10 ** gs(KH, math.log10(f)), 10 ** gs(KV, math.log10(f)), gs(AH, math.log10(f)), gs(AV, math.log10(f))]
             for f in (4, 4.5, 5, 6, 7, 8, 9, 10, 11, 12, 13.5, 15, 18, 20, 21, 23, 25, 26, 28, 30, 32, 33, 35, 38, 40)],
    'erlang': [[N, A, erlang_b(N, A), erlang_c(N, A)] for N, A in ((1, 1), (3, 0.5), (10, 5), (10, 10), (30, 20), (60, 50), (110, 100))],
}
dest = root / 'tests/fixtures/reference.json'
dest.write_text(json.dumps(out, indent=1) + '\n')
print('wrote', dest, {k: len(v) for k, v in out.items() if isinstance(v, list)})
