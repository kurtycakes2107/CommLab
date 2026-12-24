#!/usr/bin/env python3
"""Independent reference values for the simulators that had a partial check (P1-4c): lab-tv, lab-fo, spec-opt, spec-mimo,
bench-block-diagram, and the parts of lab-mw and spec-vhf that the earlier tests left out.

Nothing here imports or reads the JavaScript. Every expected value comes from a library or an arithmetic route the app does
not use, so a slip in the app's code cannot reproduce itself in the reference:
  gaseous absorption             itur (ITU-Rpy), a separate implementation of ITU-R P.676 (line-by-line)
  knife-edge diffraction         the Fresnel integral (scipy.special.fresnel), not the closed-form approximation
  Butterworth IF response        scipy.signal.butter / freqs
  MIMO capacity                  numpy slogdet of I + (SNR/Nt) H Hᴴ per channel draw; Telatar's exact Laguerre-polynomial
                                 formula (scipy.special.eval_genlaguerre, scipy.integrate.quad) for i.i.d. Rayleigh fading
  array weights                  numpy.hamming, scipy.signal.windows.cosine
  array directivity              the closed-form double sum of the array factor (checked here against scipy.integrate.quad)
  everything else                the same documented equation worked another way (linear power with mpmath instead of dB sums,
                                 exact fractions, a closed-form root instead of a bisection)

What these references are, and are not: where the equations come from the simulators' own documentation (the registry's
"equations" lists), the references check that the code implements them correctly. They do NOT validate the models against
measurements. The test file says, per simulator, which is which, and the model registry says what stays unchecked.

Run (needs numpy scipy mpmath itur astropy):  python3 validation/scripts/generate_partial_simulator_reference.py
Writes validation/reference_cases/partial-simulator-reference.json
"""
import json, math, platform, datetime, random, warnings
from fractions import Fraction
import numpy as np, scipy, mpmath as mp
from scipy import special, optimize, integrate, signal, stats
import itur, astropy.units as u
from itur.models import itu676

warnings.filterwarnings('ignore')
mp.mp.dps = 40
RNG = random.Random(20261224)
NPR = np.random.default_rng(20261224)
C = mp.mpf(299792458)
H_PLANCK = mp.mpf('6.62607015e-34')


def L10(x): return mp.log10(mp.mpf(x))
def undb(x): return mp.mpf(10) ** (mp.mpf(x) / 10)
def ten_log(x): return 10 * mp.log10(x)
def U(a, b, nd): return round(RNG.uniform(a, b), nd)
def P(seq): return RNG.choice(seq)


out = {"provenance": {
    "generated_by": "validation/scripts/generate_partial_simulator_reference.py",
    "generated_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "python": platform.python_version(), "numpy": np.__version__, "scipy": scipy.__version__, "mpmath": mp.__version__,
    "itur": itur.__version__,
    "note": "Values are produced by the libraries above or by exact arithmetic, not typed in. The JavaScript is never imported."}}

# =====================================================================================================================
# lab-tv: DVB-T2 timing, bit rate, required C/N, Okumura-Hata coverage
# =====================================================================================================================
# Carrier counts, guard intervals, pilot-pattern spacings and code rates are the values of ETSI EN 302 755 as RECALLED, not
# looked up. They are typed here independently of the app's table and compared with it in the tests.
TV_FFT = {'1k': (1024, 853, None), '2k': (2048, 1705, None), '4k': (4096, 3409, None), '8k': (8192, 6817, 6913),
          '16k': (16384, 13633, 13921), '32k': (32768, 27265, 27841)}
TV_GI = {'1/128': Fraction(1, 128), '1/32': Fraction(1, 32), '1/16': Fraction(1, 16), '19/256': Fraction(19, 256),
         '1/8': Fraction(1, 8), '19/128': Fraction(19, 128), '1/4': Fraction(1, 4)}
TV_PP_DXDY = {'PP1': (3, 4), 'PP2': (6, 2), 'PP3': (6, 4), 'PP4': (12, 2), 'PP5': (12, 4), 'PP6': (24, 2), 'PP7': (24, 4), 'PP8': (6, 16)}
TV_PP_MODEL = {'PP1': '0.083', 'PP2': '0.083', 'PP3': '0.042', 'PP4': '0.042', 'PP5': '0.021', 'PP6': '0.021', 'PP7': '0.010', 'PP8': '0.010'}
TV_CR = {'1/2': Fraction(1, 2), '3/5': Fraction(3, 5), '2/3': Fraction(2, 3), '3/4': Fraction(3, 4), '4/5': Fraction(4, 5), '5/6': Fraction(5, 6)}
TV_VID = {'sd': {'mpeg2': 3.0, 'avc': 1.6, 'hevc': 1.0}, 'hd': {'mpeg2': 12, 'avc': 6.0, 'hevc': 3.5}, 'uhd': {'mpeg2': None, 'avc': 25, 'hevc': 15}}
TV_FIXED_OVERHEAD = Fraction('0.0035') + Fraction('0.0019') + Fraction('0.007')   # model parameters of the app, not from the standard
TV_MU_MODEL = {70: '0.524', 90: '1.282', 95: '1.645', 99: '2.326'}


def fr(x): return mp.mpf(x.numerator) / x.denominator


def tv_ofdm(p):
    n, k0, kx = TV_FFT[p['fft']]
    K = kx if (p['ext'] and kx) else k0
    T = Fraction(7, 8) / p['bw']                      # elementary period in microseconds (bw in MHz)
    Tu = n * T
    Tg = Tu * TV_GI[p['gi']]
    Ts = Tu + Tg
    cr = TV_CR[p['cr']]
    ov = Fraction(TV_PP_MODEL[p['pp']]) + TV_FIXED_OVERHEAD
    cells = K * (1 - ov)
    eta = p['mb'] * cr                                # bits per OFDM cell
    rate = cells * eta / Ts                           # cells per microsecond x bits = Mbit/s
    df = Fraction(10 ** 6) / Tu
    occ = K * df / 10 ** 6
    etaf = fr(eta)
    shannon = ten_log(mp.mpf(2) ** etaf - 1)
    gap = mp.mpf('0.8') + mp.mpf('0.18') * (etaf - 1)
    return dict(n=n, K=K, Tu=float(Tu), Tg=float(Tg), Ts=float(Ts), df=float(df), occ=float(occ), cr=float(cr), ov=float(ov),
                cells=float(cells), eta=float(eta), rate=float(rate), shannon=float(shannon), cn=float(shannon + gap),
                sfKm=float(mp.mpf('0.299792458') * fr(Tg)))


def hata(fMHz, hb, hm, d, env):
    lf = L10(fMHz)
    a = (mp.mpf('1.1') * lf - mp.mpf('0.7')) * hm - (mp.mpf('1.56') * lf - mp.mpf('0.8'))
    L = mp.mpf('69.55') + mp.mpf('26.16') * lf - mp.mpf('13.82') * L10(hb) - a + (mp.mpf('44.9') - mp.mpf('6.55') * L10(hb)) * L10(d)
    if env == 'suburban': L -= 2 * L10(mp.mpf(fMHz) / 28) ** 2 + mp.mpf('5.4')
    elif env == 'open': L -= mp.mpf('4.78') * lf ** 2 - mp.mpf('18.33') * lf + mp.mpf('40.94')
    return L


def tv_calc(p):
    O = tv_ofdm(p)
    v = TV_VID[p['vf']][p['codec']]
    usable = O['rate'] * 0.985
    per = None if v is None else v + 0.2
    q = None if per is None else usable / per
    if q is not None and abs(q - round(q)) < 1e-7: return None       # a whole-number boundary: skip rather than test a rounding tie
    nsvc = 0 if per is None else int(math.floor(q))
    erpkW = mp.mpf(p['ptx']) * undb(p['gt'] - p['loss'])
    erpdBW = ten_log(erpkW * 1000)
    eirp = erpdBW + mp.mpf('2.15') + 30
    noise = -174 + ten_log(mp.mpf(O['occ']) * 10 ** 6) + p['nf']
    Gri = p['gr'] + mp.mpf('2.15')
    mu = mp.mpf(TV_MU_MODEL[p['loc']])
    pmin = noise + O['cn'] + p['margin']
    emin = pmin + mp.mpf('77.2') + 20 * L10(p['f']) - Gri + p['lf']
    ereq = emin + mu * p['sig']
    # E(d) = eirp - Hata(d) + 77.2 + 20 log f falls by B per decade of d, so the radius has a closed form (no bisection):
    E1 = eirp - hata(p['f'], p['hb'], p['hm'], 1, p['env']) + mp.mpf('77.2') + 20 * L10(p['f'])
    B = mp.mpf('44.9') - mp.mpf('6.55') * L10(p['hb'])
    d_root = mp.mpf(10) ** ((E1 - ereq) / B)
    rH = min(max(d_root, mp.mpf('0.1')), 300)
    hor = mp.mpf('4.12') * (mp.sqrt(p['hb']) + mp.sqrt(p['hm']))
    R = min(rH, hor)
    Ed = {str(d): float(eirp - hata(p['f'], p['hb'], p['hm'], d, p['env']) + mp.mpf('77.2') + 20 * L10(p['f'])) for d in (1, 10, 50)}
    return dict(p=p, **O, v=v, per=per, usable=usable, nsvc=nsvc, erpkW=float(erpkW), erpdBW=float(erpdBW), eirp=float(eirp),
                noise=float(noise), pmin=float(pmin), emin=float(emin), ereq=float(ereq), mu=float(mu), rH=float(rH),
                hor=float(hor), R=float(R), E=Ed)


def tv_params():
    return dict(bw=P([6, 7, 8]), fft=P(list(TV_FFT)), ext=P([True, False]), gi=P(list(TV_GI)), pp=P(list(TV_PP_MODEL)),
                mb=P([2, 4, 6, 8]), cr=P(list(TV_CR)), margin=U(0, 6, 1), vf=P(['sd', 'hd', 'uhd']), codec=P(['mpeg2', 'avc', 'hevc']),
                ptx=P([0.00001, 0.0001, 0.01, 0.1, 0.5, 1, 2, 5, 10, 20, 50]), loss=U(0, 6, 1), gt=U(0, 15, 1), hb=P([30, 45, 60, 100, 150, 200, 250]),
                f=P([174, 220, 474, 530, 600, 690, 782, 862]), env=P(['urban', 'suburban', 'open']), gr=U(0, 14, 1), lf=U(0, 6, 1),
                nf=U(3, 10, 1), loc=P([70, 90, 95, 99]), sig=U(3, 8, 1), hm=P([1.5, 4, 10, 12]))


tv_ofdm_cases = []
for _ in range(200):
    p = tv_params(); tv_ofdm_cases.append(dict(p=p, **tv_ofdm(p)))
tv_calc_cases = []
while len(tv_calc_cases) < 100:
    r = tv_calc(tv_params())
    if r is not None: tv_calc_cases.append(r)
# two hand-built extremes so both ends of the 0.1 to 300 km search range are exercised
_ext = dict(bw=8, fft='32k', ext=True, gi='1/128', pp='PP7', mb=8, cr='5/6', margin=6, vf='hd', codec='hevc', ptx=0.00001, loss=6, gt=0, hb=30, f=862,
            env='urban', gr=0, lf=6, nf=10, loc=99, sig=8, hm=1.5)
tv_calc_cases.append(tv_calc(_ext))
tv_calc_cases.append(tv_calc(dict(_ext, ptx=50, gt=15, loss=0, hb=250, f=174, env='open', gr=14, lf=0, nf=3, mb=2, cr='1/2', margin=0, loc=70, sig=3, hm=12)))
tv_hata_cases = []
for _ in range(150):
    c = dict(f=U(150, 1500, 1), hb=U(30, 200, 1), hm=U(1, 10, 1), d=U(1, 20, 2), env=P(['urban', 'suburban', 'open']))
    c['L'] = float(hata(c['f'], c['hb'], c['hm'], c['d'], c['env'])); tv_hata_cases.append(c)

out["tv"] = {
    "ofdm": tv_ofdm_cases, "calc": tv_calc_cases, "hata": tv_hata_cases,
    "tables": {"fft": {k: list(v) for k, v in TV_FFT.items()}, "gi": {k: float(v) for k, v in TV_GI.items()},
               "pp_dxdy": {k: list(v) for k, v in TV_PP_DXDY.items()}, "pp_density": {k: 1 / (a * b) for k, (a, b) in TV_PP_DXDY.items()},
               "cr": {k: float(v) for k, v in TV_CR.items()}},
    "mu_exact": {str(pc): float(stats.norm.ppf(pc / 100)) for pc in (70, 90, 95, 99)},
    # E = P_r + 20 log f + 77.2 - G (dBuV/m, dBm, MHz, dBi). The constant from eta0 = 120 pi and c:
    "field_constant_db": float(10 * mp.log10(4 * mp.pi * 120 * mp.pi) - 30 + 120 - 20 * mp.log10(C / 10 ** 6)),
    "horizon_const_km_per_sqrt_m": float(mp.sqrt(2 * mp.mpf(4) / 3 * mp.mpf(6371) / 1000)),
    "ukmux_recalled_mbps": 40.2}

# =====================================================================================================================
# lab-fo and spec-opt: optical budgets, splitter, PON, DWDM OSNR
# =====================================================================================================================
def split_il(n):
    return mp.mpf(0) if n <= 1 else 10 * L10(n) + mp.mpf('0.35') * mp.log(n, 2) + mp.mpf('0.2')


def fo_budget(p):
    a = mp.mpf(p['aKm'])
    def parts_for(km):
        parts = [a * km, p['nconn'] * mp.mpf(p['connLoss']), p['nspl'] * mp.mpf(p['splLoss'])]
        if p['splitN'] > 1: parts.append(split_il(p['splitN']))
        if p['extra'] > 0: parts.append(mp.mpf(p['extra']))
        return parts
    def chain(ptx, km):                                # power in milliwatts, multiplying one linear factor per element
        pw = undb(ptx)
        for x in parts_for(km): pw *= undb(-x)
        return ten_log(pw)
    prx = chain(p['tx'], p['km']); prxMax = chain(p['txMax'], p['km'])
    margin = prx - p['sens']; avail = margin - p['margin']
    if abs(margin) < 1e-6 or abs(avail) < 1e-6 or abs(prxMax - p['over']) < 1e-6: return None
    avail_of_km = lambda km: chain(p['tx'], km) - p['sens'] - p['margin']
    maxKm = mp.mpf(0) if a <= 0 else max(mp.mpf(0), mp.findroot(avail_of_km, mp.mpf(5)))
    wf = [float(p['tx'])]; pw = undb(p['tx'])
    for x in parts_for(p['km']): pw *= undb(-x); wf.append(float(ten_log(pw)))
    return dict(p=p, loss=float(p['tx'] - prx), prx=float(prx), prxMax=float(prxMax), budget=float(p['tx'] - p['sens']),
                margin=float(margin), avail=float(avail), maxKm=float(maxKm), wf=wf, nparts=len(parts_for(p['km'])),
                closes=bool(margin >= 0 and avail >= 0 and prxMax <= p['over']))


fo_cases = []
while len(fo_cases) < 120:
    tx = U(-10, 5, 1)
    p = dict(fiber='smf1310', aKm=P([0.18, 0.22, 0.35, 0.5, 1.0, 3.0]), km=P([0.1, 0.5, 2, 5, 10, 20, 40, 80]), nconn=P([2, 3, 4, 6, 8]), connLoss=P([0.1, 0.3, 0.5, 0.75]),
             nspl=P([0, 2, 4, 8, 12]), splLoss=P([0.02, 0.05, 0.1, 0.3]), splitN=P([1, 1, 2, 4, 8, 16, 32, 64]), tx=tx,
             txMax=round(tx + U(0, 6, 1), 1), sens=U(-30, -12, 1), over=U(-8, 1, 1), margin=U(0, 6, 1), extra=P([0, 0, 0.5, 1.5, 3]))
    r = fo_budget(p)
    if r: fo_cases.append(r)
out["fo"] = {"cases": fo_cases,
             "splitter": [{"n": n, "il": float(split_il(n))} for n in (1, 2, 3, 4, 6, 8, 16, 32, 64, 128)]}


def pon_ref(p):
    CL = {'B+': (13, 28), 'C+': (17, 32)}
    lo_cl, hi_cl = CL[p['cls']]
    sp = split_il(p['s1']) + split_il(p['s2']); N = p['s1'] * p['s2']
    fixed = sp + p['nconn'] * mp.mpf('0.5') + p['nspl'] * mp.mpf('0.1')
    lUp = p['aUp'] * mp.mpf(p['km']) + fixed; lDn = p['aDn'] * mp.mpf(p['km']) + fixed
    worst = max(lUp, lDn); mar = hi_cl - worst - p['dm']
    amax = max(p['aUp'], p['aDn'])
    maxKm = min(mp.mpf(20), max(mp.mpf(0), (hi_cl - p['dm'] - fixed) / amax))
    maxN = 0
    for n in (2, 4, 8, 16, 32, 64, 128):
        f = split_il(n) + p['nconn'] * mp.mpf('0.5') + p['nspl'] * mp.mpf('0.1')
        lhs = amax * mp.mpf(p['km']) + f + p['dm']
        if abs(lhs - hi_cl) < 1e-9: return None
        if lhs <= hi_cl: maxN = n
    if abs(mar) < 1e-9: return None
    return dict(p=p, sp=float(sp), N=N, lUp=float(lUp), lDn=float(lDn), worst=float(worst), mar=float(mar), maxKm=float(maxKm),
                maxN=maxN, share=2488 / N, fixed=float(fixed), fiber=float(p['aUp'] * mp.mpf(p['km'])),
                connectors=float(p['nconn'] * mp.mpf('0.5')), splices=float(p['nspl'] * mp.mpf('0.1')))


def dwdm_ref(p):
    FMT = {'10G': (11, 10), '100G': (12, 100), '200G': (19, 200), '400G': (23, 400)}
    req_base, rate = FMT[p['fmt']]
    Lsp = mp.mpf(p['aSp']) * p['span'] + p['lSp']
    Pch = p['ptot'] - ten_log(mp.mpf(p['ch']))
    osnr = lambda M: 58 + Pch - Lsp - p['nf'] - ten_log(mp.mpf(M))
    req = req_base + p['dmo']
    x = undb(58 + Pch - Lsp - p['nf'] - req)
    if abs(x - mp.nint(x)) < 1e-6: return None
    maxM = int(mp.floor(x))
    return dict(p=p, Lsp=float(Lsp), Pch=float(Pch), o=float(osnr(p['M'])), req=float(req), maxM=maxM, reach=p['M'] * p['span'],
                maxReach=maxM * p['span'], cap=p['ch'] * rate / 1000, curve=[[m, float(osnr(m))] for m in (1, 2, 5, 10, 30, 60)])


pon_cases = []
while len(pon_cases) < 100:
    r = pon_ref(dict(mode='pon', cls=P(['B+', 'C+']), s1=P([1, 1, 2, 4]), s2=P([1, 2, 4, 8, 16, 32, 64]), km=U(0, 30, 1), nconn=P([2, 3, 4, 6, 8]),
                     nspl=P([0, 2, 4, 8, 10]), aUp=P([0.2, 0.25, 0.35, 0.5]), aDn=P([0.2, 0.25, 0.35, 0.5]), dm=U(0, 5, 1)))
    if r: pon_cases.append(r)
dwdm_cases = []
while len(dwdm_cases) < 100:
    r = dwdm_ref(dict(mode='dwdm', fmt=P(['10G', '100G', '200G', '400G']), ch=P([1, 8, 16, 40, 80, 96]), ptot=U(10, 26, 1), span=P([40, 60, 80, 100, 120]),
                      aSp=P([0.18, 0.2, 0.22, 0.25]), lSp=U(0, 4, 1), nf=U(4, 8, 1), M=P([1, 2, 5, 8, 15, 25, 40]), dmo=U(0, 5, 1)))
    if r: dwdm_cases.append(r)
lam = mp.mpf('1550e-9'); nu = C / lam; dnu = C * mp.mpf('0.1e-9') / lam ** 2            # 0.1 nm reference bandwidth at 1550 nm
out["opt"] = {"pon": pon_cases, "dwdm": dwdm_cases,
              "osnr_const_derived_db": float(-ten_log(H_PLANCK * nu * dnu / mp.mpf('1e-3'))),
              "gpon_downstream_mbps_derived": float(16 * mp.mpf('155.52'))}   # STM-16 = 16 x 155.52 Mbit/s

# =====================================================================================================================
# spec-mimo: array pattern and MIMO capacity
# =====================================================================================================================
def mimo_weights(N, taper):
    if taper == 'ham': return np.hamming(N) if N > 1 else np.array([1.0])
    if taper == 'cos': return signal.windows.cosine(N)
    return np.ones(N)


def af2(N, dl, steer, w, u_):
    k = 2 * np.pi * dl; u0 = np.sin(np.deg2rad(steer))
    ph = k * np.outer(np.atleast_1d(u_) - u0, np.arange(N))
    return np.abs((w * np.exp(1j * ph)).sum(axis=1)) ** 2


def pat_db(N, dl, steer, w, th_deg):
    return 10 * np.log10(np.maximum(af2(N, dl, steer, w, np.sin(np.deg2rad(th_deg))) / w.sum() ** 2, 1e-6))


def directivity_closed(N, dl, steer, w):
    k = mp.mpf(2) * mp.pi * mp.mpf(dl); u0 = mp.sin(mp.radians(steer))
    def J(q):
        if q == 0: return mp.mpf(2)
        return (mp.sin(k * q * (1 - u0)) + mp.sin(k * q * (1 + u0))) / (k * q)
    I = sum(mp.mpf(w[m]) * mp.mpf(w[n]) * J(m - n) for m in range(N) for n in range(N))
    return 2 * mp.mpf(w.sum()) ** 2 / I


TH = -90 + 0.25 * np.arange(721)
HALF = 10 * np.log10(0.5)


def grid_metrics(db):
    ip = int(np.argmax(db)); a = b = ip
    while a > 0 and db[a] > -3.0103: a -= 1
    while b < len(db) - 1 and db[b] > -3.0103: b += 1
    hp = None if (db[a] > -3.0103 or db[b] > -3.0103) else float(TH[b] - TH[a])
    l = ip
    while l > 0 and db[l - 1] < db[l]: l -= 1
    r = ip
    while r < len(db) - 1 and db[r + 1] < db[r]: r += 1
    outside = [db[i] for i in range(len(db)) if i < l or i > r]
    return float(TH[ip]), hp, (float(max(outside)) if outside else None)


def dense_metrics(N, dl, steer, w):
    th = np.linspace(-90, 90, 180001); db = pat_db(N, dl, steer, w, th)
    ip = int(np.argmax(db)); l = ip
    while l > 0 and db[l - 1] < db[l]: l -= 1
    r = ip
    while r < len(db) - 1 and db[r + 1] < db[r]: r += 1
    outside = np.concatenate([db[:l], db[r + 1:]])
    sll = float(outside.max()) if outside.size else None
    f = lambda t: float(pat_db(N, dl, steer, w, np.array([t]))[0] - HALF)
    def cross(direction):
        t = steer
        for _ in range(100000):
            t2 = t + direction * 0.005
            if t2 < -90 or t2 > 90: return None
            if f(t2) <= 0: return optimize.brentq(f, min(t, t2), max(t, t2), xtol=1e-12)
            t = t2
        return None
    lo, hi = cross(-1), cross(+1)
    return sll, (None if (lo is None or hi is None) else float(hi - lo))


def grating_flag(dl, steer):
    u0 = math.sin(math.radians(steer))
    return any(abs(u0 + m / dl) < 1 - 1e-9 for m in range(-12, 13) if m != 0), \
        any(abs(abs(u0 + m / dl) - 1) < 1e-9 for m in range(-12, 13) if m != 0)


pattern_cases = []
while len(pattern_cases) < 60:
    N = P([1, 2, 3, 4, 6, 8, 12, 16]); dl = P([0.25, 0.4, 0.5, 0.75, 1.0]); steer = P([-60, -30, 0, 15, 20, 45, 60]); taper = P(['uni', 'ham', 'cos'])
    w = mimo_weights(N, taper)
    g, boundary = grating_flag(dl, steer)
    if boundary: continue
    db = pat_db(N, dl, steer, w, TH)
    peakAt, hp_grid, sll_grid = grid_metrics(db)
    sll_dense, hp_true = dense_metrics(N, dl, steer, w)
    if g: peakAt, hp_grid, sll_grid, sll_dense, hp_true = None, None, None, None, None    # an equal-height grating lobe: the peak is a tie at rounding level
    D = directivity_closed(N, dl, steer, w)
    Dq = integrate.quad(lambda uu: float(af2(N, dl, steer, w, uu)[0]), -1, 1, limit=400, points=[math.sin(math.radians(steer))])[0]
    assert abs(float(2 * w.sum() ** 2 / Dq) - float(D)) < 1e-7 * float(D), ('closed-form directivity disagrees with quad', N, dl, steer, taper)
    pattern_cases.append(dict(N=N, dl=dl, steer=steer, taper=taper, th=[float(t) for t in TH[::20]], db=[float(x) for x in db[::20]],
                              peakAt=peakAt, hpbw_grid=hp_grid, sll_grid=sll_grid, hpbw_true=hp_true, sll_dense=sll_dense,
                              D_lin=float(D), D_db=float(10 * mp.log10(D)), grating=g))
out["mimo"] = {
    "weights": [{"N": N, "taper": t, "w": [float(x) for x in mimo_weights(N, t)]} for N in (1, 2, 3, 4, 5, 8, 12, 16) for t in ('uni', 'ham', 'cos')],
    "pattern": pattern_cases}

# capacity: explicit channel draws handed to the app's determinant code; reference by numpy slogdet
def expcorr(n, r): return np.array([[r ** abs(i - j) for j in range(n)] for i in range(n)])


def draw_h(nt, nr, corr, size):
    G = (NPR.standard_normal((size, nr, nt)) + 1j * NPR.standard_normal((size, nr, nt))) / math.sqrt(2)
    Lr = np.linalg.cholesky(expcorr(nr, corr)); Lt = np.linalg.cholesky(expcorr(nt, corr))
    return Lr @ G @ Lt.T


def cap_of(H, nt, snr_db):
    rho = 10 ** (snr_db / 10) / nt
    M = np.eye(H.shape[1]) + rho * (H @ np.conj(np.swapaxes(H, 1, 2)))
    sign, ld = np.linalg.slogdet(M)
    return ld / math.log(2)


cap_cases = []
for (nt, nr) in [(1, 1), (2, 2), (4, 4), (2, 4), (4, 2), (3, 2), (8, 4), (4, 8), (1, 4), (4, 1), (2, 1)]:
    for snr in (-10, 0, 15, 30):
        corr = P([0, 0.5, 0.9]); H = draw_h(nt, nr, corr, 6)
        c = cap_of(H, nt, snr)
        cap_cases.append(dict(nt=nt, nr=nr, snr=snr, corr=corr, hr=H.real.tolist(), hi=H.imag.tolist(),
                              per_draw=[float(x) for x in c], mean=float(c.mean())))
out["mimo"]["capacity_given_channels"] = cap_cases


def telatar(nt, nr, snr_db):
    m, n = min(nt, nr), max(nt, nr); rho = 10 ** (snr_db / 10)
    def dens(lam):
        s = 0.0
        for k in range(m):
            s += math.factorial(k) / math.factorial(k + n - m) * special.eval_genlaguerre(k, n - m, lam) ** 2 * lam ** (n - m) * math.exp(-lam)
        return s
    norm = integrate.quad(dens, 0, np.inf, limit=400)[0]
    assert abs(norm - m) < 1e-8, ('Telatar density does not integrate to min(nt, nr)', nt, nr, norm)
    return integrate.quad(lambda lam: math.log2(1 + rho * lam / nt) * dens(lam), 0, np.inf, limit=400)[0]


def mc_capacity(nt, nr, snr_db, corr, draws, chunk=50000):
    vals = []
    for _ in range(draws // chunk):
        vals.append(cap_of(draw_h(nt, nr, corr, chunk), nt, snr_db))
    v = np.concatenate(vals)
    return float(v.mean()), float(v.std(ddof=1)), float(v.std(ddof=1) / math.sqrt(len(v)))


exact_cases = []
for (nt, nr, snr) in [(1, 1, 0), (1, 1, 15), (1, 1, 30), (2, 2, 15), (4, 4, 15), (4, 4, 0), (2, 4, 10), (4, 2, 10), (8, 4, 20), (4, 8, 5), (1, 4, 10), (4, 1, 10)]:
    ex = telatar(nt, nr, snr); mean, std, se = mc_capacity(nt, nr, snr, 0, 200000)
    assert abs(mean - ex) < 5 * se, ('numpy Monte Carlo disagrees with Telatar formula', nt, nr, snr, mean, ex, se)
    exact_cases.append(dict(nt=nt, nr=nr, snr=snr, exact=float(ex), std_draw=std))
for snr in (0, 15, 30):                                                 # the 1 x 1 closed form: e^(1/rho) E1(1/rho) / ln 2
    rho = 10 ** (snr / 10); cf = math.exp(1 / rho) * special.exp1(1 / rho) / math.log(2)
    assert abs(cf - telatar(1, 1, snr)) < 1e-9
out["mimo"]["capacity_exact_iid"] = exact_cases
corr_mc = []
for (nt, nr, snr, corr) in [(4, 4, 15, 0.5), (4, 4, 15, 0.9), (2, 2, 10, 0.7), (4, 2, 15, 0.6)]:
    mean, std, se = mc_capacity(nt, nr, snr, corr, 400000)
    corr_mc.append(dict(nt=nt, nr=nr, snr=snr, corr=corr, mean=mean, std_draw=std, se=se))
out["mimo"]["capacity_mc_correlated"] = corr_mc
out["mimo"]["correlation"] = [{"nt": nt, "nr": nr, "corr": r, "Rt": expcorr(nt, r).tolist(), "Rr": expcorr(nr, r).tolist()}
                              for (nt, nr, r) in [(4, 4, 0.5), (3, 2, 0.8), (2, 4, 0.9), (4, 4, 0.0)]]
xs = np.arange(-3, 3.0001, 0.25)
out["mimo"]["normal_cdf"] = {"x": [float(x) for x in xs], "cdf": [float(stats.norm.cdf(x)) for x in xs]}

# =====================================================================================================================
# lab-mw: gas, diffraction, geometry, link budget on closed-form terrain; spec-vhf: path loss and range
# =====================================================================================================================
GAS_F = [4, 10, 15, 18, 20, 23, 26, 30, 35, 40]
GAS_G = [0.008, 0.012, 0.035, 0.07, 0.10, 0.19, 0.14, 0.14, 0.16, 0.15]       # the app's table, typed here as input data
gas_p676 = {}
for label, rho, T in (('7.5 g/m3, 15 C (standard atmosphere)', 7.5, 288.15), ('12 g/m3, 15 C (humid)', 12.0, 288.15)):
    gas_p676[label] = [float(itu676.gamma_exact(f * u.GHz, 1013.25 * u.hPa, rho * u.g / u.m ** 3, T * u.K).value) for f in GAS_F]


def gas_default(f):
    return float(np.interp(math.log(min(max(f, 4), 40)), np.log(GAS_F), GAS_G))


def knife_exact(nu):
    S, Cc = special.fresnel(nu)
    F = (1 + 1j) / 2 * complex(0.5 - Cc, -(0.5 - S))        # (1 + j)/2 x integral from nu to infinity of exp(-j pi s^2 / 2) ds
    Fm = (1 + 1j) / 2 * complex(mp.mpf('0.5') - mp.fresnelc(nu), -(mp.mpf('0.5') - mp.fresnels(nu)))   # the same integral from mpmath
    assert abs(abs(F) - abs(Fm)) < 1e-12, ('scipy and mpmath Fresnel integrals disagree', nu)
    return float(-20 * math.log10(abs(F)))


def knife_itu(nu):
    nu = mp.mpf(nu)
    return float(6.9 + 20 * mp.log10(mp.sqrt((nu - mp.mpf('0.1')) ** 2 + 1) + nu - mp.mpf('0.1'))) if nu > mp.mpf('-0.78') else 0.0


NUS = [-0.78, -0.7, -0.5, -0.25, 0, 0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 5, 10, 20]
out["mw"] = {
    "gas": {"freqs_ghz": GAS_F, "table": GAS_G, "p676": gas_p676,
            "interp": [{"f": f, "g": gas_default(f)} for f in (3, 4, 5, 7.5, 12, 16.5, 19, 21.5, 24, 28, 32, 37, 40, 45)]},
    "knife": [{"nu": nu, "exact": knife_exact(nu), "itu": knife_itu(nu)} for nu in NUS],
    "fresnel_const_derived": float(mp.sqrt(C / 10 ** 9 * 1000)),             # sqrt(lambda[m] d1 d2 / (d1 + d2)) with d in km, f in GHz
    "bulge_const_derived": float(2 * mp.mpf(6371) / 1000),
}

MW_MODS = {'QPSK': (2, 9), '16QAM': (4, 16), '64QAM': (6, 22), '256QAM': (8, 29), '1024QAM': (10, 35)}


def mw_terrain(terr, u_, obsH, obsPos):
    return mp.mpf(40) if terr == 'flat' else 40 + mp.mpf(obsH) * mp.exp(-((mp.mpf(u_) - mp.mpf(obsPos) / 100) / mp.mpf('0.07')) ** 2)


def mw_clear(p, k):
    n = 120; d = mp.mpf(p['d'])
    e = [mw_terrain(p['terr'], mp.mpf(i) / n, p['obsH'], p['obsPos']) for i in range(n + 1)]
    g1 = e[0] + p['h1']; g2 = e[n] + p['h2']; worst = None
    for i in range(n + 1):
        x = mp.mpf(i) / n * d; d1, d2 = x, d - x
        los = g1 + (g2 - g1) * x / d; eff = e[i] + d1 * d2 / (mp.mpf('12.742') * mp.mpf(k))
        if i == 0 or i == n: continue
        F1 = mp.mpf('17.314') * mp.sqrt(d1 * d2 / (mp.mpf(p['f']) * (d1 + d2))); c = los - eff
        r = c / F1
        if worst is None or r < worst[0]: worst = (r, c, F1)
    return worst


def mw_budget(p):
    d = mp.mpf(p['d']); f = mp.mpf(p['f'])
    fspl = 20 * mp.log10(4 * mp.pi * d * 1000 * f * 10 ** 9 / C)
    gain = lambda D: ten_log(mp.mpf(p['eff']) * (mp.pi * D * f * 10 ** 9 / C) ** 2)
    g1, g2 = gain(mp.mpf(p['D1'])), gain(mp.mpf(p['D2']))
    gasA = mp.mpf(gas_default(p['f'])) if p['gasAuto'] else mp.mpf(p['gas'])
    gas = gasA * d
    r, c, F1 = mw_clear(p, p['k']); nu = -mp.sqrt(2) * c / F1
    diff = (6.9 + 20 * mp.log10(mp.sqrt((nu - mp.mpf('0.1')) ** 2 + 1) + nu - mp.mpf('0.1'))) if nu > mp.mpf('-0.78') else mp.mpf(0)
    rsl = p['ptx'] - p['feed'] + g1 - fspl - gas - diff + g2 - p['feed']
    bits, snr = MW_MODS[p['mod']]
    noise = -174 + ten_log(mp.mpf(p['bw']) * 10 ** 6) + p['nf']; sens = noise + snr; fm = rsl - sens
    Ut = (100 - mp.mpf(p['target'])) / 100
    pre = mp.mpf('6e-7') * p['A'] * p['B'] * f * d ** 3
    Umw = min(mp.mpf(1), pre * undb(-fm))
    r23 = mw_clear(p, mp.mpf(2) / 3)
    if abs(fm) < 1e-6 or abs(r) < 1e-9 or abs(nu + mp.mpf('0.78')) < 1e-6: return None
    return dict(p=p, fspl=float(fspl), g1=float(g1), g2=float(g2), eirp=float(p['ptx'] - p['feed'] + g1), gasA=float(gasA), gas=float(gas),
                ratio=float(r), clear=float(c), F1=float(F1), nu=float(nu), diff=float(diff), rsl=float(rsl), noise=float(noise), sens=float(sens),
                fm=float(fm), Umw=float(Umw), fmReqMw=float(ten_log(pre / Ut)), Rs=p['bw'] / 1.25, rate=p['bw'] / 1.25 * bits * 0.9,
                ratio23=float(r23[0]), closes=bool(fm >= 0))


mw_cases = []
while len(mw_cases) < 80:
    p = dict(f=P([4, 6, 7.5, 8, 11, 13, 15, 18, 23, 26, 32, 38, 40]), d=P([1, 3, 6, 12, 20, 35, 45, 60]), ptx=U(10, 30, 1), D1=P([0.3, 0.6, 1.2, 1.8, 3.0]),
             D2=P([0.3, 0.6, 1.2, 1.8, 3.0]), eff=P([0.5, 0.6, 0.7]), feed=U(0, 3, 1), h1=P([15, 25, 35, 60, 100]), h2=P([15, 25, 35, 60, 100]),
             terr=P(['flat', 'ridge', 'ridge']), obsH=P([0, 10, 25, 40, 70]), obsPos=P([20, 35, 50, 65, 80]), k=P([0.8, 1.0, 1.333, 1.5]), R001=60, pol='V',
             gasAuto=P([True, True, False]), gas=P([0.02, 0.07, 0.2]), mod=P(list(MW_MODS)), bw=P([7, 14, 28, 56]), nf=U(3, 8, 1),
             A=P([4, 1, 0.25]), B=P([0.5, 0.25, 0.125]), target=P([99.9, 99.99, 99.999]))
    r = mw_budget(p)
    if r: mw_cases.append(r)
out["mw"]["budget"] = mw_cases


def vhf_ref(p):
    f = mp.mpf(p['f']); fsl = lambda d: 20 * mp.log10(4 * mp.pi * mp.mpf(d) * 1000 * f * 10 ** 6 / C)
    tr = lambda d: 40 * L10(mp.mpf(d) * 1000) - 20 * L10(p['h1']) - 20 * L10(p['h2'])
    pl = lambda d: max(fsl(d), tr(d)) + p['clutter']
    eirp = ten_log(mp.mpf(p['ptx']) * 1000) + p['gt'] - p['loss']
    lmax = eirp + p['gr'] - p['sens'] - p['margin']
    # pl = max(free space, plane earth) + clutter grows with distance, so the budget closes while BOTH branches are within lmax:
    # the range is the smaller of the two closed-form distances (no bisection)
    K0 = 20 * mp.log10(4 * mp.pi * 10 ** 9 / C)
    d_fs = mp.mpf(10) ** ((lmax - p['clutter'] - 20 * L10(f) - K0) / 20)
    d_tr = mp.mpf(10) ** ((lmax - p['clutter'] + 20 * L10(p['h1']) + 20 * L10(p['h2'])) / 40) / 1000
    raw = min(d_fs, d_tr)
    rl = min(max(raw, mp.mpf('0.001')), mp.mpf(3000))
    hz = mp.mpf('3.57') * (mp.sqrt(mp.mpf(p['k']) * p['h1']) + mp.sqrt(mp.mpf(p['k']) * p['h2']))
    rng = min(rl, hz)
    L = pl(p['d']); rssi = eirp + p['gr'] - L
    lam_m = mp.mpf('299.792458') / f
    dx = 4 * mp.pi * p['h1'] * p['h2'] / lam_m / 1000
    if abs(raw - mp.mpf('0.001')) < 1e-9 or abs(raw - 3000) < 1e-6 or abs(rl - hz) < 1e-6 * hz: return None
    return dict(p=p, eirp=float(eirp), lmax=float(lmax), rl=float(rl), hz=float(hz), rng=float(rng), limited_by_power=bool(rl < hz), L=float(L),
                rssi=float(rssi), mar=float(rssi - p['sens']), lam=float(lam_m), dx=float(dx), fsl_at_d=float(fsl(p['d']) + p['clutter']),
                tr_at_d=float(tr(p['d']) + p['clutter']), pl_at_dx=float(max(fsl(dx), tr(dx)) + p['clutter']))


vhf_cases = []
while len(vhf_cases) < 100:
    p = dict(f=P([30, 87.5, 118, 156.8, 162, 225, 390, 450, 868]), ptx=P([0.5, 1, 4, 10, 25, 50]), gt=U(-2, 9, 1), gr=U(-2, 9, 1), loss=U(0, 3, 1),
             sens=U(-120, -95, 0), margin=P([0, 6, 10, 15]), h1=P([1.5, 2, 10, 30, 45, 100]), h2=P([1.5, 5, 15, 30, 10000]), k=P([1.0, 1.333, 1.5]),
             clutter=P([0, 0, 5, 10, 20]), d=U(0.5, 100, 1))
    r = vhf_ref(p)
    if r: vhf_cases.append(r)
out["vhf"] = {"cases": vhf_cases, "horizon_const_derived": float(mp.sqrt(2 * mp.mpf(6371) / 1000))}

# =====================================================================================================================
# bench-block-diagram: the number each block shows
# =====================================================================================================================
BENCH_IF = {'AM': (0.455, 0.010), 'FM': (10.7, 0.2), 'SW': (0.455, 0.006)}      # nominal IF and filter bandwidth in MHz (standard IFs)
H3 = signal.butter(3, 1, 'low', analog=True)


def bench(patch):
    s = patch; IF, bw = BENCH_IF[s['band']]
    fIF = abs(s['fLO'] - s['fc']); fImg = 2 * s['fLO'] - s['fc']
    rho = fImg / s['fc'] - s['fc'] / fImg
    irr = 20 * math.log10(math.sqrt(1 + s['Q'] ** 2 * rho ** 2)) if fImg > 0 else 0.0
    w, hh = signal.freqs(*H3, worN=np.array([2 * abs(fIF - IF) / bw]))
    att = float(-20 * np.log10(abs(hh[0]))) if abs(fIF - IF) > 0 else 0.0
    k = int(round(math.log2({'BPSK': 2, 'QPSK': 4, '8PSK': 8, '16QAM': 16, '64QAM': 64}[s['dig']])))
    fspl = float(20 * mp.log10(4 * mp.pi * mp.mpf(s['dist']) * 1000 * mp.mpf(s['fc']) * 10 ** 6 / C))
    return dict(patch=s, src_fm=(s['amFm'] if s['mode'] == 'AM' else s['fmFm'] if s['mode'] == 'FM' else s['fb']),
                mod_index=(s['Vm'] / s['Vc'] if s['mode'] == 'AM' else s['df'] / s['fmFm'] if s['mode'] == 'FM' else None), bits=k,
                tx_lo=s['fc'] - IF, rf=s['fc'], pa_dbm=s['Ps'], pa_w=float(undb(s['Ps']) / 1000), fspl=fspl,
                irr_db=irr, f_if=fIF, f_img=fImg, f_sum=s['fLO'] + s['fc'], high=bool(s['fLO'] > s['fc']), nom_if=IF, if_bw=bw, ifatt=att,
                rc_lo_ms=1e-3 / IF, rc_hi_ms=1 / s['amFm'], recover_m=s['Vm'] / s['Vc'])


BASE = dict(band='AM', fc=1.010, fLO=1.465, track=True, Q=100, vol=60, rfGain=20, mode='AM', Vc=5, Vm=3, amFm=1, df=25, fmFm=5, dig='QPSK',
            fb=64, Ps=0, dist=800, Gt=2, Gr=2)
patches = [dict(BASE), dict(BASE, fLO=1.480, track=False), dict(BASE, fLO=0.555), dict(BASE, band='AM', fc=1.6, fLO=2.055, Q=5, vol=30, rfGain=40),
           dict(BASE, band='FM', fc=98.1, fLO=108.8, mode='FM', df=75, fmFm=15, Ps=20, dist=40, Gt=10, Gr=3, Q=20),
           dict(BASE, band='FM', fc=104.5, fLO=93.8, mode='FM', df=5, fmFm=2.5, Q=200),
           dict(BASE, band='SW', fc=9.5, fLO=9.955, mode='AM', Vm=1, Vc=5, amFm=3.5, Q=60, dist=5000, Ps=30),
           dict(BASE, mode='DIG', dig='BPSK', fb=9), dict(BASE, mode='DIG', dig='8PSK', fb=300, Ps=-20),
           dict(BASE, mode='DIG', dig='16QAM', fb=1200, dist=0.5, Gt=20), dict(BASE, mode='DIG', dig='64QAM', fb=1999, band='SW', fc=15.2, fLO=15.655)]
out["bench"] = {"cases": [bench(p) for p in patches]}

import os
dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'reference_cases', 'partial-simulator-reference.json')
with open(dest, 'w') as fh: json.dump(out, fh, separators=(',', ':'), allow_nan=False)
print('wrote', os.path.normpath(dest), os.path.getsize(dest) // 1024, 'KB;',
      {k: (len(v) if isinstance(v, list) else '') for k, v in out['tv'].items()})
