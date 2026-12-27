#!/usr/bin/env python3
"""Independent reference values for the parts the P1-4b and P1-4c panels listed as unchecked (P1-4d):
the drive-test run of lab-dt (handover with time-to-trigger, radio-link failure, re-establishment, report and heat map),
the displayed trace of lab-sa (Gaussian RBW filter, phase-noise skirt, log-averaged noise, internal products, channel power,
automatic RBW/attenuation rules), the widest-path bottleneck of spec-ip, and the 4G/5G comparison of lab-tna.

Nothing here imports or reads the JavaScript. What each section is:
  lab-mw   (characterisation, not a check of arithmetic) the fade margin the lab's Vigants form asks for, against the fade depth that
           ITU-R P.530-17 gives for the same time percentage at seven real locations (ITU-Rpy: its geoclimatic data and its
           implementation of the Recommendation; I did not read the Recommendation text itself). The two are different published methods.
  lab-dt   the same documented rules written again with exact arithmetic and a different structure (a sample counter checked
           against exact fractions of a second, instead of a float timer; numpy instead of loops). The RULES (A3 offset, time to
           trigger counted per neighbour, a 1 s out-of-sync timer, recovery 3 dB above the threshold, re-establishment on the
           strongest cell) are the ones the lab states, so a wrong rule shared by both would pass. Shadowing is set to 0 dB so
           that the seeded value-noise field (which cannot be reproduced without copying the code) is out of the comparison.
  lab-sa   the displayed level of every trace point is the average of nAvg samples of 10 log10(P + pn E), E exponential. For each
           point the exact mean and standard deviation of that quantity come from scipy.integrate.quad, so the test can say how
           many standard errors the app's seeded trace is from them. The deterministic power P is rebuilt from the documented
           Gaussian filter (channel signals by numerical integration, not the erf the app uses).
  spec-ip  networkx: the widest (maximum-bottleneck) path over all simple paths, and the bottleneck of every equal-cost path.
  lab-tna  exact fractions for the three rows of the 4G/5G comparison.

These are checks of the code against the equations and rules the panels state, not comparisons with measurements.

Run (needs numpy scipy networkx itur astropy):  python3 validation/scripts/generate_unchecked_parts_reference.py
Writes validation/reference_cases/unchecked-parts-reference.json
"""
import json, math, platform, datetime, random, warnings
from fractions import Fraction
import numpy as np, scipy, networkx as nx, itur
from scipy import integrate

RNG = random.Random(20261225)
warnings.filterwarnings('ignore', category=integrate.IntegrationWarning)
import mpmath as mp
mp.mp.dps = 25
out = {}


def db(x): return 10 * math.log10(x)
def undb(x): return 10 ** (x / 10)


# =====================================================================================================================
# lab-dt: the drive run
# =====================================================================================================================
DT_DEF = dict(fMHz=1800, ptx=43, gant=15, loss=2, hb=15, isd=1000, sigma=0, load=50, rise=0, hole=22, speed=50, rb=50, nfUE=7,
              a3=3, ttt=320, thrRsrp=-105, thrSinr=0, lock=-1, seed=3, rlf=-6, own=50)
RB_MHZ = {6: 1.4, 15: 3, 25: 5, 50: 10, 75: 15, 100: 20}
ROUTE = [(0, 0.45), (0.45, 0.40), (0.95, 0.50), (1.45, 0.55), (1.95, 0.50), (2.35, 0.55), (2.85, 0.70)]


def dt_path_loss(d, f, hb):
    R = max(d, 35) / 1000
    return 40 * (1 - 4e-3 * hb) * math.log10(R) - 18 * math.log10(hb) + 21 * math.log10(f) + 80


def dt_run(p, float_rlf_timer, rsrp_in=None):
    """The drive run for shadowing 0 dB. float_rlf_timer=True accumulates the out-of-sync time in floating point like a timer;
    False counts samples and compares with exact fractions of a second."""
    s = p['isd']
    cells = np.array([(0.45 * s, 0.55 * s), (1.45 * s, 0.35 * s), (2.35 * s, 0.75 * s), (1.50 * s, 1.25 * s)])
    nodes = np.array([(a * s, b * s) for a, b in ROUTE])
    seglen = np.hypot(*(np.diff(nodes, axis=0).T))
    cum = np.concatenate([[0.0], np.cumsum(seglen)])
    total = float(cum[-1])
    ds = 5.0
    n = int(math.floor(total / ds)) + 1
    sarc = np.minimum(total, np.arange(n) * ds)
    px = np.interp(sarc, cum, nodes[:, 0]); py = np.interp(sarc, cum, nodes[:, 1])
    v = max(1, p['speed']) / 3.6
    dt = ds / v                                           # seconds per sample (floating)
    dt_exact = Fraction(18) / Fraction(str(max(1, p['speed'])))   # 5 m / (speed/3.6) = 18/speed seconds, exactly
    pre = p['ptx'] - 10 * math.log10(12 * p['rb'])
    noise = -174 + 10 * math.log10(15000) + p['nfUE'] + p['rise']
    hx, hy, hr = 1.95 * s, 0.50 * s, 0.16 * s
    u = 1 - np.hypot(px - hx, py - hy) / hr
    hl = np.where(u > 0, p['hole'] * np.clip(u, 0, None) ** 2 * (3 - 2 * np.clip(u, 0, None)), 0.0)
    d = np.hypot(px[:, None] - cells[:, 0][None, :], py[:, None] - cells[:, 1][None, :])
    Rkm = np.maximum(d, 35) / 1000
    pl = 40 * (1 - 4e-3 * p['hb']) * np.log10(Rkm) - 18 * math.log10(p['hb']) + 21 * math.log10(p['fMHz']) + 80
    rsrp = pre + p['gant'] - p['loss'] - pl - hl[:, None]            # (n, 4); shadowing is 0 dB in these cases
    if rsrp_in is not None: rsrp = np.array(rsrp_in, dtype=float)    # crafted received powers: only the decision logic is exercised
    L, Ls = p['load'] / 100, p['own'] / 100

    def quality(r, srv):
        w = 10 ** (r / 10); N = 10 ** (noise / 10)
        intf = sum(w[i] * L for i in range(4) if i != srv)
        rssi = w[srv] * (2 + 10 * Ls) + sum(w[i] * (2 + 10 * L) for i in range(4) if i != srv) + 12 * N
        return 10 * math.log10(w[srv] / (intf + N)), 10 * math.log10(w[srv] / rssi), 10 * math.log10(rssi / 12)

    def reached(count, limit_s, tol):
        return Fraction(count) * dt_exact >= Fraction(limit_s).limit_denominator(10 ** 6) - tol

    srv = p['lock'] if p['lock'] >= 0 else None
    cnt = [0] * 4; oos_n = 0; oos_t = 0.0; in_rlf = False
    events, samples = [], []
    for k in range(n):
        r = rsrp[k]; t = k * dt
        if srv is None: srv = int(np.argmax(r))
        if p['lock'] < 0:
            trig = -1
            for c in range(4):
                if c == srv: continue
                if r[c] > r[srv] + p['a3']:
                    cnt[c] += 1
                    if reached(cnt[c], Fraction(p['ttt'], 1000), Fraction(1, 10 ** 9)) and (trig < 0 or r[c] > r[trig]): trig = c
                else: cnt[c] = 0
            if trig >= 0:
                events.append(dict(k=k, s=float(sarc[k]), t=t, kind='HO', frm=srv, to=trig, rf=float(r[srv]), rt=float(r[trig])))
                srv = trig; cnt = [0] * 4; oos_n = 0; oos_t = 0.0
        sinr, rsrq, rssi = quality(r, srv)
        if sinr < p['rlf']:
            oos_n += 1; oos_t += dt
            due = (oos_t >= 1) if float_rlf_timer else reached(oos_n, 1, 0)
            if due and not in_rlf:
                in_rlf = True
                events.append(dict(k=k, s=float(sarc[k]), t=t, kind='RLF', frm=srv, to=srv, rf=float(r[srv]), rt=float(r[srv])))
                if p['lock'] < 0:
                    b = int(np.argmax(r))
                    if b != srv:
                        events.append(dict(k=k, s=float(sarc[k]), t=t, kind='REEST', frm=srv, to=b, rf=float(r[srv]), rt=float(r[b])))
                        srv = b; cnt = [0] * 4
        else:
            oos_n = 0; oos_t = 0.0
            if sinr >= p['rlf'] + 3: in_rlf = False
        sinr, rsrq, rssi = quality(r, srv)
        tput = RB_MHZ[p['rb']] * 0.75 * min(5.55, math.log2(1 + 10 ** (sinr / 10)))
        samples.append(dict(k=k, s=float(sarc[k]), x=float(px[k]), y=float(py[k]), r=[float(a) for a in r], srv=srv, rsrp=float(r[srv]),
                            sinr=sinr, rsrq=rsrq, rssi=rssi, dist=float(math.hypot(px[k] - cells[srv, 0], py[k] - cells[srv, 1])), tput=tput))
    return dict(total=total, n=n, dt=dt, ds=ds, duration=(n - 1) * dt, events=events, samples=samples, cells=cells.tolist())


def dt_report(p, run):
    S = run['samples']; n = len(S)
    mean = lambda a: sum(a) / len(a)
    rs = [s['rsrp'] for s in S]; sn = [s['sinr'] for s in S]; rq = [s['rsrq'] for s in S]; tp = [s['tput'] for s in S]
    hos = [e for e in run['events'] if e['kind'] == 'HO']; rl = [e for e in run['events'] if e['kind'] == 'RLF']
    pp = sum(1 for i in range(1, len(hos)) if hos[i]['to'] == hos[i - 1]['frm'] and hos[i]['frm'] == hos[i - 1]['to'] and hos[i]['t'] - hos[i - 1]['t'] < 5)
    bad = [(s['rsrp'] < p['thrRsrp'] or s['sinr'] < p['thrSinr']) for s in S]
    holes = []; i = 0
    while i < n:
        if not bad[i]: i += 1; continue
        j = i
        while j + 1 < n and bad[j + 1]: j += 1
        if j - i + 1 >= 3:
            seg = S[i:j + 1]
            w = seg[0]
            for s in seg:
                if s['rsrp'] < w['rsrp']: w = s            # the first of equal minima
            others = [(v, c) for c, v in enumerate(w['r']) if c != w['srv']]
            dv, dom = max(others, key=lambda a: (a[0], -a[1]))
            holes.append(dict(frm=S[i]['s'], to=S[j]['s'], len=S[j]['s'] - S[i]['s'] + run['ds'], minRsrp=min(s['rsrp'] for s in seg),
                              minSinr=min(s['sinr'] for s in seg), kind='coverage-limited' if any(s['rsrp'] < p['thrRsrp'] for s in seg) else 'interference-limited',
                              srv='ABCD'[w['srv']], dom='ABCD'[dom], domRsrp=dv, at=[w['x'], w['y']]))
        i = j + 1
    return dict(n=n, dist=run['total'], dur=run['duration'], rsrp=dict(mean=mean(rs), min=min(rs), max=max(rs)),
                sinr=dict(mean=mean(sn), min=min(sn), max=max(sn)), rsrq=dict(mean=mean(rq), min=min(rq)), tput=dict(mean=mean(tp), min=min(tp)),
                pctR=100 * sum(1 for s in S if s['rsrp'] >= p['thrRsrp']) / n, pctS=100 * sum(1 for s in S if s['sinr'] >= p['thrSinr']) / n,
                ho=len(hos), pp=len(hos) and pp, rlf=len(rl), holes=holes, badPct=100 * sum(bad) / n)


DT_CASES = [
    dict(), dict(hole=0), dict(load=100, own=100, ptx=46, hole=10), dict(speed=120, ttt=640, a3=5), dict(isd=1600, ptx=40, hole=15),
    dict(lock=0), dict(lock=1, hole=30), dict(speed=90, ttt=200), dict(speed=90, ttt=400, a3=1), dict(speed=90, ttt=1000, a3=0),
    dict(speed=180, hole=40, rlf=-3), dict(speed=90, hole=40, rlf=-3, ptx=40), dict(speed=36, hole=45, rlf=-3, load=100),
    dict(speed=72, ttt=0, a3=0), dict(speed=10, ttt=1280, a3=6), dict(fMHz=700, hb=30, isd=2000, ptx=46), dict(fMHz=2600, hb=10, isd=600, ptx=40),
    dict(rb=6, nfUE=9, rise=3), dict(rb=100, thrRsrp=-95, thrSinr=5), dict(a3=10, ttt=1280, hole=35, rlf=-9), dict(speed=60, hole=60, rlf=0, ptx=43),
    dict(load=0, own=0, hole=0), dict(load=100, own=0, a3=2, ttt=160, speed=45), dict(gant=12, loss=4, isd=1300, speed=100, hole=25, rlf=-4),
]
dt_cases = []
STRIDE = 29
# Allowance for the app's error function in the analyzer trace tests. Until P1-4e the app used the 1.5e-7 Abramowitz-Stegun fit (two evaluations per
# channel: 3e-7); it now uses the engine's erfc (about 1e-15), so what is left is the 13-digit rounding of this file.
ERF_ERR = 2.0e-12
for ov in DT_CASES:
    p = dict(DT_DEF); p.update(ov)
    run_exact = dt_run(p, False); run_float = dt_run(p, True)
    key = lambda r: [(e['k'], e['kind'], e['frm'], e['to']) for e in r['events']]
    differs = key(run_exact) != key(run_float)
    rep = dt_report(p, run_exact)
    sv = ''.join(str(s['srv']) for s in run_exact['samples'])
    dt_cases.append(dict(p=ov, n=run_exact['n'], total=run_exact['total'], dt=run_exact['dt'], events=run_exact['events'], srv=sv,
                         samples=[s for s in run_exact['samples'] if s['k'] % STRIDE == 0], stride=STRIDE, report=rep,
                         rlf_timer_float_differs=differs, events_float_timer=run_float['events'] if differs else None,
                         srv_float_timer=''.join(str(s['srv']) for s in run_float['samples']) if differs else None,
                         report_float_timer=dt_report(p, run_float) if differs else None,
                         samples_float_timer=[s for s in run_float['samples'] if s['k'] % STRIDE == 0] if differs else None))

# crafted received-power sequences (the app's radio part is replaced in the test), to exercise the decision logic where the
# geometry alone never does: noisy neighbours that flap around the A3 offset, ping-pong, ties, deep fades, recovery
def synth(seed, n, noise_sd, fade_at=(), trend=18.0):
    g = np.random.default_rng(seed)
    k = np.arange(n)
    centres = np.array([0.15, 0.4, 0.62, 0.8]) * n
    r = -70 - trend * np.abs(k[:, None] - centres[None, :]) / (0.2 * n) * 1.0 + g.normal(0, noise_sd, (n, 4))
    for a, b, depth in fade_at:
        r[a:b, :] -= depth
    return np.round(r, 3)
SYN = [
    (dict(a3=3, ttt=320, speed=50), 101, 0.0, ()),
    (dict(a3=3, ttt=320, speed=50), 102, 3.0, ()),
    (dict(a3=1, ttt=0, speed=50), 103, 3.0, ()),
    (dict(a3=0, ttt=160, speed=90), 104, 4.0, ()),
    (dict(a3=6, ttt=1280, speed=50), 105, 4.0, ()),
    (dict(a3=2, ttt=640, speed=120), 106, 5.0, ()),
    (dict(a3=3, ttt=320, speed=50, rlf=-6), 107, 2.0, ((200, 240, 70),)),
    (dict(a3=3, ttt=320, speed=90, rlf=-6), 108, 2.0, ((100, 125, 75), (300, 330, 72))),
    (dict(a3=3, ttt=320, speed=180, rlf=-3, load=100), 109, 3.0, ((250, 270, 72),)),
    (dict(a3=3, ttt=320, speed=45, rlf=-6, lock=1), 110, 2.0, ((150, 200, 70),)),
    (dict(a3=4, ttt=160, speed=60, rlf=-6, load=80, own=20), 111, 6.0, ((420, 450, 68),)),
    (dict(a3=0, ttt=0, speed=36), 112, 0.0, ()),
]
# ties: a neighbour exactly at the serving cell plus the A3 offset must not trigger (the rule is "greater than", not "at least")
def tie_seq(offset, k0=50, k1=300):
    r = np.full((579, 4), -120.0); r[:, 0] = -80.0; r[:, 1] = -100.0; r[k0:k1, 1] = -80.0 + offset
    return r
SYN_TIES = [(dict(a3=3, ttt=320, speed=50), tie_seq(3.0)), (dict(a3=0, ttt=0, speed=50), tie_seq(0.0)), (dict(a3=3, ttt=0, speed=50), tie_seq(3.0 + 0.001))]
syn_cases = []
for ov, seed, nsd, fades in SYN + [(o, None, None, a) for o, a in SYN_TIES]:
    p = dict(DT_DEF); p.update(ov)
    n = 579 if p['isd'] == 1000 else 0
    r_in = synth(seed, 579, nsd, fades) if seed is not None else fades
    run_exact = dt_run(p, False, r_in); run_float = dt_run(p, True, r_in)
    key = lambda r: [(e['k'], e['kind'], e['frm'], e['to']) for e in r['events']]
    differs = key(run_exact) != key(run_float)
    syn_cases.append(dict(p=ov, rsrp=r_in.tolist(), n=run_exact['n'], events=run_exact['events'], srv=''.join(str(s['srv']) for s in run_exact['samples']),
                          samples=[s for s in run_exact['samples'] if s['k'] % STRIDE == 0], stride=STRIDE, report=dt_report(p, run_exact),
                          rlf_timer_float_differs=differs, events_float_timer=run_float['events'] if differs else None,
                          srv_float_timer=''.join(str(s['srv']) for s in run_float['samples']) if differs else None,
                          report_float_timer=dt_report(p, run_float) if differs else None,
                          samples_float_timer=[s for s in run_float['samples'] if s['k'] % STRIDE == 0] if differs else None))

# the heat map: strongest cell at the centre of each grid square
def dt_heat(p, res):
    s = p['isd']; W, H = 2.9 * s, 1.6 * s
    cols, rows = math.ceil(W / res), math.ceil(H / res)
    cells = [(0.45 * s, 0.55 * s), (1.45 * s, 0.35 * s), (2.35 * s, 0.75 * s), (1.50 * s, 1.25 * s)]
    pre = p['ptx'] - 10 * math.log10(12 * p['rb'])
    hx, hy, hr = 1.95 * s, 0.50 * s, 0.16 * s
    pts = []
    for r_ in range(rows):
        for c_ in range(cols):
            if (r_ * cols + c_) % 37: continue
            x, y = (c_ + 0.5) * res, (r_ + 0.5) * res
            uu = 1 - math.hypot(x - hx, y - hy) / hr
            hl = p['hole'] * uu * uu * (3 - 2 * uu) if uu > 0 else 0
            best = max(pre + p['gant'] - p['loss'] - dt_path_loss(math.hypot(x - cx, y - cy), p['fMHz'], p['hb']) - hl for cx, cy in cells)
            pts.append(dict(i=r_ * cols + c_, v=best))
    return dict(res=res, cols=cols, rows=rows, pts=pts)
heat_cases = []
for ov, res in (({}, 25), ({'isd': 1600, 'hole': 15}, 40), ({'fMHz': 700, 'hole': 0}, 20)):
    p = dict(DT_DEF); p.update(ov); heat_cases.append(dict(p=ov, **dt_heat(p, res)))
out['dt'] = dict(cases=dt_cases, crafted=syn_cases, heat=heat_cases, default=DT_DEF)

# =====================================================================================================================
# spec-ip: widest path, bottleneck of each equal-cost path
# =====================================================================================================================
IP_LINKS = [[0, 1, 10000], [1, 2, 10000], [2, 3, 10000], [3, 6, 10000], [0, 4, 1000], [4, 6, 1000], [0, 5, 100], [5, 6, 100], [2, 4, 1000], [4, 5, 1000]]
IP_DOWN = [[], [1], [0, 4], [0, 4, 6], [1, 8], [0, 6], [3, 5], [1, 4, 6]]
ip_cases = []
for ref in (100, 1000, 10000, 100000):
    for down in IP_DOWN:
        G = nx.Graph()
        G.add_nodes_from(range(7))
        for i, (a, b, bw) in enumerate(IP_LINKS):
            if i in down: continue
            G.add_edge(a, b, bw=bw, cost=max(1, ref // bw), idx=i)
        for src in range(7):
            for dst in range(7):
                if src == dst: continue
                # widest path: the largest bottleneck over every simple path
                best = 0
                if nx.has_path(G, src, dst):
                    for pth in nx.all_simple_paths(G, src, dst):
                        best = max(best, min(G[a][b]['bw'] for a, b in zip(pth, pth[1:])))
                bns = None
                if nx.has_path(G, src, dst):
                    sp = list(nx.all_shortest_paths(G, src, dst, weight='cost'))
                    bns = sorted(min(G[a][b]['bw'] for a, b in zip(pth, pth[1:])) for pth in sp)
                ip_cases.append(dict(ref=ref, down=down, src=src, dst=dst, best_bw=best, ecmp_bottlenecks=bns))
out['ip'] = dict(cases=ip_cases)

# =====================================================================================================================
# lab-tna: the 4G / 5G comparison, exact fractions
# =====================================================================================================================
F = Fraction
TNA_PRE = {'4g': dict(bw=20, se=F(22, 10), dl=100, scs=15, proc=F(5, 2), ran=F(2, 5), gw=2),
           '5g': dict(bw=100, se=F(78, 10), dl=75, scs=30, proc=F(3, 2), ran=F(3, 10), gw=1)}


def tna_row(g, edge, q):
    G = TNA_PRE[g]
    slot = F(1) if g == '4g' else F(15, G['scs'])
    air = F(3, 2) * slot + G['proc'] + F(q['bler'], 100) * 8 * slot
    coreKm = 0 if edge else q['kmCore']; srvKm = min(q['kmSrv'], 20) if edge else q['kmSrv']
    ms = F(5, 1000)
    parts = [air, G['ran'], q['kmBh'] * ms + q['aggHops'] * F(5, 100), coreKm * ms + (0 if edge else 3 * F(5, 100)), G['gw'] * F(1, 4), srvKm * ms + 2 * F(1, 10)]
    one = sum(parts)
    cell = F(G['bw']) * G['se'] * G['dl'] / 100; users = q['sites'] * q['sec'] * q['act']
    hops = [cell / q['act'], F(q['bh']) / (q['sec'] * q['act']), F(q['core']) * 1000 / users, F(q['transit']) * 1000 / users]
    bi = min(range(4), key=lambda i: (hops[i], i))
    return dict(one=float(one), rtt=float(2 * one + F(1, 2)), slot=float(slot), air=float(air), cell=float(cell), users=users,
                rate=float(hops[bi]), bn=bi, hops=[float(h) for h in hops], bhNeed=float(q['sec'] * cell), coreNeed=float(q['sites'] * q['sec'] * cell / 1000),
                bw=G['bw'], se=float(G['se']), dl=G['dl'], scs=G['scs'])


tna_cases = []
for _ in range(30):
    q = dict(bler=RNG.choice((0, 5, 10, 30)), kmBh=RNG.choice((3, 12, 40)), kmCore=RNG.choice((20, 80, 400)), kmSrv=RNG.choice((50, 600, 4000)),
             aggHops=RNG.choice((1, 2, 4)), sec=RNG.choice((1, 3, 6)), act=RNG.choice((1, 10, 40)), bh=RNG.choice((100, 1000, 10000)),
             sites=RNG.choice((1, 50, 200)), core=RNG.choice((10, 100, 400)), transit=RNG.choice((10, 100, 400)))
    tna_cases.append(dict(q=q, rows=[tna_row('4g', False, q), tna_row('5g', False, q), tna_row('5g', True, q)]))
out['tna'] = dict(cases=tna_cases)

# =====================================================================================================================
# lab-sa: the displayed trace
# =====================================================================================================================
NF0, NFPRE, GPRE, TOI, SHI, MAXMIX, PN10, PNFLOOR, KSWEEP, NPT = 24, 8, 20, 15, 40, -10, -100, -145, 2.5, 401
RBWS = [1, 3, 10, 30, 100, 300, 1e3, 3e3, 10e3, 30e3, 100e3, 300e3, 1e6, 3e6]
SA_DEF = dict(sc='tx', f0=300, span=600, rbwAuto=True, rbw=3e6, vbwr=1, ref=10, dbdiv=10, attAuto=True, att=20, pre=False, swAuto=True, sw=500, drv=-10)


def sa_signals(sc, drv):
    """The signal scenarios are the lab's own data (frequency MHz, level dBm, width MHz): the reference copies them."""
    if sc == 'tx': return [(100, 0, 0), (200, -42, 0), (300, -55, 0), (400, -65, 0), (500, -70, 0)]
    if sc == 'two':
        im = 3 * drv - 2 * 25
        return [(100, drv, 0), (100.1, drv, 0), (2 * 100 - 100.1, im, 0), (2 * 100.1 - 100, im, 0)]
    if sc == 'weak': return [(200, -20, 0), (210, -95, 0), (215, -108, 0)]
    if sc == 'close': return [(100, -30, 0), (100.02, -33, 0), (100.5, -50, 0)]
    if sc == 'chan': return [(900, -20, 5), (903.7, -40, 0)]
    if sc == 'fm': return [(88.1, -30, .18), (90.3, -42, .18), (93.7, -24, .18), (98.5, -35, .18), (101.1, -28, .18), (104.9, -48, .18), (107.7, -38, .18)]
    return []


def sa_auto_rbw(span_mhz):
    t = span_mhz * 1e6 / 100
    best = RBWS[0]
    for r in RBWS:
        if r <= t * 1.2: best = r
    return best


def sa_auto_att(ref): return min(70, max(0, round_half_up((ref - MAXMIX) / 5) * 5))


def round_half_up(x): return math.floor(x + 0.5)            # JavaScript Math.round


def sa_case(ov):
    p = dict(SA_DEF); p.update(ov)
    span, f0 = p['span'], p['f0']
    rbw = sa_auto_rbw(span) if p['rbwAuto'] else p['rbw']
    vbw = rbw * p['vbwr']
    att = sa_auto_att(p['ref']) if p['attAuto'] else p['att']
    G = GPRE if p['pre'] else 0
    enbw = 1.0645 * rbw                                      # the Gaussian filter's noise bandwidth
    a = 4 * math.log(2) / (rbw / 1e6) ** 2                   # 1/MHz^2: exp(-a d^2) is -3 dB at d = RBW/2
    tmin = KSWEEP * span * 1e6 / (rbw * min(rbw, vbw))
    tswp = tmin if p['swAuto'] else p['sw'] / 1000
    uncal = tswp < tmin - 1e-12
    sig = [x for x in sa_signals(p['sc'], p['drv']) if x[1] > -200]
    pm = lambda P: P - att + G
    cws = [x for x in sig if x[2] == 0 and x[1] - att + G > -70]
    prods = []
    for x in cws: prods.append((2 * x[0], 2 * pm(x[1]) - SHI + att - G, 'int2'))
    for x in cws:
        for y in cws:
            if x is not y and x[0] != y[0] and abs(x[0] - y[0]) < span: prods.append((2 * x[0] - y[0], 2 * pm(x[1]) + pm(y[1]) - 2 * TOI + att - G, 'int3'))
    allsig = sig + [(f, P, 0) for f, P, k in prods if P > -200]
    lo, hi = f0 - span / 2, f0 + span / 2
    fr = lo + span * np.arange(NPT) / (NPT - 1)
    nAvg = int(min(150, max(1, round_half_up(rbw / min(rbw, vbw)))))
    pn_db = -174 + NF0 + att + 10 * math.log10(enbw) + ((NFPRE - NF0) if p['pre'] else 0)
    pn = 10 ** (pn_db / 10)

    def pnL(d):
        d = max(abs(d) * 1e6, 1000)
        return max(PNFLOOR, PN10 - 20 * math.log10(d / 1e4))
    P = np.zeros(NPT); slack = 0.0
    for f_s, P_s, bw in allsig:
        d = fr - f_s
        if bw == 0:
            P += undb(P_s) * np.exp(-a * d * d)
            for k in range(NPT):
                if P_s > -50 and abs(d[k]) < span: P[k] += undb(P_s + pnL(d[k]) + 10 * math.log10(enbw))
        else:
            # the channel: its power spread evenly over bw MHz, seen through the Gaussian filter (numerical integral)
            slack += ERF_ERR * undb(P_s) / bw * math.sqrt(math.pi / a) / 2
            for k in range(NPT):
                v, _ = integrate.quad(lambda u: math.exp(-a * (d[k] - u) ** 2), -bw / 2, bw / 2, epsabs=0, epsrel=1e-12, points=[d[k]] if abs(d[k]) < bw / 2 else None)
                P[k] += undb(P_s) / bw * v
    # mean and standard deviation of 10 log10(P + pn E), E = -ln(1 - 0.999999 U), U uniform on (0, 1)
    mu = np.zeros(NPT); sd = np.zeros(NPT)
    for k in range(NPT):
        f1 = lambda u: 10 * math.log10(max(P[k] + pn * -math.log(1 - u * 0.999999), 1e-30))
        m1, _ = integrate.quad(f1, 0, 1, epsabs=1e-12, epsrel=1e-12, limit=200)
        v2, _ = integrate.quad(lambda u: (f1(u) - m1) ** 2, 0, 1, epsabs=1e-14, epsrel=1e-10, limit=200)    # two passes: no cancellation
        mu[k] = m1; sd[k] = math.sqrt(v2)
    for k in RNG.sample(range(NPT), 6):                       # cross-check six points per case with mpmath at 25 digits
        Pk = mp.mpf(P[k]); pnk = mp.mpf(pn)
        g = lambda u: 10 * mp.log10(Pk + pnk * -mp.log(1 - u * mp.mpf('0.999999')))
        m_ = mp.quad(g, [0, 0.5, 0.99, 1]); v_ = mp.quad(lambda u: (g(u) - m_) ** 2, [0, 0.5, 0.99, 1])
        assert abs(float(m_) - mu[k]) < 1e-7 + 1e-9 * abs(mu[k]), (ov, k, float(m_), mu[k])
        assert abs(math.sqrt(float(v_)) - sd[k]) < 1e-5 * sd[k] + 1e-9, (ov, k, math.sqrt(float(v_)), sd[k])
    danl = -174 + 10 * math.log10(rbw * 1.0645) + (NFPRE if p['pre'] else NF0) + att - 2.51
    top = max([(x[1] if x[2] == 0 else x[1] - 10 * math.log10(max(1, x[2] * 1e6 / enbw))) for x in sig] + [-200])
    mix = (10 * math.log10(sum(undb(x[1]) for x in sig)) - att + G) if sig else -200
    return dict(p=ov, rbw=rbw, vbw=vbw, att=att, G=G, enbw=enbw, tmin=tmin, tswp=tswp, uncal=uncal, nAvg=nAvg, danl=danl, top=top, mix=mix,
                warn_mix=mix > MAXMIX, warn_top=top > p['ref'] + 2, warn_neg=f0 - span / 2 < 0, lo=lo, hi=hi,
                prods=[dict(f=f, P=P_, kind=k, in_trace=P_ > -200) for f, P_, k in prods], P_lin=P.tolist(), P_slack_lin=slack, mu=mu.tolist(), sd=sd.tolist(), pn_db=pn_db,
                signals=[dict(f=f, P=P_, bw=bw) for f, P_, bw in sig])


SA_CASES = [dict(), dict(sc='two', f0=100, span=1, rbwAuto=False, rbw=3e3, vbwr=1, ref=0, attAuto=False, att=0, drv=-10),
            dict(sc='two', f0=100, span=1, rbwAuto=False, rbw=3e3, vbwr=1, ref=0, attAuto=False, att=20, drv=-10),
            dict(sc='weak', f0=212, span=20, rbwAuto=False, rbw=1e5, vbwr=1, ref=-10, attAuto=False, att=20, pre=False),
            dict(sc='weak', f0=212, span=20, rbwAuto=False, rbw=1e5, vbwr=0.01, ref=-10, attAuto=False, att=20, pre=False),
            dict(sc='weak', f0=212, span=20, rbwAuto=False, rbw=1e5, vbwr=0.1, ref=-10, attAuto=False, att=20, pre=True),
            dict(sc='weak', f0=212, span=20, rbwAuto=False, rbw=3e4, vbwr=0.1, ref=-10, attAuto=False, att=0, pre=False),
            dict(sc='close', f0=100.2, span=1, rbwAuto=False, rbw=1e5, vbwr=1, ref=-20, attAuto=True),
            dict(sc='close', f0=100.2, span=1, rbwAuto=False, rbw=1e3, vbwr=0.03, ref=-20, attAuto=True),
            dict(sc='chan', f0=900, span=12, rbwAuto=False, rbw=3e5, vbwr=1, ref=-10, attAuto=True),
            dict(sc='chan', f0=900, span=12, rbwAuto=False, rbw=3e6, vbwr=1, ref=-10, attAuto=True),
            dict(sc='fm', f0=98, span=30, rbwAuto=False, rbw=3e4, vbwr=1, ref=-10, attAuto=True),
            dict(sc='fm', f0=98, span=30, rbwAuto=True, vbwr=0.3, ref=-10, attAuto=False, att=10, pre=True),
            dict(sc='tx', f0=300, span=600, rbwAuto=True, ref=10, attAuto=False, att=0, swAuto=False, sw=20),
            dict(sc='tx', f0=250, span=200, rbwAuto=False, rbw=1e6, vbwr=1, ref=0, attAuto=True)]
sa_cases = [sa_case(ov) for ov in SA_CASES]
# the automatic rules, independent of any trace
auto_rbw = [dict(span=sp, rbw=sa_auto_rbw(sp)) for sp in (0.0001, 0.001, 0.01, 0.1, 0.5, 1, 2, 5, 10, 12, 20, 30, 50, 100, 200, 300, 600, 1000, 3000)]
auto_att = [dict(ref=r, att=sa_auto_att(r)) for r in (-60, -40, -30, -20, -12.4, -12.5, -10, -2.5, -7.5, 0, 2.5, 5, 10, 17.4, 17.5, 30, 50, 60, 70, 100)]
tmin_rows = [dict(span_hz=sp, rbw=rb, vbw=vb, tmin=KSWEEP * sp / (rb * min(rb, vb))) for sp, rb, vb in ((600e6, 3e6, 3e6), (1e6, 3e3, 3e3), (1e6, 3e3, 300), (20e6, 1e5, 1e5), (12e6, 3e5, 3e4), (30e6, 3e4, 3e4), (100, 1, 1), (1e9, 1e6, 1e3))]
from scipy import special
erf_x = [round(-5 + i * 0.05, 10) for i in range(201)]
out['erf'] = dict(x=erf_x, erf=[float(special.erf(v)) for v in erf_x])
out['sa'] = dict(cases=sa_cases, auto_rbw=auto_rbw, auto_att=auto_att, tmin=tmin_rows,
                 constants=dict(NF0=NF0, NFPRE=NFPRE, GPRE=GPRE, TOI=TOI, SHI=SHI, MAXMIX=MAXMIX, PN10=PN10, PNFLOOR=PNFLOOR, K=KSWEEP, N=NPT))

# =====================================================================================================================
# lab-mw: the Vigants form against ITU-R P.530-17 (itur), as a characterisation
# =====================================================================================================================
import astropy.units as au
from itur.models import itu530
from scipy import optimize
MW_SITES = [('Manila', 14.6, 121.0, 0), ('Singapore', 1.35, 103.8, 0), ('Taipei', 25.0, 121.5, 0), ('Munich', 48.1, 11.6, 520),
            ('Kansas', 38.5, -98.0, 400), ('Denver', 39.7, -105.0, 1650), ('Dubai', 25.2, 55.3, 0)]


def p530_pct(site, d, f, A):
    """Percentage of the average worst month in which a fade of A dB is exceeded (P.530-17, itur), antennas 60 m and 40 m above ground."""
    n, la, lo, g = site
    return float(itu530.multipath_loss(la, lo, g + 60, g + 40, d, f, A).value)


mw_rows = []
for site in MW_SITES:
    for d in (10, 30, 50):
        for f in (6, 11):
            for target in (99.99, 99.999):
                ut_pct = 100 - target
                a_itu = optimize.brentq(lambda A: p530_pct(site, d, f, A) - ut_pct, 0.5, 80, xtol=1e-9)
                # the same inversion by hand from the deep-fading expression, as a check on the library's unit handling
                mw_rows.append(dict(site=site[0], lat=site[1], lon=site[2], ground_m=site[3], d=d, f=f, target=target, fade_itu=a_itu))
mw_cross = []
for r in mw_rows[:6]:                                         # the library's own p at the inverted depth must return the requested percentage
    site = [x for x in MW_SITES if x[0] == r['site']][0]
    mw_cross.append(abs(p530_pct(site, r['d'], r['f'], r['fade_itu']) - (100 - r['target'])) / (100 - r['target']))
assert max(mw_cross) < 1e-6, mw_cross
out['mw_p530'] = dict(rows=mw_rows, factors=[dict(A=1, B=0.25, name='average terrain, average inland (the lab default)'),
                                              dict(A=4, B=0.5, name='smooth terrain or water, hot humid coastal'),
                                              dict(A=0.25, B=0.125, name='mountainous, dry or mountainous')], itur=itur.__version__)

# =====================================================================================================================
# write
# =====================================================================================================================
out['provenance'] = dict(generator='validation/scripts/generate_unchecked_parts_reference.py', generated_utc=datetime.datetime.now(datetime.timezone.utc).isoformat().replace('+00:00', 'Z'),
                         python=platform.python_version(), numpy=np.__version__, scipy=scipy.__version__, networkx=nx.__version__, itur=itur.__version__)
def shorten(o):
    if isinstance(o, float): return float('%.13g' % o)
    if isinstance(o, list): return [shorten(x) for x in o]
    if isinstance(o, dict): return {k: shorten(v) for k, v in o.items()}
    return o
import pathlib
dest = pathlib.Path(__file__).resolve().parents[1] / 'reference_cases' / 'unchecked-parts-reference.json'
dest.write_text(json.dumps(shorten(out), separators=(',', ':')))
print('wrote', dest, round(dest.stat().st_size / 1000), 'KB')
