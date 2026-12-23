#!/usr/bin/env python3
"""Generate independent reference values for the CommsLab engine (src/engine).

Nothing here imports or reads the JavaScript engine. Every expected value is computed with numpy, scipy, mpmath or
scikit-rf from the equations' definitions, in a different formulation from the engine where one exists (for example the
receiver cascade is evaluated by propagating noise POWER stage by stage with thermal-equilibrium bookkeeping, not with the
Friis noise-factor formula the engine uses).

Run (needs numpy scipy mpmath scikit-rf):  python3 validation/scripts/generate_reference_cases.py
Writes validation/reference_cases/engine-reference.json
"""
import json, sys, platform, datetime, math
import numpy as np, scipy, mpmath as mp, skrf as rf
from scipy import signal, stats

mp.mp.dps = 50
K = mp.mpf('1.380649e-23'); C = mp.mpf(299792458); T0 = mp.mpf(290)
out = {"provenance": {
    "generated_by": "validation/scripts/generate_reference_cases.py",
    "generated_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "python": platform.python_version(), "numpy": np.__version__, "scipy": scipy.__version__,
    "mpmath": mp.__version__, "scikit-rf": rf.__version__,
    "note": "Values are produced by the libraries above, not typed in. The JavaScript engine is never imported."}}

# --- erfc / Q / BPSK BER (mpmath, 50 digits) --------------------------------------------------------------------------
xs = [0, 0.1, 0.5, 1, 1.5, 1.99, 2, 2.5, 3, 4, 5, 8, 10, 15, 20, 26]
out["erfc"] = [{"x": x, "erfc": float(mp.erfc(mp.mpf(x)))} for x in xs] + [{"x": -1.5, "erfc": float(mp.erfc(mp.mpf(-1.5)))}]
out["qfunc"] = [{"x": x, "q": float(mp.erfc(mp.mpf(x) / mp.sqrt(2)) / 2)} for x in (0, 1, 3, 5, 6)]
out["ber_bpsk"] = [{"ebn0_db": d, "ber": float(mp.erfc(mp.sqrt(mp.mpf(10) ** (mp.mpf(d) / 10))) / 2)} for d in (-5, 0, 2, 4, 6, 8, 9.6, 10, 12)]
# QPSK symbol error: 2q - q^2
out["ser_qpsk"] = [{"ebn0_db": d, "ser": float(2 * (mp.erfc(mp.sqrt(mp.mpf(10) ** (mp.mpf(d) / 10))) / 2) - (mp.erfc(mp.sqrt(mp.mpf(10) ** (mp.mpf(d) / 10))) / 2) ** 2)} for d in (0, 4, 8)]

# --- scalar relations (mpmath) ---------------------------------------------------------------------------------------
def dbm(w): return float(10 * mp.log10(w / mp.mpf('1e-3')))
out["thermal_noise_dbm"] = [{"T": T, "B": B, "dbm": dbm(K * mp.mpf(T) * mp.mpf(B))} for T, B in ((290, 1e4), (290, 1), (290, 1e6), (20, 1e4), (1000, 1e9), (77, 3e3))]
out["fspl_db"] = [{"f_hz": f, "d_m": d, "db": float(20 * mp.log10(4 * mp.pi * mp.mpf(d) * mp.mpf(f) / C))}
                  for f, d in ((2.4e9, 1000), (1.01e6, 800e3), (98.1e6, 30e3), (11e9, 40e3), (6e9, 50e3), (12e9, 35786e3), (5e9, 1500))]
out["shannon"] = [{"B": B, "snr_db": s, "c_bps": float(mp.mpf(B) * mp.log(1 + mp.mpf(10) ** (mp.mpf(s) / 10), 2))} for B, s in ((1e6, 10), (10e3, 20), (3e3, 0), (1e9, -10))]
out["wideband_limit_over_n0"] = float(1 / mp.log(2))
out["shannon_limit_ebn0_db"] = float(10 * mp.log10(mp.log(2)))
out["two_ray_db"] = [{"d": d, "ht": ht, "hr": hr, "db": float(40 * mp.log10(mp.mpf(d)) - 20 * mp.log10(mp.mpf(ht) * hr))} for d, ht, hr in ((1000, 30, 2), (5000, 50, 1.5))]
out["log_distance_db"] = [{"f_hz": 2.4e9, "d_m": d, "n": n, "d0": 1, "db": float(20 * mp.log10(4 * mp.pi * 1 * mp.mpf('2.4e9') / C) + 10 * n * mp.log10(mp.mpf(d)))} for d, n in ((10, 3.0), (50, 3.5), (1, 2.0))]

# --- receiver cascade: independent route, noise POWER propagated stage by stage -------------------------------------
def cascade_by_power(stages, Ts, B, Psig_w):
    """Return output SNR (dB) by tracking noise power at each stage output. Active stage: adds k T0 (F-1) B G referred to its
    output (definition of F with a T0 source). Passive stage at Tp: output noise = G*N_in + (1-G)*k*Tp*B (thermal equilibrium)."""
    N = K * mp.mpf(Ts) * mp.mpf(B); S = mp.mpf(Psig_w)
    for st in stages:
        G = mp.mpf(10) ** (mp.mpf(st["gain_db"]) / 10)
        if st["kind"] == "passive":
            Tp = mp.mpf(st.get("tphys", 290)); N = G * N + (1 - G) * K * Tp * mp.mpf(B)
        else:
            F = mp.mpf(10) ** (mp.mpf(st["nf_db"]) / 10); N = G * N + G * K * T0 * (F - 1) * mp.mpf(B)
        S = G * S
    # equivalent input noise factor / temperature from the total output noise with a T0 source
    return float(10 * mp.log10(S / N))
def cascade_total_nf_by_power(stages, B):
    N = K * T0 * mp.mpf(B); Gt = mp.mpf(1)
    for st in stages:
        G = mp.mpf(10) ** (mp.mpf(st["gain_db"]) / 10)
        if st["kind"] == "passive":
            Tp = mp.mpf(st.get("tphys", 290)); N = G * N + (1 - G) * K * Tp * mp.mpf(B)
        else:
            F = mp.mpf(10) ** (mp.mpf(st["nf_db"]) / 10); N = G * N + G * K * T0 * (F - 1) * mp.mpf(B)
        Gt *= G
    F_tot = N / (K * T0 * mp.mpf(B) * Gt)         # total noise factor with a T0 source
    return float(10 * mp.log10(F_tot)), float(T0 * (F_tot - 1))
bench = [dict(kind="passive", gain_db=-1.5), dict(kind="active", gain_db=15, nf_db=2.5), dict(kind="active", gain_db=-7, nf_db=7), dict(kind="active", gain_db=30, nf_db=4)]
cases = []
def add_case(name, stages, Ts, B, Ps_dbm):
    Pw = mp.mpf('1e-3') * mp.mpf(10) ** (mp.mpf(Ps_dbm) / 10)
    nf, te = cascade_total_nf_by_power(stages, B)
    cases.append({"name": name, "stages": stages, "Ts": Ts, "B": B, "Psig_dbm": Ps_dbm, "nf_db": nf, "te_k": te,
                  "snr_out_db": cascade_by_power(stages, Ts, B, Pw), "snr_in_db": float(10 * mp.log10(Pw / (K * mp.mpf(Ts) * mp.mpf(B))))})
add_case("bench defaults, 290 K source (feeder at 290 K)", bench, 290, 1e4, -90)
add_case("bench defaults, 20 K source (feeder still at 290 K)", bench, 20, 1e4, -90)
add_case("cold feeder at 77 K, 20 K source", [dict(bench[0], tphys=77)] + bench[1:], 20, 1e4, -90)
add_case("LNA first, then the 1.5 dB feeder (290 K)", [bench[1], bench[0], bench[2], bench[3]], 290, 1e4, -90)
add_case("3.0103 dB passive at 290 K alone", [dict(kind="passive", gain_db=-3.0102999566398116)], 290, 1e4, -90)
add_case("single 10 dB passive at 0 K physical (noiseless attenuator limit), 100 K source", [dict(kind="passive", gain_db=-10, tphys=0)], 100, 1e6, -100)
out["cascade"] = cases

# Link Lab (module 4) default state, 290 K and 20 K sources: signal at the antenna terminals = Ps + Gt + Gr - FSPL(1.010 MHz, 800 km)
fspl_def = 20 * mp.log10(4 * mp.pi * mp.mpf('800e3') * mp.mpf('1.010e6') / C)
sant_dbm = mp.mpf(0) + 2 + 2 - fspl_def
bench_cases = []
for Ts in (290, 20):
    Pw = mp.mpf('1e-3') * mp.mpf(10) ** (sant_dbm / 10)
    nf, te = cascade_total_nf_by_power(bench, 1e4)
    bench_cases.append({"Ts": Ts, "B": 1e4, "fspl_db": float(fspl_def), "sant_dbm": float(sant_dbm), "nf_db": nf, "te_k": te,
                        "snr_in_db": float(10 * mp.log10(Pw / (K * mp.mpf(Ts) * 1e4))), "snr_out_db": cascade_by_power(bench, Ts, 1e4, Pw),
                        "capacity_bps": float(mp.mpf(1e4) * mp.log(1 + Pw / (K * (mp.mpf(Ts) + mp.mpf(te)) * 1e4), 2))})
out["bench_defaults"] = bench_cases

# --- transmission line / Smith chart with scikit-rf --------------------------------------------------------------------
def skrf_input(zl, z0, d_wavelengths, alpha_np_per_wl=0.0):
    f = rf.Frequency(1, 1, 1, 'ghz')
    beta = 2 * math.pi            # per wavelength; use "metre" = 1 wavelength with gamma per metre
    gamma = alpha_np_per_wl + 1j * beta
    media = rf.media.DefinedGammaZ0(f, z0=z0, gamma=gamma)
    line = media.line(d_wavelengths, unit='m')            # length measured in wavelengths (1 m == 1 wavelength here)
    s_load = rf.Network(frequency=f, s=np.array([[[ (zl - z0) / (zl + z0) ]]]), z0=z0)
    net = line ** s_load                                   # line terminated in the load
    gin = net.s[0, 0, 0]
    zin = z0 * (1 + gin) / (1 - gin)
    return gin, zin
rows = []
for zl, z0, d, a in ((100 + 50j, 50, 0.125, 0), (100 + 50j, 50, 0.0, 0), (25 - 40j, 50, 0.3, 0), (50 + 0j, 50, 0.37, 0), (20 + 80j, 75, 0.2, 0.1),
                     (200 + 0j, 50, 0.25, 0), (10 + 0j, 50, 0.1, 0.05), (0 + 100j, 50, 0.4, 0), (75 + 0j, 50, 0.6, 0.02)):
    g, z = skrf_input(zl, z0, d, a)
    # independent re-computation of Gamma_L via scikit-rf's own z2s
    gl = rf.network.z2s(np.array([[[zl]]]), z0=z0)[0, 0, 0]
    m = abs(gl)
    rows.append({"zl": [zl.real, zl.imag], "z0": z0, "d_wavelengths": d, "alpha_np_per_wavelength": a,
                 "gamma_load": [gl.real, gl.imag], "gamma_in": [g.real, g.imag], "zin": [z.real, z.imag],
                 "vswr": float((1 + m) / (1 - m)) if m < 1 else None, "rl_db": float(-20 * math.log10(m)) if m > 0 else None,
                 "ml_db": float(-10 * math.log10(1 - m * m)) if m < 1 else None})
out["line_input"] = rows

# --- windows and a coherent tone (numpy / scipy) ------------------------------------------------------------------------
wins = {}
N = 64
for name, w in (("hann", signal.windows.hann(N, sym=False)), ("hamming", signal.windows.hamming(N, sym=False)),
                ("blackman", signal.windows.blackman(N, sym=False)), ("flattop", signal.windows.flattop(N, sym=False)),
                ("kaiser", signal.windows.kaiser(N, 8.6, sym=False)), ("rectangular", np.ones(N))):
    cg = float(np.mean(w)); enbw = float(N * np.sum(w ** 2) / np.sum(w) ** 2)
    wins[name] = {"samples": [float(v) for v in w], "coherent_gain": cg, "enbw_bins": enbw}
out["windows"] = {"N": N, "kaiser_beta": 8.6, "windows": wins}
fs, Nn, k0, A, ph = 1000.0, 256, 20, 1.7, 0.6
n = np.arange(Nn); x = A * np.sin(2 * np.pi * k0 * n / Nn + ph) + 0.25      # tone on an exact bin plus a DC offset
tone = {"fs": fs, "N": Nn, "k0": k0, "A": A, "phase": ph, "dc": 0.25, "window": {}}
for name in ("rectangular", "hann", "hamming", "blackman", "flattop", "kaiser"):
    w = np.ones(Nn) if name == "rectangular" else getattr(signal.windows, name)(Nn, sym=False) if name != "kaiser" else signal.windows.kaiser(Nn, 8.6, sym=False)
    X = np.fft.rfft(x * w); cg = np.mean(w)
    amp = np.abs(X) / (Nn * cg); amp[1:-1] *= 2
    tone["window"][name] = {"bins": {str(k): float(amp[k]) for k in (0, 1, k0 - 2, k0 - 1, k0, k0 + 1, k0 + 2, 100, 128)}}
out["tone"] = tone
rng = np.random.default_rng(12345); y = rng.standard_normal(1024)
out["fft"] = {"x": [float(v) for v in y[:64]], "re": [float(v) for v in np.fft.fft(y[:64]).real], "im": [float(v) for v in np.fft.fft(y[:64]).imag]}

# --- binomial upper confidence bound (scipy) ------------------------------------------------------------------------
out["ber_upper_bound"] = [{"errors": k, "bits": n_, "confidence": 0.95, "bound": float(stats.beta.ppf(0.95, k + 1, n_ - k)) if k > 0 else float(1 - 0.05 ** (1 / n_))}
                          for k, n_ in ((0, 10 ** 6), (1, 10 ** 6), (10, 10 ** 5), (100, 10 ** 4), (1000, 10 ** 5), (5, 10 ** 9), (3, 50))]

# --- statistics for the Monte Carlo engine (P1-5): exact and score binomial intervals, Student t, incomplete beta -----------
# (errors, bits, confidence); the first nine are small and moderate counts, then 0 and all errors, then large n.
BIN_CASES = ((0, 10, 0.95), (1, 10, 0.95), (5, 100, 0.95), (10, 1000, 0.95), (100, 1000, 0.95), (3, 50, 0.90), (50, 100, 0.99), (999, 1000, 0.95),
             (1000, 1000, 0.95), (0, 10 ** 6, 0.95), (23, 10 ** 6, 0.95), (5000, 10 ** 7, 0.95), (250000, 10 ** 6, 0.95), (1, 2, 0.95))
def cp_ref(k, n_, conf):   # Clopper-Pearson from the beta quantile (scipy); 0 and n are the two edge cases of the definition
    a = 1 - conf
    return (0.0 if k == 0 else float(stats.beta.ppf(a / 2, k, n_ - k + 1)), 1.0 if k == n_ else float(stats.beta.ppf(1 - a / 2, k + 1, n_ - k)))
def wilson_ref(k, n_, conf):   # Wilson score at 50 digits; z from the inverse error function, not from a table
    z = mp.sqrt(2) * mp.erfinv(mp.mpf(conf)); p = mp.mpf(k) / n_; den = 1 + z * z / n_
    c = (p + z * z / (2 * n_)) / den; h = z * mp.sqrt(p * (1 - p) / n_ + z * z / (4 * mp.mpf(n_) ** 2)) / den
    return (float(max(mp.mpf(0), c - h)), float(min(mp.mpf(1), c + h)))
out["binom_interval"] = [{"errors": k, "bits": n_, "confidence": cf, "lower": cp_ref(k, n_, cf)[0], "upper": cp_ref(k, n_, cf)[1]} for k, n_, cf in BIN_CASES]
out["wilson_interval"] = [{"errors": k, "bits": n_, "confidence": cf, "lower": wilson_ref(k, n_, cf)[0], "upper": wilson_ref(k, n_, cf)[1]} for k, n_, cf in BIN_CASES]
# Large counts, where a double cannot hold 1 - x precisely: kept apart from binom_interval because the engine is held to a looser bound here.
# Zero errors uses the exact closed form at 50 digits (1 - 0.025^(1/n) rounds to nothing useful at n = 10^12); the rest is scipy's beta.ppf, which
# agrees with an explicit 40-digit sum of the binomial terms to 1e-15 (checked while writing this).
BIG_CASES = ((5, 10 ** 8), (1, 10 ** 9), (5, 10 ** 10), (1, 10 ** 12), (50, 10 ** 12), (0, 10 ** 12))
def cp_big(k, n_):
    a = 0.05
    if k == 0: return 0.0, float(-mp.expm1(mp.log(mp.mpf(a) / 2) / n_))
    return float(stats.beta.ppf(a / 2, k, n_ - k + 1)), float(stats.beta.ppf(1 - a / 2, k + 1, n_ - k))
out["binom_interval_large"] = [{"errors": k, "bits": n_, "confidence": 0.95, "lower": cp_big(k, n_)[0], "upper": cp_big(k, n_)[1]} for k, n_ in BIG_CASES]
# ln B(a, b) at 50 digits from ln Gamma (mpmath); the large cases are where subtracting three ln Gamma values in double precision loses digits.
out["lbeta"] = [{"a": a_, "b": b_, "value": float(mp.loggamma(mp.mpf(a_)) + mp.loggamma(mp.mpf(b_)) - mp.loggamma(mp.mpf(a_) + mp.mpf(b_)))}
                for a_, b_ in ((0.5, 0.5), (1, 1), (2.5, 7), (9.5, 9.5), (10, 10), (10.5, 40), (10, 10 ** 6), (3, 10 ** 9), (50, 10 ** 12), (10 ** 6, 10 ** 6), (10 ** 9, 10 ** 12), (5 * 10 ** 8, 5 * 10 ** 8))]
out["student_t"] = [{"dof": d, "p": p_, "t": float(stats.t.ppf(p_, d))} for d in (1, 2, 3, 5, 9, 29, 99, 999) for p_ in (0.9, 0.975, 0.995)] + \
                   [{"dof": 9, "p": 0.025, "t": float(stats.t.ppf(0.025, 9))}, {"dof": 4.5, "p": 0.975, "t": float(stats.t.ppf(0.975, 4.5))}]
# Incomplete beta: 50-digit mpmath where the parameters are small; scipy.special.betainc where mpmath would take minutes (a + b above 500).
def betainc_ref(x_, a_, b_):
    if a_ + b_ <= 500: return float(mp.betainc(a_, b_, 0, x_, regularized=True)), "mpmath"
    from scipy import special
    return float(special.betainc(a_, b_, x_)), "scipy"
out["beta_inc"] = [{"x": x_, "a": a_, "b": b_, "value": betainc_ref(x_, a_, b_)[0], "source": betainc_ref(x_, a_, b_)[1]}
                   for x_, a_, b_ in ((0.5, 1, 1), (0.1, 2, 5), (0.3, 0.5, 0.5), (0.02, 5, 96), (0.95, 50, 3), (0.0501, 5000, 95000), (0.0049, 500, 99500), (0.25, 20, 60), (0.5, 3000, 3000), (1e-9, 1, 4))]
# Quantiles of the binomial distribution used to set the pass limits of the in-app coverage experiments: with 1000 repeated
# experiments each missing with probability 0.05, more than this many misses has probability below 0.001 if the interval is as good as claimed.
out["binomial_quantile"] = [{"n": n_, "p": p_, "q": 0.999, "k": int(stats.binom.ppf(0.999, n_, p_))} for n_, p_ in ((1000, 0.05),)]

# --- superheterodyne roots (plain arithmetic, solved numerically as roots of |f - flo| = fif) ----------------------------
sup = []
for frf, fif, inj in ((1010, 455, "high"), (1010, 455, "low"), (98.1, 10.7, "high"), (98.1, 10.7, "low"), (9500, 455, "high"), (300, 455, "low"), (300, 455, "high")):
    flo = frf + fif if inj == "high" else frf - fif
    roots = [flo - fif, flo + fif]
    img = [r for r in roots if abs(r - frf) > 1e-9]
    sup.append({"frf": frf, "fif": fif, "inj": inj, "flo": flo if flo > 0 else None, "image": img[0] if img else None, "image_positive": bool(img and img[0] > 0)})
out["superhet"] = sup

# --- P1-2: bit error probability of the other schemes, Q inverse, IF filter shape, image rejection ---------------------------------------
def Q_(x): return mp.erfc(mp.mpf(x) / mp.sqrt(2)) / 2
def ber_ref(scheme, g, M=None):
    g = mp.mpf(g)
    if scheme in ("bpsk", "qpsk"): return Q_(mp.sqrt(2 * g))
    if scheme == "bfsk-coherent": return Q_(mp.sqrt(g))
    if scheme == "dpsk": return mp.exp(-g) / 2
    if scheme == "bfsk-noncoherent": return mp.exp(-g / 2) / 2
    k = mp.log(M, 2)
    if scheme == "mpsk": return (2 / k) * Q_(mp.sqrt(2 * k * g) * mp.sin(mp.pi / M))
    if scheme == "mqam": return (4 / k) * (1 - 1 / mp.sqrt(M)) * Q_(mp.sqrt(3 * k * g / (M - 1)))
gam = [0, 0.01, 0.1, 1, 2, 4, 8, 10, 15.8489319246111, 25, 100, 1000]
cases = [("bpsk", None), ("qpsk", None), ("bfsk-coherent", None), ("dpsk", None), ("bfsk-noncoherent", None), ("mpsk", 4), ("mpsk", 8), ("mpsk", 16), ("mpsk", 32), ("mqam", 4), ("mqam", 16), ("mqam", 64), ("mqam", 256)]
out["ber_awgn"] = [{"scheme": sc, "M": M, "gamma": g, "ber": float(ber_ref(sc, g, M))} for sc, M in cases for g in gam]
# how far the nearest-neighbour approximation sits from the exact symbol error rate divided by k (an approximation of BER itself, Gray mapping assumed)
def ser_psk_exact(M, es):   # Craig's integral, exact for coherent M-PSK in AWGN
    es = mp.mpf(es); return mp.quad(lambda t: mp.exp(-es * mp.sin(mp.pi / M) ** 2 / mp.sin(t) ** 2), [0, (M - 1) * mp.pi / M]) / mp.pi
def ser_qam_exact(M, es):   # square M-QAM, exact
    pr = 2 * (1 - 1 / mp.sqrt(M)) * Q_(mp.sqrt(3 * mp.mpf(es) / (M - 1))); return 1 - (1 - pr) ** 2
chk = []
for sc, M in (("mpsk", 8), ("mpsk", 16), ("mqam", 16), ("mqam", 64)):
    k = int(mp.log(M, 2))
    for db in (0, 2, 4, 6, 8, 10, 12, 14):
        g = mp.mpf(10) ** (mp.mpf(db) / 10); es = k * g
        exact = (ser_psk_exact(M, es) if sc == "mpsk" else ser_qam_exact(M, es)) / k
        ap = ber_ref(sc, g, M)
        chk.append({"scheme": sc, "M": M, "ebn0_db": db, "approx": float(ap), "ser_over_k": float(exact), "ratio": float(ap / exact)})
out["mary_approx_vs_exact_ser"] = chk
ps = [0.5, 0.3, 0.1, 1e-2, 1e-3, 1e-5, 1e-8, 1e-12, 1e-20, 0.7, 0.9, 0.999]
def qinv_ref(p_):   # bisection on Q at 50 digits (Q falls monotonically), not the engine's algorithm run in another language: it uses mpmath's erfc
    lo, hi = mp.mpf(-12), mp.mpf(14); p_ = mp.mpf(p_)
    for _ in range(300):
        mid = (lo + hi) / 2
        if Q_(mid) > p_: lo = mid
        else: hi = mid
    return (lo + hi) / 2
out["qinv"] = [{"p": p_, "x": float(qinv_ref(p_))} for p_ in ps]
# IF filter: scipy's own analog Butterworth design, evaluated at the low-pass equivalent of an offset (omega = 2 offset / bw3dB, cutoff 1 rad/s)
bw = []
for order in (1, 2, 3, 5):
    b, a = signal.butter(order, 1.0, btype="low", analog=True)
    for om in (0.1, 0.5, 1.0, 1.5, 2.0, 4.0, 10.0):
        _, h = signal.freqs(b, a, worN=[om]); bw.append({"order": order, "omega": om, "attenuation_db": float(-20 * np.log10(abs(h[0])))})
out["butterworth_ifilter"] = bw
# image rejection of one tuned circuit: parallel RLC resonant at the signal frequency, loaded Q; ratio of |Z| at resonance to |Z| at the image (complex impedance, numpy)
imr = []
for fs_, fim_, Q_l in ((1010.0, 1920.0, 50.0), (1010.0, 1920.0, 100.0), (98.1, 119.5, 30.0), (9.5, 10.41, 80.0), (1010.0, 1100.0, 10.0), (1010.0, 1010.0 * 1.2, 150.0)):
    R = 1000.0; w0 = 2 * np.pi * fs_ * 1e3; C = Q_l / (R * w0); L = 1 / (w0 ** 2 * C)
    def Z(f): w = 2 * np.pi * f * 1e3; return 1 / (1 / R + 1j * w * C + 1 / (1j * w * L))
    imr.append({"fs": fs_, "fim": fim_, "Q": Q_l, "ratio": float(abs(Z(fs_)) / abs(Z(fim_))), "db": float(20 * np.log10(abs(Z(fs_)) / abs(Z(fim_))))})
out["image_rejection_rlc"] = imr

json.dump(out, open(sys.argv[1] if len(sys.argv) > 1 else "validation/reference_cases/engine-reference.json", "w"), indent=1)
print("wrote", len(json.dumps(out)), "bytes;", {k: (len(v) if isinstance(v, list) else 'obj') for k, v in out.items() if k != 'provenance'})
