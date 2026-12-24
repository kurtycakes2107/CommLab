#!/usr/bin/env python3
"""Independent reference values for the nine module 9 / module 10 simulators that had no independent check (P1-4b).

Nothing here imports or reads the JavaScript. Every expected value comes from a library or an arithmetic route the app does
not use, so a slip in the app's code cannot reproduce itself in the reference:
  routing and graph results   networkx (shortest paths, all simple paths, max flow)
  number theory               Python integers, sympy (isprime, n_order, discrete_log)
  exact arithmetic            fractions.Fraction and Python integers (no floating point rounding)
  physical constants          derived from c, the Boltzmann constant and pi, not typed in as rounded dB constants
  Gaussian filter, log detector   numerical integration (mpmath) of the definitions
  geometry                    exact integer orientation tests on the exact binary values of the inputs

What these references are, and are not: where the equations come from the simulators' own documentation (the registry's
"equations" lists), the references check that the code implements them correctly. They do NOT validate the models against
measurements. The test file says, per simulator, which is which, and the model registry says what stays unchecked.

Run (needs numpy scipy mpmath networkx sympy):  python3 validation/scripts/generate_simulator_reference.py
Writes validation/reference_cases/simulator-reference.json
"""
import json, math, platform, datetime, random
from fractions import Fraction
import numpy as np, scipy, mpmath as mp, networkx as nx, sympy

mp.mp.dps = 50
K_B = mp.mpf('1.380649e-23'); C = mp.mpf(299792458); T0 = mp.mpf(290)
lg = math.log10
def db(x): return 10 * lg(x)

out = {"provenance": {
    "generated_by": "validation/scripts/generate_simulator_reference.py",
    "generated_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "python": platform.python_version(), "numpy": np.__version__, "scipy": scipy.__version__, "mpmath": mp.__version__,
    "networkx": nx.__version__, "sympy": sympy.__version__,
    "note": "Values are produced by the libraries above or by exact arithmetic, not typed in. The JavaScript is never imported."}}

# Thermal noise density at 290 K, from the Boltzmann constant (dBm/Hz). The simulators use the rounded -174.
KT_DBM_HZ = float(10 * mp.log10(K_B * T0 / mp.mpf('1e-3')))
out["constants"] = {"kT0_dbm_per_hz": KT_DBM_HZ, "c_m_per_s": 299792458,
                    "fspl_1m_const_db": float(20 * mp.log10(4 * mp.pi * mp.mpf('1e6') / C))}  # 20log10(4*pi*1MHz*1m/c) = -27.55...

# =====================================================================================================================
# lab-das: distributed antenna system
# =====================================================================================================================
DAS_DEF = dict(mode='passive', fMHz=1800, psrc=30, head=3, a900=4.0, nf=4, apf=4, hf=3.5, riser0=15, hz0=10, route=1.25,
               conn=0.15, nconn=8, gant=3, balance=False, W=60, D=24, roomW=6, corr=3, wall=5, nexp=3.0, target=-95,
               floor=1, rb=50, ru=21, jump=5, fibKm=0.35, optBudget=10, optConn=4, optConnLoss=0.5)

def mw(dbm): return mp.mpf(10) ** (mp.mpf(dbm) / 10)
def dbm_of(x): return float(10 * mp.log10(x))

def das_split_db(n):
    # An ideal 1:n divider shares the power equally; 0.5 dB excess loss on top. Done in the LINEAR domain: each output
    # carries P/n x 10^(-0.05) milliwatts, and the loss is read back from the ratio.
    if n <= 1: return 0.0
    return float(-10 * mp.log10((mp.mpf(1) / n) * mp.mpf(10) ** (-mp.mpf('0.05'))))

def das_branches(p):
    """Per-branch power by multiplying linear attenuation factors (not by summing dB), from the documented chain."""
    a = mp.mpf(p['a900']) * mp.sqrt(mp.mpf(p['fMHz']) / 900) / 100          # dB per metre
    att = lambda db_: mp.mpf(10) ** (-mp.mpf(db_) / 10)
    rows = []
    for i in range(1, p['nf'] + 1):
        Lr = p['riser0'] + i * p['hf']
        for j in range(p['apf']):
            x = p['W'] * (j + 0.5) / p['apf']
            Lh = p['hz0'] + p['route'] * x
            row = dict(floor=i, ant=j + 1)
            if p['mode'] == 'active':
                P = mw(p['ru']) * att(a * p['jump']) * att(2 * p['conn'])
                fiber = (Lr + Lh) / 1000
            elif p['mode'] == 'hybrid':
                P = mw(p['ru']) * att(das_split_db(p['apf'])) * att(a * Lh) * att(p['nconn'] * p['conn'])
                fiber = Lr / 1000
            else:
                P = (mw(p['psrc']) * att(p['head']) * att(a * Lr) * att(das_split_db(p['nf']))
                     * att(das_split_db(p['apf'])) * att(a * Lh) * att(p['nconn'] * p['conn']))
                fiber = None
            row['P'] = dbm_of(P)
            if fiber is not None:
                loss = p['fibKm'] * fiber + p['optConn'] * p['optConnLoss']
                row['fiberKm'] = fiber; row['optLoss'] = loss; row['optMargin'] = p['optBudget'] - loss
            rows.append(row)
    pmin = min(r['P'] for r in rows)
    for r in rows:
        r['pad'] = r['P'] - pmin if p['balance'] else 0.0
        r['Pout'] = r['P'] - r['pad']
        r['eirp'] = r['Pout'] + p['gant']
    return rows

SC = 2 ** 200   # every double is a dyadic rational, so scaling by 2^200 makes the coordinates exact integers
def IX(x): return int(Fraction(x) * SC)
def orient(px, py, qx, qy, rx, ry): return (qx - px) * (ry - py) - (qy - py) * (rx - px)
def proper_cross(a, b, c, d):
    """Segment ab strictly crosses segment cd (touching and collinear do not count). Exact integer arithmetic."""
    d1 = orient(*a, *b, *c); d2 = orient(*a, *b, *d); d3 = orient(*c, *d, *a); d4 = orient(*c, *d, *b)
    return (d1 > 0) != (d2 > 0) and (d3 > 0) != (d4 > 0) and d1 != 0 and d2 != 0 and d3 != 0 and d4 != 0

def das_geometry(p):
    W, D, roomW, corr = p['W'], p['D'], p['roomW'], p['corr']
    y1 = D / 2 - corr / 2; y2 = D / 2 + corr / 2
    walls = [(0, y1, W, y1), (0, y2, W, y2)]
    x = roomW
    while x < W - 0.01:
        walls.append((x, 0, x, y1)); walls.append((x, y2, x, D)); x += roomW
    ants = [(W * (j + 0.5) / p['apf'], D / 2) for j in range(p['apf'])]
    return ants, walls

def das_coverage(p, rows, res=1):
    ants, walls = das_geometry(p)
    eirp = [next(r['eirp'] for r in rows if r['floor'] == p['floor'] and r['ant'] == j + 1) for j in range(len(ants))]
    re_db = db(12 * p['rb']); f1 = 20 * lg(p['fMHz']) - 27.55
    # The grid has round(size / resolution) cells with halves rounded UP (as the app does); Python's round() sends halves to even.
    cols = max(1, math.floor(p['W'] / res + 0.5)); nrows = max(1, math.floor(p['D'] / res + 0.5))
    wi = [((IX(w[0]), IX(w[1])), (IX(w[2]), IX(w[3]))) for w in walls]; ai = [(IX(a[0]), IX(a[1])) for a in ants]
    vals = []; ok = 0; crossings = 0
    for r in range(nrows):
        for c in range(cols):
            x = (c + 0.5) * p['W'] / cols; y = (r + 0.5) * p['D'] / nrows
            pt = (IX(x), IX(y)); best = -1e9
            for k, a in enumerate(ants):
                d = max(1, math.hypot(x - a[0], y - a[1]))
                nw = sum(1 for w in wi if proper_cross(ai[k], pt, w[0], w[1]))
                crossings += nw
                best = max(best, eirp[k] - re_db - (f1 + 10 * p['nexp'] * lg(d) + nw * p['wall']))
            vals.append(best)
            if best >= p['target']: ok += 1
    n = cols * nrows
    return dict(cols=cols, rows=nrows, pct=100 * ok / n, mean=sum(vals) / n, min=min(vals), max=max(vals),
                holeCells=n - ok, wallCrossings=crossings)

das_cases = []
def das_case(name, **ov):
    p = dict(DAS_DEF); p.update(ov); rows = das_branches(p)
    cov = [dict(floor=p['floor'], res=res, **das_coverage(p, rows, res)) for res in (1, 2)]
    das_cases.append(dict(name=name, params=p, rows=rows, coverage=cov))
das_case('passive, default')
das_case('passive, balanced, 3 floors, 6 antennas, 2600 MHz', balance=True, nf=3, apf=6, fMHz=2600, a900=7.2, roomW=5, corr=2.5, floor=2)
das_case('hybrid, 850 MHz, 5 antennas', mode='hybrid', fMHz=850, apf=5, ru=18, hf=3.2, W=50, D=20, roomW=7)
das_case('active, 3500 MHz', mode='active', fMHz=3500, jump=8, apf=3, nf=2, W=45, D=18, roomW=4.5, corr=2, nexp=3.5, wall=7, target=-100)
out["das"] = {
    "fspl_1m": [{"f_mhz": f, "db": float(20 * mp.log10(4 * mp.pi * mp.mpf(f) * mp.mpf('1e6') / C))} for f in (100, 700, 850, 1800, 2100, 2600, 3500, 5000)],
    "cable_per_100m": [{"a900": a, "f_mhz": f, "db": float(mp.mpf(a) * mp.sqrt(mp.mpf(f) / 900))} for a, f in ((4.0, 1800), (7.2, 700), (2.2, 3500), (2.9, 900), (4.0, 100))],
    "splitter": [{"n": n, "db": das_split_db(n)} for n in (1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64)],
    "cases": das_cases,
    "reach": [{"eirp": e, "params": {k: DAS_DEF[k] for k in ('fMHz', 'rb', 'target', 'nexp')} | ov,
               "d_m": float(mp.mpf(10) ** ((mp.mpf(e) - mp.mpf(db(12 * (ov.get('rb', DAS_DEF['rb'])))) - ov.get('target', DAS_DEF['target'])
                                            - (20 * mp.log10(ov.get('fMHz', DAS_DEF['fMHz'])) - mp.mpf('27.55')))
                                           / (10 * ov.get('nexp', DAS_DEF['nexp']))))}
              for e, ov in ((19, {}), (25, {'nexp': 2.5}), (30, {'fMHz': 2600, 'rb': 100, 'target': -100}), (12, {'nexp': 4.0, 'target': -90}))],
}

# =====================================================================================================================
# lab-dt: drive test
# =====================================================================================================================
def dt_pathloss(d_m, f_mhz, hb):
    R = max(d_m, 35) / 1000
    return 40 * (1 - 4e-3 * hb) * lg(R) - 18 * lg(hb) + 21 * lg(f_mhz) + 80
RB_TABLE = [(6, 1.4), (15, 3), (25, 5), (50, 10), (75, 15), (100, 20)]
def smoothstep(u): return u * u * (3 - 2 * u)
def dt_quality(r, s, load, own, nf, rise):
    N = mp.mpf(10) ** (mp.mpf(-174 + db(15000) + nf + rise) / 10)
    w = [mp.mpf(10) ** (mp.mpf(v) / 10) for v in r]
    intf = sum(w[i] * mp.mpf(load) / 100 for i in range(len(w)) if i != s)
    rssi = sum(w[i] * (2 + 10 * (mp.mpf(own if i == s else load) / 100)) for i in range(len(w))) + 12 * N
    return dict(sinr=float(10 * mp.log10(w[s] / (intf + N))), rsrq=float(10 * mp.log10(w[s] / rssi)), rssiRE=float(10 * mp.log10(rssi / 12)))
out["dt"] = {
    "pathloss": [{"d_m": d, "f_mhz": f, "hb": h, "db": dt_pathloss(d, f, h)}
                 for d, f, h in ((10, 1800, 15), (35, 1800, 15), (36, 1800, 15), (100, 700, 30), (500, 2600, 10), (1000, 1800, 15),
                                 (1000, 2000, 15), (2500, 850, 25), (5000, 2100, 40), (200, 1800, 5))],
    "anchor_2ghz_15m": {"intercept_db": dt_pathloss(1000, 2000, 15), "slope_db_per_decade": 40 * (1 - 4e-3 * 15)},
    "noise_per_re": [{"nf": nf, "rise": rise, "dbm": KT_DBM_HZ + db(15000) + nf + rise} for nf, rise in ((7, 0), (5, 3), (9, 6))],
    "tput": [{"rb": rb, "bw_mhz": bw, "sinr_db": s, "mbps": bw * 0.75 * min(5.55, math.log2(1 + 10 ** (s / 10)))}
             for rb, bw in RB_TABLE for s in (-10, 0, 5, 10, 15, 17, 25, 40)],
    "rb_occupancy": [{"rb": rb, "bw_mhz": bw, "occupied_fraction": rb * 0.18 / bw} for rb, bw in RB_TABLE],
    "hole": [{"hole": h, "isd": isd, "d_over_r": q, "db": h * smoothstep(1 - q) if q < 1 else 0.0}
             for h, isd in ((22, 1000), (30, 500)) for q in (0, 0.1, 0.25, 0.5, 0.75, 0.9, 1.0, 1.4)],
    "quality": [dict(r=r, s=s, load=l, own=o, nf=nf, rise=rise, **dt_quality(r, s, l, o, nf, rise))
                for r, s, l, o, nf, rise in (([-80, -95, -102, -110], 0, 50, 50, 7, 0), ([-80, -95, -102, -110], 1, 80, 30, 7, 3),
                                             ([-70, -72, -90], 0, 100, 100, 9, 0), ([-100, -101, -105, -109, -118], 2, 20, 70, 5, 6),
                                             ([-95], 0, 50, 50, 7, 0), ([-60, -120], 0, 0, 0, 7, 0))],
}

# =====================================================================================================================
# lab-tna: telecom network architecture
# =====================================================================================================================
TNA_PRE = {'4g': dict(proc=2.5, ran=0.4, gw=2), '5g': dict(proc=1.5, ran=0.3, gw=1)}
def tna_latency(gen, edge, scs, bler, kmBh, kmCore, kmSrv, aggHops):
    ms_km = Fraction(5, 1000)                                    # 5 microseconds per km, in ms
    G = TNA_PRE[gen]
    slot = Fraction(1) if gen == '4g' else Fraction(15, scs)     # ms: the LTE subframe, or the NR slot 1 ms x 15/SCS
    air = Fraction(3, 2) * slot + Fraction(G['proc']).limit_denominator(100) + Fraction(bler, 100) * 8 * slot
    coreKm = 0 if edge else kmCore; srvKm = min(kmSrv, 20) if edge else kmSrv
    parts = [air, Fraction(G['ran']).limit_denominator(100), kmBh * ms_km + aggHops * Fraction(5, 100),
             coreKm * ms_km + (0 if edge else 3 * Fraction(5, 100)), G['gw'] * Fraction(1, 4), srvKm * ms_km + 2 * Fraction(1, 10)]
    one = sum(parts)
    return dict(parts=[float(x) for x in parts], one=float(one), rtt=float(2 * one + Fraction(1, 2)), slot=float(slot), air=float(air),
                path_km=kmBh + coreKm + srvKm)
tna_lat = []
for gen, scss in (('4g', (15,)), ('5g', (15, 30, 60, 120))):
    for edge in (False, True):
        for scs in scss:
            for bler in (0, 10, 30):
                for kmBh, kmCore, kmSrv, agg in ((12, 80, 600, 2), (3, 20, 50, 1), (40, 400, 4000, 4)):
                    tna_lat.append(dict(gen=gen, edge=edge, scs=scs, bler=bler, kmBh=kmBh, kmCore=kmCore, kmSrv=kmSrv, aggHops=agg,
                                        **tna_latency(gen, edge, scs, bler, kmBh, kmCore, kmSrv, agg)))
rng = random.Random(20261224)
def tna_capacity(bw, se, dl, sec, act, bh, sites, core, transit):
    F = Fraction
    cell = F(bw) * F(se).limit_denominator(1000) * F(dl) / 100; users = sites * sec * act
    hops = [cell / act, F(bh) / (sec * act), F(core) * 1000 / users, F(transit) * 1000 / users]
    bi = min(range(4), key=lambda i: (hops[i], i))   # first minimum, as a stable argmin
    return dict(cell=float(cell), users=users, hops=[float(h) for h in hops], rate=float(hops[bi]), bn=bi,
                bhNeed=float(sec * cell), coreNeed=float(sites * sec * cell / 1000), siteLoad=float(sec * cell))
tna_cap = []
for _ in range(40):
    c = dict(bw=rng.choice((5, 10, 20, 40, 100)), se=rng.choice((2.2, 3.5, 5.0, 7.8)), dl=rng.choice((50, 75, 100)), sec=rng.choice((1, 3, 6)),
             act=rng.choice((1, 5, 10, 20, 40)), bh=rng.choice((100, 500, 1000, 5000, 10000)), sites=rng.choice((1, 10, 50, 200)),
             core=rng.choice((10, 50, 100, 400)), transit=rng.choice((10, 50, 100, 400)))
    tna_cap.append(dict(**c, **tna_capacity(**c)))
out["tna"] = {"latency": tna_lat, "capacity": tna_cap,
              "fibre_us_per_km_for_group_index_1468": float(mp.mpf('1.468') / C * mp.mpf('1e9')),   # microseconds per km
              "nr_numerology": [{"scs_khz": 15 * 2 ** mu, "slot_ms": 1 / 2 ** mu} for mu in range(0, 4)]}

# =====================================================================================================================
# lab-bh: backhaul ring (networkx)
# =====================================================================================================================
BH_SITES = [('S1', 1, 1), ('S2', 1, 1), ('S3', 2, 1.5), ('S4', 2, 1), ('S5', 3, 0.5), ('S6', 4, 1), ('S7', 4, 1.5)]
RING = ['C', 'H1', 'H2', 'H3', 'H4']
def bh_graph():
    G = nx.Graph()
    for k in range(5): G.add_edge(RING[k], RING[(k + 1) % 5], link='r%d' % k)
    for i, (s, pos, w) in enumerate(BH_SITES): G.add_edge(s, 'H%d' % pos, link='t%d' % (i + 1))
    return G
def bh_route(p, fail):
    G0 = bh_graph(); G = G0.copy()
    if fail.startswith('r') or fail.startswith('t'):
        G.remove_edges_from([(u, v) for u, v, d in G0.edges(data=True) if d['link'] == fail])
    elif fail.startswith('h'):
        G.remove_node('H' + fail[1])
    sites = []
    for i, (s, pos, w) in enumerate(BH_SITES):
        dem = p['dem'] * w * p['grow']
        primary = nx.shortest_path(G0, s, 'C')            # fewest hops in the intact network; a 5-node ring has no ties
        alive = lambda path: all(G.has_node(n) for n in path) and all(G.has_edge(a, b) for a, b in zip(path, path[1:]))
        path = None
        if alive(primary): path = primary
        elif p['prot'] and s in G and 'C' in G and nx.has_path(G, s, 'C'): path = nx.shortest_path(G, s, 'C')
        links = sorted(G0[a][b]['link'] for a, b in zip(path, path[1:])) if path else None
        sites.append(dict(id=s, d=dem, links=links, isolated=path is None, hops=(len(path) - 1) if path else None))
    caps = {('r%d' % k): p['capR'] for k in range(5)} | {('t%d' % (i + 1)): p['capT'] for i in range(7)}
    load = {k: 0.0 for k in caps}
    for st in sites:
        for l in (st['links'] or []): load[l] += st['d']
    scale = {k: (caps[k] / load[k] if load[k] > caps[k] else 1.0) for k in caps}
    for st in sites: st['carried'] = st['d'] * min(scale[l] for l in st['links']) if st['links'] else 0.0
    return dict(sites=sites, load=load, scale=scale)
def bh_unavail(A, B, f, FM, kmR, kmT, ueq):
    U1 = lambda km: min(1.0, float(mp.mpf('6e-7') * A * B * f * mp.mpf(km) ** 3 * mp.mpf(10) ** (-mp.mpf(FM) / 10)) + ueq * 1e-6)
    Ur, Ut = U1(kmR), U1(kmT)
    G0 = bh_graph(); ring = nx.Graph(); ring.add_edges_from((RING[k], RING[(k + 1) % 5]) for k in range(5))
    sites = []
    for s, pos, w in BH_SITES:
        lens = sorted(len(pth) - 1 for pth in nx.all_simple_paths(ring, 'H%d' % pos, 'C'))     # the two ways round the ring
        nP, nA = lens
        uP, uA = nP * Ur, nA * Ur
        u0 = Ut + uP; u1 = Ut + min(1.0, uP * uA)
        sites.append(dict(id=s, nP=nP, nA=nA, u0=u0, u1=u1, a0=100 * (1 - u0), a1=100 * (1 - u1), m0=u0 * 525960, m1=u1 * 525960))
    return dict(Ur=Ur, Ut=Ut, sites=sites)
BH_FAILS = ['none'] + ['r%d' % k for k in range(5)] + ['h%d' % k for k in range(1, 5)] + ['t%d' % k for k in range(1, 8)]
bh_cases = []
for dem, grow, capR, capT in ((60, 1, 500, 200), (300, 1.5, 600, 250)):
    for prot in (True, False):
        for fail in BH_FAILS:
            p = dict(dem=dem, grow=grow, capR=capR, capT=capT, prot=prot)
            bh_cases.append(dict(params=p, fail=fail, **bh_route(p, fail)))
out["bh"] = {"cases": bh_cases,
             "availability": [dict(A=A, B=B, f=f, FM=FM, kmR=kR, kmT=kT, ueq=ueq, **bh_unavail(A, B, f, FM, kR, kT, ueq))
                              for A, B, f, FM, kR, kT, ueq in ((1, 0.25, 18, 35, 6, 3, 20), (4, 0.5, 7, 30, 12, 5, 0), (0.25, 0.125, 38, 40, 2, 1, 50),
                                                              (1, 0.25, 18, 20, 20, 10, 20), (1, 0.25, 6, 45, 8, 4, 5))],
             "minutes_per_year": 365.25 * 24 * 60}

# =====================================================================================================================
# lab-dc: leaf-spine data centre
# =====================================================================================================================
def collide_exact(n, m):
    if m <= 0 or n > m: return 1.0
    return float(1 - Fraction(math.perm(m, n), m ** n))      # birthday problem by exact integer counting
def dc_maxflow(nLeaf, down, uplG, live):
    G = nx.DiGraph(); half = nLeaf // 2
    for i in range(half): G.add_edge('S', 'L%d' % i, capacity=down)
    for j in range(half, nLeaf): G.add_edge('L%d' % j, 'T', capacity=down)
    for i in range(nLeaf):
        for s in range(live):
            G.add_edge('L%d' % i, 'P%d' % s, capacity=uplG); G.add_edge('P%d' % s, 'L%d' % i, capacity=uplG)
    return nx.maximum_flow_value(G, 'S', 'T')
def dc_calc(p):
    F = Fraction
    servers = p['nLeaf'] * p['srv']; down = p['srv'] * p['nic']; upI = p['upl'] * p['uplG']
    live = max(0, p['upl'] - p['fail']); up = live * p['uplG']
    offered = F(down * p['load'] * p['leave'], 10000)
    r = dict(servers=servers, down=down, upI=upI, up=up, live=live, ovsI=float(F(down, upI)), ovs=(float(F(down, up)) if live else None),
             offered=float(offered), utilI=float(offered / upI), util=(float(offered / up) if live else None),
             perSrv=(min(p['nic'], float(F(up, p['srv']))) if live else 0), fabLinks=p['nLeaf'] * p['upl'], srvLinks=servers,
             modules=2 * (p['nLeaf'] * p['upl'] + servers), t2=p['rad'] * p['rad'] / 2, t3=p['rad'] ** 3 / 4,
             ext=float(F(servers * p['nic'] * p['load'] * p['ext'], 10000)), bord=p['bl'] * p['blG'],
             collide=collide_exact(p['flows'], live))
    r['bUtil'] = r['ext'] / r['bord']
    r['bis_formula'] = float(F(p['nLeaf'], 2) * min(down, up) / 1000)
    return r
DC_DEF = dict(nLeaf=16, srv=48, nic=25, upl=4, uplG=100, rad=32, fail=0, load=40, leave=70, ext=10, flows=4, bl=8, blG=100, dServ=3, dFab=60)
dc_cases = []
for ov in ({}, dict(upl=8, srv=32), dict(nic=100, srv=16, uplG=400, load=60, leave=90, bl=16), dict(fail=2), dict(fail=4), dict(nLeaf=40, rad=32),
            dict(ext=50, bl=2), dict(nLeaf=7), dict(flows=8, upl=8), dict(nLeaf=2, upl=1, flows=1), dict(nLeaf=64, srv=24, nic=10, upl=6, uplG=40, rad=64)):
    p = dict(DC_DEF); p.update(ov); r = dc_calc(p)
    if p['nLeaf'] % 2 == 0 and r['live'] > 0:
        r['bis_maxflow'] = dc_maxflow(p['nLeaf'], p['srv'] * p['nic'], p['uplG'], r['live']) / 1000
    dc_cases.append(dict(params=p, **r))
out["dc"] = {"cases": dc_cases,
             "collide": [{"n": n, "m": m, "p": collide_exact(n, m)} for m in (1, 2, 3, 4, 6, 8, 12, 16, 32, 64) for n in (1, 2, 3, 4, 8, 12, 20)],
             "maxflow_sweep": [{"nLeaf": nl, "down": dn, "uplG": ug, "live": lv, "tbps": dc_maxflow(nl, dn, ug, lv) / 1000}
                               for nl in (2, 4, 8, 16, 32, 64) for dn, ug, lv in ((1200, 100, 4), (800, 400, 4), (400, 100, 8), (2400, 100, 2))],
             "fat_tree_hosts": [{"k": k, "hosts": k ** 3 // 4} for k in (4, 8, 16, 32, 48, 64, 128)]}

# =====================================================================================================================
# lab-sa: spectrum analyzer
# =====================================================================================================================
enbw = mp.sqrt(mp.pi / (4 * mp.log(2)))     # equivalent noise bandwidth / 3 dB bandwidth of a Gaussian filter, closed form
enbw_num = mp.quad(lambda x: mp.exp(-4 * mp.log(2) * x ** 2), [-mp.inf, 0, mp.inf])   # the same, by integrating |H(f)|^2 directly
# Mean of a log-detected exponentially distributed power (Rayleigh noise envelope): E[10 log10 X] - 10 log10 E[X]
bias_num = mp.quad(lambda x: 10 * mp.log10(x) * mp.exp(-x), [0, 1, mp.inf])
def poly_intermod(L1, L2, toi_dbm, R=50.0):
    """Two tones through y = x + a3 x^3, with a3 set so that the third-order intercept is toi_dbm; levels by FFT (dBm into R ohm)."""
    N = 4096; A = lambda dbm_: math.sqrt(2 * R * 1e-3 * 10 ** (dbm_ / 10))
    A1, A2 = A(L1), A(L2); aip3 = A(toi_dbm); a3 = -4 / (3 * aip3 ** 2)
    n = np.arange(N); x = A1 * np.cos(2 * np.pi * 100 * n / N) + A2 * np.cos(2 * np.pi * 110 * n / N)
    Y = np.abs(np.fft.rfft(x + a3 * x ** 3)) * 2 / N
    lev = lambda b: 10 * math.log10(Y[b] ** 2 / (2 * R) / 1e-3)
    return dict(L1=L1, L2=L2, toi=toi_dbm, im3_low=lev(90), im3_high=lev(120))
def poly_harmonic(L, shi_dbm, R=50.0):
    """One tone through y = x + a2 x^2, a2 set so the second-harmonic intercept is shi_dbm; level of the 2nd harmonic by FFT."""
    N = 4096; A = lambda dbm_: math.sqrt(2 * R * 1e-3 * 10 ** (dbm_ / 10))
    A1 = A(L); a2 = 2 / A(shi_dbm)
    n = np.arange(N); x = A1 * np.cos(2 * np.pi * 100 * n / N)
    Y = np.abs(np.fft.rfft(x + a2 * x ** 2)) * 2 / N
    return dict(L=L, shi=shi_dbm, h2=10 * math.log10(Y[200] ** 2 / (2 * R) / 1e-3))
out["sa"] = {
    "enbw_ratio_closed_form": float(enbw), "enbw_ratio_numeric": float(enbw_num),
    "log_detector_bias_db": float(bias_num), "log_detector_bias_closed_form_db": float(-mp.euler * 10 / mp.log(10)),
    "intermod": [poly_intermod(a, b, 15) for a, b in ((-30, -33), (-40, -40), (-35, -25), (-20, -20), (-50, -45), (-50, -53), (-53, -50), (-30, -30))] +
                [poly_intermod(a, b, 25) for a, b in ((-10, -10), (0, 0), (-5, -5))],
    "harmonic": [poly_harmonic(l, 40) for l in (-62, -40, -30, -20, -10, 0)] + [poly_harmonic(l, 30) for l in (-35, -15)],
}

# =====================================================================================================================
# spec-wl: Wi-Fi, Bluetooth, Zigbee and LoRa link
# =====================================================================================================================
def lora_exact(sf, bw_khz, pl):
    """LoRa time on air from the Semtech SX127x formulas, explicit header, CRC on, coding rate 4/5, 8-symbol preamble, exact arithmetic."""
    F = Fraction; Tsym = F(2 ** sf) / (bw_khz * 1000); de = 1 if Tsym > F(16, 1000) else 0
    n_pay = 8 + max(math.ceil(F(8 * pl - 4 * sf + 28 + 16 - 20 * 0, 4 * (sf - 2 * de))) * (1 + 4), 0)
    toa = (F(49, 4) + n_pay) * Tsym      # 12.25 = 8 preamble symbols + 4.25 sync symbols
    rb = sf * F(4, 5) / Tsym
    return dict(sf=sf, bw=bw_khz, pl=pl, Tsym=float(Tsym), de=de, np=n_pay, toa=float(toa), rb=float(rb))
def wl_lora_life(batt_mah, itx_ma, toa_s, every_min, isl_ua, iovh_ua):
    ev = every_min * 60
    ia = Fraction(itx_ma) / 1000 * Fraction(toa_s).limit_denominator(10 ** 12) / ev + Fraction(isl_ua + iovh_ua) / 10 ** 6
    return dict(iavg_ma=float(ia * 1000), life_years=float(Fraction(batt_mah) / 1000 / ia / 24 / 365))
lora_rows = [lora_exact(sf, bw, pl) for sf in range(7, 13) for bw in (125, 250, 500) for pl in (1, 10, 20, 51, 115, 222)]
wl_def = dict(tech='lora', f=868, tx=14, gt=2, gr=3, loss=1, n=3.5, wall=0, wallLoss=5, shadow=10, d=600, m=0, sf=7, bw=125, nf=6, pl=20,
              duty=1, itx=44, isl=2, iovh=10, batt=2400, every=10)
wl_calc = []
for ov in ({}, dict(m=2, sf=9, pl=51), dict(m=5, bw=250, every=15, duty=0.1), dict(sf=12, m=5, pl=222, every=60, batt=1000), dict(sf=10, m=3, bw=500, pl=10, every=5, itx=120)):
    p = dict(wl_def); p.update(ov)
    # the sheet's mode index m picks the spreading factor: m = 0 is SF7 ... m = 5 is SF12
    sf = 7 + p['m']; L = lora_exact(sf, p['bw'], p['pl']); dc = p['duty'] / 100
    life = wl_lora_life(p['batt'], p['itx'], L['toa'], p['every'], p['isl'], p['iovh'])
    wl_calc.append(dict(params=p, sf=sf, toa=L['toa'], minGap=L['toa'] / dc - L['toa'], perDay=86400 * dc / L['toa'], **life))
out["wl"] = {
    "free_space": [{"f_mhz": f, "d_m": d, "db": float(20 * mp.log10(4 * mp.pi * mp.mpf(d) * mp.mpf(f) * mp.mpf('1e6') / C))}
                   for f in (433, 868, 2437, 2440, 5180) for d in (1, 5, 30, 200, 2000)],
    "lora": lora_rows, "lora_calc": wl_calc,
    "sensitivity_noise_floor_dbm": [{"bw_khz": bw, "dbm": KT_DBM_HZ + db(bw * 1000)} for bw in (125, 250, 500)],
}

# =====================================================================================================================
# spec-ip: OSPF shortest paths (networkx)
# =====================================================================================================================
IP_LINKS = [(0, 1, 10000), (1, 2, 10000), (2, 3, 10000), (3, 6, 10000), (0, 4, 1000), (4, 6, 1000), (0, 5, 100), (5, 6, 100), (2, 4, 1000), (4, 5, 1000)]
def ip_graph(ref, down):
    G = nx.Graph(); G.add_nodes_from(range(7))
    for i, (u, v, bw) in enumerate(IP_LINKS):
        if i not in down: G.add_edge(u, v, weight=max(1, ref // bw), link=i, bw=bw)
    return G
def ip_routes(ref, down):
    G = ip_graph(ref, down); rows = {}
    for s in range(7):
        dist = nx.single_source_dijkstra_path_length(G, s, weight='weight')
        for t in range(7):
            if t == s: continue
            if t not in dist: rows['%d>%d' % (s, t)] = None; continue
            paths = sorted([G[a][b]['link'] for a, b in zip(pth, pth[1:])] for pth in nx.all_shortest_paths(G, s, t, weight='weight'))
            rows['%d>%d' % (s, t)] = dict(cost=dist[t], paths=paths)
    return rows
def ip_widest(down):
    G = ip_graph(100, down); rows = {}
    for s in range(7):
        for t in range(7):
            if s == t: continue
            best = 0
            for pth in nx.all_simple_paths(G, s, t):
                best = max(best, min(G[a][b]['bw'] for a, b in zip(pth, pth[1:])))
            rows['%d>%d' % (s, t)] = best
    return rows
rng2 = random.Random(36)
fail_sets = [[]] + [[i] for i in range(10)] + [sorted(rng2.sample(range(10), 2)) for _ in range(10)] + [[0, 4, 6]]
out["ip"] = {"links": IP_LINKS,
             "cost": [{"bw": bw, "ref": ref, "cost": max(1, ref // bw)} for bw in (1, 10, 100, 155, 1000, 2500, 10000, 40000, 100000) for ref in (100, 1000, 10000, 100000)],
             "routes": [dict(down=f, ref=ref, rows=ip_routes(ref, f)) for f in fail_sets for ref in (100, 1000, 10000, 100000)],
             "widest": [dict(down=f, rows=ip_widest(f)) for f in fail_sets]}

# =====================================================================================================================
# spec-sec: brute force, entropy and Diffie-Hellman
# =====================================================================================================================
rng3 = random.Random(2048)
def primes_upto(n): return [int(q) for q in sympy.primerange(2, n + 1)]
dh_in = [(23, 5, 6, 15), (11, 2, 3, 7), (101, 10, 7, 13), (53, 2, 20, 31), (997, 7, 123, 456), (7919, 7, 1000, 2000), (104729, 12, 4321, 9876),
         (999983, 5, 99999, 123456), (999983, 2, 999982, 1), (23, 22, 3, 5), (101, 1, 3, 4), (101, 100, 2, 3), (25, 7, 3, 4), (91, 2, 5, 6),
         (999981, 2, 17, 19), (13, 3, 4, 5), (97, 5, 96, 95)]
def dh_ref(p, g, a, b):
    d = dict(p=p, g=g, a=a, b=b, pr=bool(sympy.isprime(p)))
    if d['pr'] and g < p and a < p and b < p:
        A, B = pow(g, a, p), pow(g, b, p); od = int(sympy.n_order(g, p)) if g % p else None
        x = int(sympy.discrete_log(p, A, g)); d.update(A=A, B=B, Ka=pow(B, a, p), Kb=pow(A, b, p), ord=od, eve=(od if x == 0 else x))
    return d
key_cases = []
for bits, rate in ((56, 1e12), (112, 1e12), (128, 1e12), (192, 1e9), (256, 1e15), (40, 1e6), (64, 1e10), (128, 1e18)):
    secs = Fraction(2 ** (bits - 1)) / Fraction(rate)
    key_cases.append(dict(bits=bits, rate=rate, secs=float(secs), log10_secs=float(mp.log10(mp.mpf(2) ** (bits - 1) / mp.mpf(rate))),
                          years=float(secs / Fraction(86400 * 36525, 100))))
out["sec"] = {
    "primes_to_5000": primes_upto(5000),
    "prime_probes": [{"n": n, "prime": bool(sympy.isprime(n))} for n in (1, 2, 3, 4, 9, 25, 91, 561, 999983, 999979, 999981, 999961, 997, 7919, 104729, 104730, 65537, 65539, 999999, 3 * 5 * 7 * 11 * 13 * 17)],
    "powmod": [dict(b=(bb := rng3.randrange(1, p)), e=(ee := rng3.randrange(1, p)), m=p, r=pow(bb, ee, p)) for p in (23, 101, 997, 7919, 104729, 999983, 999979, 65537) for _ in range(25)],
    "dh": [dh_ref(*c) for c in dh_in],
    "key": key_cases,
    "password": [{"len": l, "cs": c, "bits": l * math.log2(c)} for l, c in ((6, 10), (8, 26), (10, 94), (12, 62), (16, 94), (4, 52), (20, 10))],
    "nist_sp800_57_strength_rows": "not checked here: the table in the app is a lookup of published values; no network access to NIST from this environment",
}

with open('validation/reference_cases/simulator-reference.json', 'w') as fh:
    json.dump(out, fh, separators=(',', ':'))
print('wrote validation/reference_cases/simulator-reference.json')
