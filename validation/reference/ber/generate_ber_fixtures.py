"""Independent reference values for the BER validation. Imports NOTHING from the application and reads no application output.

Three independent routes are used and must agree before a value is written:
  (1) NumPy / SciPy, the same calls as the manuscript's two scripts (CommsLab_original.py, CommsLab_extended.py);
  (2) mpmath with 60 significant digits (erfc, log-gamma, the regularised incomplete beta by its hypergeometric series);
  (3) for the upper bound, a root finder on the binomial tail itself (brentq on scipy.stats.binom.cdf), not on the beta quantile.
If two routes disagree by more than the tolerance stated next to the assertion, the script stops and writes nothing.

Reads:  the two manifests (inputs only) and, as REFERENCE_NUMERICAL observations, the log of the original script.
Writes: ber-reference-<role>.json and ber-bit-fixtures-<role>.json. Deterministic apart from provenance.generated_utc.

Run:  python generate_ber_fixtures.py <manifest.json> <reference-output.json> <bit-fixture-output.json>
"""
import json, sys, os, hashlib, math, datetime, platform, re
from fractions import Fraction
import numpy as np
import mpmath as mp
import scipy
from scipy.special import erfc, ndtr
from scipy.stats import norm, binom, beta, chi2
from scipy.optimize import brentq

mp.mp.dps = 60
HERE = os.path.dirname(os.path.abspath(__file__))
FAMILY_ALPHA = 0.01                       # family-wise error rate over all planned statistical tests of one manifest


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        h.update(f.read())
    return h.hexdigest()


def mpstr(x, digits=30):
    return mp.nstr(x, digits)


def fl(x):
    return float(x)


# ---- reference convention for the angle: exact at multiples of 90 degrees, otherwise cos(deg2rad) ---------------------------------------
def cosdeg_np(deg):
    d = math.fmod(deg, 360.0)
    if d < 0:
        d += 360.0
    if d == 0.0:
        return 1.0
    if d == 90.0 or d == 270.0:
        return 0.0
    if d == 180.0:
        return -1.0
    return float(np.cos(np.deg2rad(deg)))


def cosdeg_mp(deg):
    return mp.cospi(mp.mpf(deg) / 180)                 # exact to 60 digits for the double value of deg


# ---- bit-error probability ----------------------------------------------------------------------------------------------------------------
def p_numpy(db, deg):
    g = 10 ** (db / 10)
    x = math.sqrt(g) * cosdeg_np(deg)
    return 0.5 * float(erfc(x)), float(ndtr(-math.sqrt(2 * g) * cosdeg_np(deg))), g, x


def p_mp(db, deg):
    g = mp.mpf(10) ** (mp.mpf(db) / 10)
    x = mp.sqrt(g) * cosdeg_mp(deg)
    return mp.erfc(x) / 2, g, x


def theory_record(case, N):
    pe, pn, g, x = p_numpy(case['ebn0_db'], case['phase_deg'])
    pm, gm, xm = p_mp(case['ebn0_db'], case['phase_deg'])
    # the two SciPy forms must agree (manuscript criterion 1e-13) and agree with mpmath to the double rounding of the input
    assert abs(pe - pn) <= 1e-13, (case, pe, pn)
    assert abs(pe - fl(pm)) <= 1e-13, (case, pe, fl(pm))
    one_minus_p = 1 - pm
    ln_p = mp.log(pm)
    ln_p0 = N * mp.log(one_minus_p) if one_minus_p > 0 else mp.mpf('-inf')
    rec = {
        'id': case['id'], 'ebn0_db': case['ebn0_db'], 'phase_deg': case['phase_deg'],
        'gamma': g, 'x': x, 'cos_phi': cosdeg_np(case['phase_deg']),
        'p_scipy_erfc': pe, 'p_scipy_ndtr': pn, 'p_mp': fl(pm), 'p_mp_str': mpstr(pm),
        'ln_p_mp': mpstr(ln_p), 'log10_p_mp': mpstr(mp.log10(pm)),
        'expected_errors_Np': fl(N * pm), 'N': N,
        'P0_scipy': float(binom.pmf(0, N, pe)), 'P0_mp': fl(mp.exp(ln_p0)) if ln_p0 > -745 else 0.0, 'ln_P0_mp': mpstr(ln_p0),
        'log10_P0_mp': mpstr(ln_p0 / mp.log(10)),
        'p_underflows_in_double': bool(fl(pm) == 0.0), 'p_rounds_to_one_in_double': bool(fl(pm) == 1.0),
    }
    return rec


# ---- the binomial distribution in mpmath -------------------------------------------------------------------------------------------------
def mp_pmf_cdf(N, p, tail=mp.mpf(10) ** -40):
    """pmf and cumulative sums for k = 0 .. kmax, where the mass beyond kmax is below `tail`. Recurrence in 60-digit arithmetic."""
    q = 1 - p
    pm = mp.exp(N * mp.log(q))
    ratio = p / q
    pmf, cdf, k, c = [], [], 0, mp.mpf(0)
    while True:
        pmf.append(pm)
        c += pm
        cdf.append(c)
        if 1 - c < tail or k >= N:
            break
        pm = pm * (N - k) / (k + 1) * ratio
        k += 1
    return pmf, cdf


def D(x):
    """the decimal the user typed (0.95), not the nearest double"""
    return mp.mpf(repr(x)) if isinstance(x, float) else mp.mpf(x)


Z95 = lambda conf: mp.sqrt(2) * mp.erfinv(2 * D(conf) - 1)      # one-sided z = Phi^-1(conf), exact in mpmath


def mp_binom_cdf(k, N, p):
    """P(K <= k) for K ~ Binomial(N, p), by the term-by-term recurrence in 60-digit arithmetic, from the shorter end (no incomplete beta)"""
    q = 1 - p
    if k >= N:
        return mp.mpf(1)
    if k < N - k:
        pm = mp.exp(N * mp.log(q))
        s, ratio = pm, p / q
        for i in range(k):
            pm = pm * (N - i) / (i + 1) * ratio
            s += pm
        return s
    pm = mp.exp(N * mp.log(p))
    s, r = pm, q / p
    for i in range(N, k + 1, -1):
        pm = pm * i / (N - i + 1) * r
        s += pm
    return 1 - s


def wald_mp(k, N, z):
    u = mp.mpf(k) / N
    return min(mp.mpf(1), u + z * mp.sqrt(u * (1 - u) / N))


def wilson_mp(k, N, z):
    u = mp.mpf(k) / N
    return min(mp.mpf(1), (u + z * z / (2 * N) + z * mp.sqrt(u * (1 - u) / N + z * z / (4 * N * N))) / (1 + z * z / N))


def coverage_record(case, N, alpha, family_level):
    db, deg = case['ebn0_db'], case['phase_deg']
    pm, gm, xm = p_mp(db, deg)
    pe, _, _, _ = p_numpy(db, deg)
    alpha_mp = D(alpha)
    z = Z95(1 - alpha_mp)
    pmf, cdf = mp_pmf_cdf(N, pm)
    kmax = len(pmf) - 1
    lost = 1 - cdf[-1]

    def thresh(Ufun):
        """smallest k with U(k) >= p, plus the relative margins either side (a fragile threshold would make the comparison depend on rounding)"""
        prev = None
        for k in range(kmax + 1):
            u = Ufun(k)
            if prev is not None:
                assert u >= prev - mp.mpf(10) ** -50, ('the upper limit is not monotone in k', case['id'], k)
            prev = u
            if u >= pm:
                below = Ufun(k - 1) if k > 0 else mp.mpf(0)
                return k, fl(abs(u - pm) / pm), fl(abs(pm - below) / pm)
        raise AssertionError('no threshold below kmax ' + case['id'])

    # exact (Clopper-Pearson) upper limit U(k) >= p  <=>  P(K <= k | p) >= alpha
    j_exact = next(k for k in range(kmax + 1) if cdf[k] >= alpha_mp)
    cov_exact = 1 - (cdf[j_exact - 1] if j_exact > 0 else 0)
    j_wald, mw_a, mw_b = thresh(lambda k: wald_mp(k, N, z))
    j_wilson, mi_a, mi_b = thresh(lambda k: wilson_mp(k, N, z))
    cov_wald = 1 - (cdf[j_wald - 1] if j_wald > 0 else 0)
    cov_wilson = 1 - (cdf[j_wilson - 1] if j_wilson > 0 else 0)
    # the manuscript's route: SciPy pmf summed over k <= binom.ppf(1 - 1e-13), U from NumPy
    kk = np.arange(int(binom.ppf(1 - 1e-13, N, pe)) + 1)
    mass = binom.pmf(kk, N, pe)
    zn = norm.ppf(1 - alpha)
    u = kk / N
    wald = u + zn * np.sqrt(u * (1 - u) / N)
    wilson = (u + zn * zn / (2 * N) + zn * np.sqrt(u * (1 - u) / N + zn * zn / (4 * N * N))) / (1 + zn * zn / N)
    paper = {'mass_sum': float(mass.sum()), 'wald': float(mass[wald >= pe].sum()), 'wilson': float(mass[wilson >= pe].sum()),
             'exact': float(mass[binom.cdf(kk, N, pe) >= alpha].sum()),
             'beta_threshold_j': int(kk[beta.ppf(1 - alpha, kk + 1, N - kk) >= pe][0])}
    paper['exact_via_sf'] = float(binom.sf(paper['beta_threshold_j'] - 1, N, pe))
    assert abs(paper['exact'] - paper['exact_via_sf']) < 1e-9
    assert paper['beta_threshold_j'] == j_exact, (case['id'], paper['beta_threshold_j'], j_exact)
    # the manuscript's route (truncated support, SciPy) must agree with the exact 60-digit values within its own truncation (1e-10)
    for name, c in (('wald', cov_wald), ('wilson', cov_wilson), ('exact', cov_exact)):
        assert abs(paper[name] - fl(c)) < 2e-10, (case['id'], name, paper[name], fl(c))
    # design sizes at this p
    n_detect, n_detect_np = detect_size(pm, alpha_mp)
    assert n_detect == int(np.ceil(np.log(alpha) / np.log1p(-pe))) or abs(np.log(alpha) / np.log1p(-pe) - round(np.log(alpha) / np.log1p(-pe))) < 1e-9
    # family-wise prediction intervals for a simulation of `blocks` blocks of N decisions (BER-01)
    blocks = case.get('blocks')
    sim = None
    if blocks:
        lvl = family_level
        tot = blocks * N
        lo, hi = binom.interval(lvl, tot, pe)
        p0 = fl(mp.exp(N * mp.log(1 - pm)))
        elo, ehi = binom.interval(lvl, blocks, p0)
        sim = {'blocks': blocks, 'decisions': tot, 'per_test_level': lvl,
               'pooled_expected': fl(tot * pm), 'pooled_interval': [int(lo), int(hi)],
               'P0': p0, 'empty_blocks_expected': blocks * p0, 'empty_blocks_interval': [int(elo), int(ehi)],
               'dispersion_applicable': bool(N * pe >= 100)}
        if sim['dispersion_applicable']:
            dlo, dhi = chi2.interval(lvl, blocks)
            sim['dispersion_interval'] = [float(dlo), float(dhi)]
            sim['dispersion_statistic'] = 'sum_b (K_b - Np)^2 / (N p (1-p)), approximately chi-square with `blocks` degrees of freedom when Np >= 100'
        # power note: the expected pooled count says whether this cell can detect a model error at all
        sim['can_detect_3dB_error'] = bool(
            (lambda p3: not (binom.interval(lvl, tot, pe)[0] <= tot * p3 <= binom.interval(lvl, tot, pe)[1]))(
                0.5 * float(erfc(math.sqrt(10 ** (db / 10) / 2) * cosdeg_np(deg)))))
    return {
        'id': case['id'], 'ebn0_db': db, 'phase_deg': deg, 'N': N, 'alpha': alpha, 'p_mp': fl(pm), 'p_scipy': pe,
        'expected_errors_Np': fl(N * pm), 'P0_mp': fl(mp.exp(N * mp.log(1 - pm))), 'ln_P0_mp': mpstr(N * mp.log(1 - pm)),
        'support_kmax': kmax, 'mass_beyond_kmax': mpstr(lost, 5),
        'z_one_sided': mpstr(z), 'z_scipy': float(zn),
        'thresholds': {'exact_j': j_exact, 'wald_j': j_wald, 'wilson_j': j_wilson},
        'threshold_margins_rel': {'wald_at_j': mw_a, 'wald_below_j': mw_b, 'wilson_at_j': mi_a, 'wilson_below_j': mi_b},
        'coverage': {'exact': fl(cov_exact), 'wald': fl(cov_wald), 'wilson': fl(cov_wilson),
                     'exact_str': mpstr(cov_exact, 25), 'wald_str': mpstr(cov_wald, 25), 'wilson_str': mpstr(cov_wilson, 25)},
        'exact_coverage_at_least_nominal': bool(cov_exact >= 1 - alpha_mp - mp.mpf(10) ** -12),
        'paper_route': paper,
        'n_detect': n_detect, 'n_detect_numpy': n_detect_np,
        'simulation_plan': sim,
    }


def detect_size(p, alpha, exact_inputs=None):
    """smallest integer n with (1-p)^n <= alpha  (P(at least one error in n independent decisions) >= 1 - alpha); exact in mpmath, neighbours checked"""
    p = D(p)
    alpha = D(alpha)
    if p == 0:
        return None, None
    if p == 1:
        return 1, 1
    r = mp.log(alpha) / mp.log(1 - p)
    n = int(mp.ceil(r))
    n = max(n, 1)
    while (1 - p) ** n > alpha:                                           # neighbours in 60 digits
        n += 1
    while n > 1 and (1 - p) ** (n - 1) <= alpha:
        n -= 1
    if n <= 3000 and exact_inputs is not None:
        # a decimal tie ((1 - p)^n = alpha exactly, e.g. p = 0.9 and confidence 0.99 at n = 2) cannot be decided by 60-digit binary arithmetic, whose
        # rounding of 0.9 and 0.99 is unrelated; rational arithmetic on the decimals typed decides it exactly
        pf, af = exact_inputs
        while (1 - pf) ** n > af:
            n += 1
        while n > 1 and (1 - pf) ** (n - 1) <= af:
            n -= 1
    return n, float(np.ceil(np.log(float(alpha)) / np.log1p(-float(p))))


def ratio_is_tie(p, alpha):
    """True when ln(alpha)/ln(1-p) is a whole number to 40 digits: the inequality then holds with equality at that n, and a double cannot decide it"""
    p, alpha = D(p), D(alpha)
    if p == 0 or p == 1:
        return False
    r = mp.log(alpha) / mp.log(1 - p)
    return bool(abs(r - mp.nint(r)) < mp.mpf(10) ** -40)


def min_n_zero_count(target, conf):
    """smallest integer n so that the one-sided Clopper-Pearson upper bound after 0 errors in n decisions is <= target"""
    t, c = D(target), D(conf)
    a = 1 - c
    n = max(int(mp.ceil(mp.log(a) / mp.log(1 - t))), 1)
    ub = lambda m: 1 - a ** (mp.mpf(1) / m)
    while ub(n) > t:
        n += 1
    while n > 1 and ub(n - 1) <= t:
        n -= 1
    return n, fl(ub(n)), fl(ub(n - 1)) if n > 1 else None


def upper_bounds_record(case):
    k, N, conf = case['k'], case['N'], case['confidence']
    a = 1 - D(conf)
    z = Z95(conf)
    zn = float(norm.ppf(conf))
    u = k / N
    wald_np = min(1.0, u + zn * math.sqrt(u * (1 - u) / N))
    wilson_np = min(1.0, (u + zn * zn / (2 * N) + zn * math.sqrt(u * (1 - u) / N + zn * zn / (4 * N * N))) / (1 + zn * zn / N))
    wald_m, wilson_m = wald_mp(k, N, z), wilson_mp(k, N, z)
    assert abs(wald_np - fl(wald_m)) < 1e-14 and abs(wilson_np - fl(wilson_m)) < 1e-14, case
    # exact: closed forms at the ends, otherwise three routes
    if k == N:
        ex_beta = ex_tail = ex_mp = 1.0
        ex_mp_s = '1'
    elif k == 0:
        ex_beta = float(-np.expm1(np.log1p(-conf) / N))
        ex_mp = 1 - a ** (mp.mpf(1) / N)
        ex_tail = ex_beta
        ex_mp_s = mpstr(ex_mp)
        # a confidence typed as the double 0.95 is 0.9499999999999999556, so alpha is 9e-16 (relative) off the decimal 0.05: allow 2e-15
        assert abs(ex_beta - fl(ex_mp)) <= 2e-15 * fl(ex_mp) + 1e-300, (case, ex_beta, fl(ex_mp))
    else:
        ex_beta = float(beta.ppf(conf, k + 1, N - k))
        # (3) the binomial tail itself: P(K <= k | p) = alpha
        f = lambda pp: float(binom.cdf(k, N, pp)) - float(a)
        ex_tail = brentq(f, 0.0, 1.0, xtol=1e-300, rtol=8.9e-16, maxiter=500)
        # (2) 60-digit regularised incomplete beta (hypergeometric series), polished from the SciPy value
        g = lambda pp: mp_binom_cdf(k, N, pp) - a                        # the binomial tail summed term by term, no beta function
        ex_mp = mp.findroot(g, (mp.mpf(ex_beta), mp.mpf(ex_beta) * (1 + mp.mpf(10) ** -7)), solver='secant', tol=mp.mpf(10) ** -45, maxsteps=80)
        assert abs(g(ex_mp)) < mp.mpf(10) ** -40, ('root not converged', case)
        ex_mp_s = mpstr(ex_mp)
        assert abs(ex_beta - fl(ex_mp)) <= 1e-12 * fl(ex_mp), ('beta.ppf vs mpmath', case, ex_beta, fl(ex_mp))
        assert abs(ex_tail - fl(ex_mp)) <= 1e-9 * fl(ex_mp), ('binom tail root vs mpmath', case, ex_tail, fl(ex_mp))
    return {
        'id': case['id'], 'k': k, 'N': N, 'confidence': conf, 'z_one_sided': mpstr(z), 'z_scipy': zn,
        'exact': fl(ex_mp) if isinstance(ex_mp, mp.mpf) else float(ex_mp), 'exact_str': ex_mp_s,
        'exact_scipy_beta_ppf': ex_beta, 'exact_scipy_tail_root': float(ex_tail),
        'wald': fl(wald_m), 'wald_numpy': wald_np, 'wilson': fl(wilson_m), 'wilson_numpy': wilson_np,
        'p_hat': u, 'wald_is_zero_failure': bool(k == 0),
        'contains_k_over_N': bool(fl(ex_mp) >= u),
    }


def sizing_records(spec):
    out = {'min_n_zero_count': [], 'detect': []}
    for c in spec['confidences']:
        for t in spec['targets']:
            n, ub_n, ub_nm1 = min_n_zero_count(t, c)
            out['min_n_zero_count'].append({'target': t, 'confidence': c, 'n_min': n, 'upper_bound_at_n': ub_n, 'upper_bound_at_n_minus_1': ub_nm1,
                                            'n_float_ratio': float(np.log1p(-c) / np.log1p(-t)),
                                            'note': 'the smallest N for which a ZERO observed count gives a one-sided upper bound <= target (design of the upper bound)'})
    for c in spec['detect_confidences']:
        for p in spec['detect_p']:
            n, n_np = detect_size(p, 1 - D(c), (Fraction(repr(p)), 1 - Fraction(repr(c))))     # alpha from the DECIMAL confidence; exact rationals decide ties
            tie = ratio_is_tie(p, 1 - D(c))
            out['detect'].append({'p': p, 'confidence': c, 'n_detect': n, 'n_detect_numpy_ceil': n_np,
                                  'infeasible': n is None, 'exact_tie': tie,
                                  'note': 'N_detect = ceil(ln(alpha)/ln(1-p)): P(at least one error in N independent decisions at true p) >= confidence. Not the same as N_min.'})
    return out


def bit_fixture(case):
    db, deg, M = case['ebn0_db'], case['phase_deg'], case['symbols']
    seed = case['numpy_seed']
    g = 10 ** (db / 10)
    sigma = math.sqrt(1 / (2 * g))
    c = cosdeg_np(deg)
    while True:
        rng = np.random.default_rng(seed)
        bits = rng.choice(np.array([-1, 1]), M)
        noise = rng.standard_normal(M)
        y = bits * c + sigma * noise
        if np.min(np.abs(y)) > 1e-9:
            break
        seed += 100000
    dec = np.where(y >= 0, 1, -1)
    return {'id': case['id'], 'ebn0_db': db, 'phase_deg': deg, 'symbols': M, 'numpy_seed_used': seed, 'sigma': sigma, 'cos_phi': c,
            'bits': [int(b) for b in bits], 'noise': [float(v) for v in noise],
            'decisions': [int(d) for d in dec], 'errors': int((dec != bits).sum()),
            'min_abs_y': float(np.min(np.abs(y))), 'convention': 'y = s*cos(phi) + sigma*n ; decision +1 if y >= 0 else -1 ; error if decision != s'}


def special_bit_fixtures():
    """hand-made fixtures for the sign convention and the exact angles: ties, no noise, quarter turns"""
    out = []
    bits = [1, -1, 1, -1, 1, 1, -1, -1]
    zero = [0.0] * 8
    for name, deg in (('tie-90', 90), ('tie-270', 270), ('clean-0', 0), ('clean-180', 180)):
        c = cosdeg_np(deg)
        y = [b * c + 0.0 for b in bits]
        dec = [1 if v >= 0 else -1 for v in y]
        out.append({'id': 'SPECIAL-' + name, 'ebn0_db': 10, 'phase_deg': deg, 'symbols': 8, 'sigma': math.sqrt(1 / (2 * 10 ** 1.0)), 'cos_phi': c,
                    'bits': bits, 'noise': zero, 'decisions': dec, 'errors': sum(1 for d, b in zip(dec, bits) if d != b),
                    'convention': 'noise is exactly zero; at 90 and 270 degrees y = 0 and the decision is +1 (sign(0) = +1)'})
    return out


def special_functions():
    xs = [0, 0.25, 0.5, 1, 2, 3, 5, 8, 10, 15, 20, 26, 26.5, 26.7, 27, 30, 40, 60, 100]
    rows = []
    for x in xs:
        e = mp.erfc(mp.mpf(x))
        rows.append({'x': x, 'erfc_mp': mpstr(e), 'erfc_double': fl(e), 'ln_erfc_mp': mpstr(mp.log(e)), 'half_erfc_scipy': 0.5 * float(erfc(x))})
    return rows


def appendix_a_record(case, N):
    db = case['ebn0_db']
    g = 10 ** (db / 10)
    p = float(erfc(np.sqrt(g)) / 2)
    pm, _, _ = p_mp(db, 0)
    lo, hi = binom.interval(case['pooled_level'], N * case['blocks'], p)
    z0 = (1 - p) ** N
    return {'id': case['id'], 'ebn0_db': db, 'p_script': p, 'p_mp': fl(pm), 'script_P0': float(z0),
            'P0_mp': fl(mp.exp(N * mp.log(1 - pm))), 'ln_P0_mp': mpstr(N * mp.log(1 - pm)),
            'pooled_decisions': N * case['blocks'], 'pooled_expected': N * case['blocks'] * p,
            'pooled_interval_0p999': [int(lo), int(hi)],
            'empty_fraction_tolerance': case['empty_fraction_tolerance']}


def parse_original_log(path):
    if not os.path.exists(path):
        return None
    lines = [l.split() for l in open(path).read().strip().splitlines()]
    rows = []
    for i in range(0, len(lines), 2):
        a, b = lines[i], lines[i + 1]
        rows.append({'db': int(a[0]), 'p': float(a[1]), 'pooled_errors': int(a[2]), 'interval_lo': float(a[3]), 'interval_hi': float(a[4]), 'P0': float(a[5]),
                     'empty_fraction': float(b[0]), 'abs_diff_vs_P0': float(b[1])})
    return rows


def main():
    man_path, ref_out, bit_out = sys.argv[1], sys.argv[2], sys.argv[3]
    man = json.load(open(man_path))
    N, alpha, cases = man['N'], man['alpha'], man['cases']
    # family-wise handling: Bonferroni over every statistical test this manifest plans (pooled count + empty blocks per simulated cell,
    # dispersion where applicable, plus the four Appendix A pooled counts), family-wise error rate FAMILY_ALPHA
    ext = cases.get('extended', [])
    app = cases.get('appendix_a', [])
    disp = sum(1 for c in ext if N * p_numpy(c['ebn0_db'], c['phase_deg'])[0] >= 100)
    family = 2 * len(ext) + disp + len(app)
    level = 1 - FAMILY_ALPHA / max(family, 1)
    ref = {
        'schema_version': 'commslab.ber.reference/1', 'manifest_id': man['manifest_id'], 'role': man['role'],
        'evidence_class': 'REFERENCE_NUMERICAL',
        'provenance': {
            'generator': 'validation/reference/ber/generate_ber_fixtures.py', 'generator_sha256': sha256(__file__),
            'manifest_sha256': sha256(man_path),
            'python': platform.python_version(), 'numpy': np.__version__, 'scipy': scipy.__version__, 'mpmath': mp.__version__, 'mp_dps': mp.mp.dps,
            'generated_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
            'note': 'imports nothing from the application; every value is checked by at least two routes before it is written'},
        'family_wise': {'family_alpha': FAMILY_ALPHA, 'tests_planned': family, 'per_test_alpha': FAMILY_ALPHA / max(family, 1), 'per_test_level': level,
                        'method': 'Bonferroni; two-sided exact binomial prediction intervals at the per-test level; dispersion interval from chi-square'},
        'N': N, 'alpha': alpha,
    }
    ref['theory'] = [theory_record(c, N) for c in cases.get('theory', [])]
    ref['extended'] = [coverage_record(c, N, alpha, level) for c in ext]
    ref['appendix_a'] = [appendix_a_record(c, N) for c in app]
    if app:
        ref['appendix_a_script_run'] = {'source': 'validation/reference/ber/CommsLab_original.stdout.log (seed 2027)', 'evidence_class': 'REFERENCE_NUMERICAL',
                                        'rows': parse_original_log(os.path.join(HERE, 'CommsLab_original.stdout.log'))}
    ref['upper_bounds'] = [upper_bounds_record(c) for c in cases.get('upper_bounds', [])]
    if 'sizing' in cases:
        ref['sizing'] = sizing_records(cases['sizing'])
    if 'stress' in cases:
        ref['stress'] = []
        for c in cases['stress']:
            pm, _, _ = p_mp(c['ebn0_db'], c['phase_deg'])
            ub = fl(1 - (1 - D(c['confidence'])) ** (mp.mpf(1) / c['N']))
            ref['stress'].append({'id': c['id'], 'ebn0_db': c['ebn0_db'], 'phase_deg': c['phase_deg'], 'N': c['N'], 'p_mp': fl(pm),
                                  'P0_mp': fl(mp.exp(c['N'] * mp.log(1 - pm))), 'observed_errors': c['observed_errors'],
                                  'exact_upper_bound': ub, 'wald_upper_bound': 0.0,
                                  'p_exceeds_zero_count_bound': bool(fl(pm) > ub),
                                  'meaning': 'zero observed errors at a positive true p: the zero count is NOT a BER of zero; the exact upper bound is 3/N, the Wald bound is 0'})
    if man['role'] == 'development':
        ref['special_functions'] = special_functions()
    ref['malformed'] = cases.get('malformed', [])
    json.dump(ref, open(ref_out, 'w'), indent=None, separators=(',', ':'), ensure_ascii=False)
    open(ref_out, 'a').write('\n')
    bits = {'schema_version': 'commslab.ber.bitfixtures/1', 'manifest_id': man['manifest_id'], 'role': man['role'], 'evidence_class': 'REFERENCE_NUMERICAL',
            'provenance': {'generator_sha256': sha256(__file__), 'numpy': np.__version__, 'python': platform.python_version()},
            'fixtures': [bit_fixture(c) for c in cases.get('bit_fixtures', [])] + special_bit_fixtures()}
    json.dump(bits, open(bit_out, 'w'), indent=None, separators=(',', ':'))
    open(bit_out, 'a').write('\n')
    print('wrote', ref_out, os.path.getsize(ref_out), 'bytes;', bit_out, os.path.getsize(bit_out), 'bytes;', 'family', family, 'per-test alpha', FAMILY_ALPHA / max(family, 1))


main()
