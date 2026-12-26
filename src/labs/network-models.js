// Engineering Lab models: telecom architecture, backhaul, data centre, TV broadcast, spectrum analyser, 5G latency
// Recovered from CommsLab v34 (main script lines 23815-25543).
import { DB, LU, UNDB, lgx } from './lab-models.js';
import { _createForOfIteratorHelper, _objectSpread, _toConsumableArray } from '../core/helpers.js';
import { erfc } from '../engine/digital.js';

export var l2f = function l2f(x) {
  var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
  return Number.isFinite(x) ? (+x).toFixed(d) : 'n/a';
};
// erf from the engine's erfc (about 1e-15 relative; P1-4e). v34 used the Abramowitz and Stegun 7.1.26 fit, good to 1.5e-7 only.
export var erfx = function erfx(x) {
  var e = erfc(Math.abs(x));
  return x < 0 ? e - 1 : 1 - e;
};
export var lgm = function lgm(x, lo, hi) {
  return Math.min(hi, Math.max(lo, x));
};
export var TNA = {
  MS_KM: 0.005,
  PRE: {
    '4g': {
      name: '4G LTE with EPC',
      bw: 20,
      se: 2.2,
      dl: 100,
      scs: 15,
      proc: 2.5,
      ran: 0.4,
      gw: 2
    },
    '5g': {
      name: '5G NR with 5GC',
      bw: 100,
      se: 7.8,
      dl: 75,
      scs: 30,
      proc: 1.5,
      ran: 0.3,
      gw: 1
    }
  },
  DEF: {
    gen: '5g',
    edge: false,
    bw: 100,
    se: 7.8,
    dl: 75,
    scs: 30,
    bler: 10,
    sec: 3,
    act: 10,
    bh: 1000,
    sites: 50,
    core: 100,
    transit: 100,
    kmBh: 12,
    kmCore: 80,
    kmSrv: 600,
    aggHops: 2
  },
  latency: function latency(p) {
    var G = TNA.PRE[p.gen],
      km = TNA.MS_KM,
      slot = p.gen === '4g' ? 1 : 1 / (p.scs / 15);
    var air = 1.5 * slot + G.proc + p.bler / 100 * 8 * slot;
    var coreKm = p.edge ? 0 : p.kmCore,
      srvKm = p.edge ? Math.min(p.kmSrv, 20) : p.kmSrv;
    var a = [['Radio interface', air], ['RAN node', G.ran], ['Backhaul', p.kmBh * km + p.aggHops * 0.05], ['Transport to core', coreKm * km + (p.edge ? 0 : 3 * 0.05)], ['Core gateways', G.gw * 0.25], ['Internet to server', srvKm * km + 2 * 0.1]];
    var one = a.reduce(function (s, x) {
      return s + x[1];
    }, 0);
    return {
      parts: a,
      one: one,
      rtt: 2 * one + 0.5,
      slot: slot,
      air: air
    };
  },
  capacity: function capacity(p) {
    var cell = p.bw * p.se * p.dl / 100,
      users = p.sites * p.sec * p.act;
    var hops = [['Radio sector', cell / p.act], ['Backhaul link', p.bh / (p.sec * p.act)], ['Core gateway', p.core * 1000 / users], ['Internet transit', p.transit * 1000 / users]];
    var bi = 0;
    hops.forEach(function (h, i) {
      if (h[1] < hops[bi][1]) bi = i;
    });
    return {
      cell: cell,
      users: users,
      hops: hops,
      rate: hops[bi][1],
      bn: bi,
      bhNeed: p.sec * cell,
      coreNeed: p.sites * p.sec * cell / 1000,
      siteLoad: p.sec * cell
    };
  },
  calc: function calc(p) {
    var L = TNA.latency(p),
      C = TNA.capacity(p),
      w = [];
    if (p.gen === '4g' && p.bw > 20) w.push('One LTE carrier is at most 20 MHz. ' + p.bw + ' MHz assumes carrier aggregation.');
    if (C.bn !== 0) w.push('The ' + C.hops[C.bn][0].toLowerCase() + ' limits the user rate, not the radio. More spectrum or more antennas will not help until it is upgraded.');
    if (C.bhNeed > p.bh) w.push('The backhaul link (' + p.bh + ' Mbit/s) is smaller than the ' + p.sec + ' sectors can fill (' + l2f(C.bhNeed, 0) + ' Mbit/s).');
    return _objectSpread(_objectSpread(_objectSpread({}, L), C), {}, {
      warn: w
    });
  },
  compare: function compare(p) {
    var P = TNA.PRE,
      mk = function mk(g, edge) {
        var q = _objectSpread(_objectSpread({}, p), {}, {
          gen: g,
          edge: edge,
          bw: P[g].bw,
          se: P[g].se,
          dl: P[g].dl,
          scs: P[g].scs
        });
        return _objectSpread(_objectSpread({}, TNA.latency(q)), TNA.capacity(q));
      };
    return [['4G / EPC', mk('4g', false)], ['5G / 5GC', mk('5g', false)], ['5G with edge UPF', mk('5g', true)]];
  }
};
TNA.SCEN = [{
  name: '5G cell over a 1 Gbit/s backhaul (default)',
  p: {}
}, {
  name: '4G network, radio-limited',
  p: {
    gen: '4g',
    edge: false,
    bw: 20,
    se: 2.2,
    dl: 100,
    scs: 15,
    bh: 1000
  }
}, {
  name: '5G with the backhaul upgraded to 10 Gbit/s',
  p: {
    bh: 10000
  }
}, {
  name: '5G with an edge UPF for low latency',
  p: {
    edge: true
  }
}, {
  name: 'Core gateway too small for 5G traffic',
  p: {
    core: 20,
    bh: 10000
  }
}, {
  name: 'Wide 5G at 30 kHz versus 120 kHz subcarrier spacing',
  p: {
    scs: 120,
    bh: 10000
  }
}];
export var BHN = {
  RING: ['C', 'H1', 'H2', 'H3', 'H4'],
  SITES: [['S1', 1, 1], ['S2', 1, 1], ['S3', 2, 1.5], ['S4', 2, 1], ['S5', 3, 0.5], ['S6', 4, 1], ['S7', 4, 1.5]],
  FAIL: [['none', 'No failure'], ['r0', 'Ring link C-H1'], ['r1', 'Ring link H1-H2'], ['r2', 'Ring link H2-H3'], ['r3', 'Ring link H3-H4'], ['r4', 'Ring link H4-C'], ['h1', 'Hub H1 down'], ['h2', 'Hub H2 down'], ['h3', 'Hub H3 down'], ['h4', 'Hub H4 down'], ['t1', 'Tail link S1-H1'], ['t3', 'Tail link S3-H2'], ['t6', 'Tail link S6-H4']],
  DEF: {
    dem: 60,
    grow: 1,
    capR: 500,
    capT: 200,
    prot: true,
    fail: 'none',
    f: 18,
    FM: 35,
    A: 1,
    B: 0.25,
    kmR: 6,
    kmT: 3,
    ueq: 20
  },
  paths: function paths(pos) {
    var a = {
        links: [],
        hubs: []
      },
      b = {
        links: [],
        hubs: []
      };
    for (var k = pos - 1; k >= 0; k--) {
      a.links.push('r' + k);
      if (k >= 1) a.hubs.push(k);
    }
    for (var _k4 = pos; _k4 <= 4; _k4++) {
      b.links.push('r' + _k4);
      if (_k4 <= 3) b.hubs.push(_k4 + 1);
    }
    a.hubs = a.hubs.slice(0, Math.max(0, a.links.length - 1));
    b.hubs = b.hubs.slice(0, Math.max(0, b.links.length - 1));
    return a.links.length <= b.links.length ? {
      pri: a,
      alt: b
    } : {
      pri: b,
      alt: a
    };
  },
  route: function route(p, fail) {
    var B = BHN,
      deadL = new Set(),
      deadH = new Set();
    if (/^r\d$/.test(fail)) deadL.add(fail);else if (/^t\d$/.test(fail)) deadL.add(fail);else if (/^h\d$/.test(fail)) deadH.add(+fail[1]);
    var ok = function ok(pa) {
        return pa.links.every(function (l) {
          return !deadL.has(l);
        }) && pa.hubs.every(function (h) {
          return !deadH.has(h);
        });
      },
      adj = function adj(pos) {
        return ['r' + (pos - 1), 'r' + pos];
      };
    var links = {};
    for (var k = 0; k < 5; k++) links['r' + k] = {
      id: 'r' + k,
      cap: p.capR,
      load: 0,
      ring: true,
      dead: deadL.has('r' + k) || deadH.has(k) || deadH.has((k + 1) % 5)
    };
    B.SITES.forEach(function (s, i) {
      links['t' + (i + 1)] = {
        id: 't' + (i + 1),
        cap: p.capT,
        load: 0,
        ring: false,
        dead: deadL.has('t' + (i + 1)) || deadH.has(s[1])
      };
    });
    var sites = B.SITES.map(function (s, i) {
      var id = s[0],
        pos = s[1],
        d = p.dem * s[2] * p.grow,
        tail = 't' + (i + 1),
        P = B.paths(pos);
      var path = null,
        alt = false;
      if (!deadH.has(pos) && !deadL.has(tail)) {
        if (ok(P.pri)) path = P.pri.links;else if (p.prot && ok(P.alt)) {
          path = P.alt.links;
          alt = true;
        }
      }
      return {
        id: id,
        hub: 'H' + pos,
        pos: pos,
        d: d,
        tail: tail,
        path: path,
        alt: alt,
        iso: !path
      };
    });
    sites.forEach(function (s) {
      if (s.path) {
        links[s.tail].load += s.d;
        s.path.forEach(function (l) {
          links[l].load += s.d;
        });
      }
    });
    Object.values(links).forEach(function (l) {
      l.util = l.load / l.cap;
      l.s = l.load > l.cap ? l.cap / l.load : 1;
    });
    sites.forEach(function (s) {
      s.carried = s.path ? s.d * Math.min.apply(Math, [links[s.tail].s].concat(_toConsumableArray(s.path.map(function (l) {
        return links[l].s;
      })))) : 0;
    });
    return {
      links: links,
      sites: sites
    };
  },
  calc: function calc(p) {
    var B = BHN,
      R = B.route(p, p.fail),
      w = [];
    var offered = R.sites.reduce(function (s, x) {
        return s + x.d;
      }, 0),
      carried = R.sites.reduce(function (s, x) {
        return s + x.carried;
      }, 0);
    var iso = R.sites.filter(function (s) {
        return s.iso;
      }),
      over = Object.values(R.links).filter(function (l) {
        return l.load > l.cap + 1e-9;
      });
    var need = 0,
      worst = 'none';
    ['none', 'r0', 'r1', 'r2', 'r3', 'r4', 'h1', 'h2', 'h3', 'h4'].forEach(function (f) {
      var X = B.route(_objectSpread(_objectSpread({}, p), {}, {
        prot: true
      }), f);
      for (var k = 0; k < 5; k++) {
        var L = X.links['r' + k].load;
        if (L > need + 1e-9) {
          need = L;
          worst = f;
        }
      }
    });
    var U1 = function U1(km) {
      return Math.min(1, 6e-7 * p.A * p.B * p.f * Math.pow(km, 3) * UNDB(-p.FM) + p.ueq * 1e-6);
    };
    var Ur = U1(p.kmR),
      Ut = U1(p.kmT);
    var av = R.sites.map(function (s) {
      var P = B.paths(s.pos),
        nP = P.pri.links.length,
        nA = P.alt.links.length,
        uP = nP * Ur,
        uA = nA * Ur;
      var u0 = Ut + uP,
        u1 = Ut + Math.min(1, uP * uA);
      return {
        id: s.id,
        u0: u0,
        u1: u1,
        a0: 100 * (1 - u0),
        a1: 100 * (1 - u1),
        m0: u0 * 525960,
        m1: u1 * 525960,
        nP: nP,
        nA: nA
      };
    });
    if (iso.length) w.push(iso.length + ' site' + (iso.length > 1 ? 's are' : ' is') + ' cut off from the core: ' + iso.map(function (s) {
      return s.id;
    }).join(', ') + '.');
    if (over.length) w.push('Overloaded: ' + over.map(function (l) {
      return l.id.toUpperCase();
    }).join(', ') + '. Traffic through those links is dropped in proportion.');
    if (!p.prot && p.fail !== 'none' && /^[rh]/.test(p.fail)) w.push('Protection is off, so sites behind the failed ring part stay down until the link is repaired.');
    if (p.capR < need - 1e-9) w.push('The ring cannot survive its worst single failure (' + B.failName(worst) + '): the busiest ring link would carry ' + l2f(need, 0) + ' Mbit/s against ' + p.capR + ' Mbit/s.');
    return {
      links: R.links,
      sites: R.sites,
      offered: offered,
      carried: carried,
      lost: offered - carried,
      iso: iso,
      over: over,
      need: need,
      worst: worst,
      av: av,
      Ur: Ur,
      Ut: Ut,
      warn: w
    };
  },
  failName: function failName(f) {
    var x = BHN.FAIL.find(function (a) {
      return a[0] === f;
    });
    return x ? x[1].toLowerCase() : f;
  }
};
BHN.SCEN = [{
  name: 'Healthy ring, light traffic (default)',
  p: {}
}, {
  name: 'Ring link C-H1 fails, protection on',
  p: {
    fail: 'r0'
  }
}, {
  name: 'Same failure, ring too small for the detour',
  p: {
    fail: 'r0',
    capR: 300,
    dem: 90
  }
}, {
  name: 'Same failure, protection off',
  p: {
    fail: 'r0',
    prot: false
  }
}, {
  name: 'Hub H2 goes down',
  p: {
    fail: 'h2'
  }
}, {
  name: '5G upgrade: traffic grows three times (ring upgraded)',
  p: {
    grow: 3,
    capR: 1500,
    capT: 600
  }
}, {
  name: 'Long hops in a rainy climate (lower margin)',
  p: {
    kmR: 12,
    kmT: 6,
    FM: 28,
    B: 0.5
  }
}];
export var DCN = {
  NIC: [10, 25, 100],
  UPL: [40, 100, 400],
  RAD: [32, 64, 128],
  OPT: {
    10: [['Passive copper cable (DAC)', 'copper', 3], ['10GBASE-SR', 'multimode OM3', 300], ['10GBASE-LR', 'single-mode', 10000]],
    25: [['Passive copper cable (DAC)', 'copper', 3], ['25GBASE-SR', 'multimode OM4', 100], ['25GBASE-LR', 'single-mode', 10000]],
    40: [['Passive copper cable (DAC)', 'copper', 3], ['40GBASE-SR4', 'multimode OM4', 150], ['40GBASE-LR4', 'single-mode', 10000]],
    100: [['Passive copper cable (DAC)', 'copper', 3], ['100GBASE-SR4', 'multimode OM4', 100], ['100GBASE-DR', 'single-mode', 500], ['100GBASE-LR4', 'single-mode', 10000], ['100GBASE-ER4', 'single-mode', 40000]],
    400: [['Passive copper cable (DAC)', 'copper', 2], ['400GBASE-SR8', 'multimode OM4', 100], ['400GBASE-DR4', 'single-mode', 500], ['400GBASE-FR4', 'single-mode', 2000], ['400GBASE-LR8', 'single-mode', 10000]]
  },
  optic: function optic(speed, m) {
    var t = DCN.OPT[speed] || [];
    var _iterator2 = _createForOfIteratorHelper(t),
      _step2;
    try {
      for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
        var o = _step2.value;
        if (m <= o[2]) return {
          name: o[0],
          medium: o[1],
          reach: o[2]
        };
      }
    } catch (err) {
      _iterator2.e(err);
    } finally {
      _iterator2.f();
    }
    return null;
  },
  DEF: {
    nLeaf: 16,
    srv: 48,
    nic: 25,
    upl: 4,
    uplG: 100,
    rad: 32,
    fail: 0,
    load: 40,
    leave: 70,
    ext: 10,
    flows: 4,
    bl: 8,
    blG: 100,
    dServ: 3,
    dFab: 60
  },
  collide: function collide(n, m) {
    if (m <= 0) return 1;
    if (n > m) return 1;
    var q = 1;
    for (var i = 0; i < n; i++) q *= (m - i) / m;
    return 1 - q;
  },
  calc: function calc(p) {
    var w = [],
      servers = p.nLeaf * p.srv,
      down = p.srv * p.nic,
      upI = p.upl * p.uplG,
      live = Math.max(0, p.upl - p.fail),
      up = live * p.uplG;
    var ovsI = down / upI,
      ovs = live > 0 ? down / up : Infinity;
    var offered = down * p.load / 100 * p.leave / 100,
      utilI = offered / upI,
      util = live > 0 ? offered / up : Infinity;
    var perSrv = live > 0 ? Math.min(p.nic, up / p.srv) : 0;
    var bis = p.nLeaf / 2 * Math.min(down, up) / 1000,
      bisI = p.nLeaf / 2 * Math.min(down, upI) / 1000;
    var spineUsed = p.nLeaf,
      maxLeaves = p.rad,
      maxServers = p.rad * p.srv;
    var fabLinks = p.nLeaf * p.upl,
      srvLinks = servers;
    var oS = DCN.optic(p.nic, p.dServ),
      oF = DCN.optic(p.uplG, p.dFab);
    var ext = servers * p.nic * p.load / 100 * p.ext / 100,
      bord = p.bl * p.blG,
      bUtil = ext / bord;
    var pc = DCN.collide(p.flows, live);
    if (p.nLeaf > p.rad) w.push('Each spine needs one port per leaf: ' + p.nLeaf + ' leaves do not fit a ' + p.rad + '-port spine. Use a bigger spine or fewer leaves.');
    if (p.fail >= p.upl) w.push('Every spine has failed: the racks are isolated from each other.');else if (p.fail > 0) w.push(p.fail + ' of ' + p.upl + ' spines are down. Inter-rack capacity falls to ' + l2f(100 * live / p.upl, 0) + ' % and oversubscription rises to ' + l2f(ovs, 1) + ' : 1.');
    if (util > 1 && live > 0) w.push('The leaf uplinks are overloaded: offered inter-rack traffic is ' + l2f(offered, 0) + ' Gbit/s per leaf against ' + l2f(up, 0) + ' Gbit/s of uplink.');
    if (bUtil > 1) w.push('The border router links (' + l2f(bord, 0) + ' Gbit/s) cannot carry the ' + l2f(ext, 0) + ' Gbit/s that leaves the data center.');
    if (!oS) w.push('No standard server-link optic reaches ' + p.dServ + ' m.');
    if (!oF) w.push('No standard fabric optic reaches ' + p.dFab + ' m; use DWDM or a longer-reach module.');
    if (p.srv + p.upl > 64) w.push('A leaf with ' + (p.srv + p.upl) + ' ports is bigger than common switch ASICs; check the leaf model.');
    return {
      servers: servers,
      down: down,
      upI: upI,
      up: up,
      live: live,
      ovsI: ovsI,
      ovs: ovs,
      offered: offered,
      utilI: utilI,
      util: util,
      perSrv: perSrv,
      bis: bis,
      bisI: bisI,
      spineUsed: spineUsed,
      maxLeaves: maxLeaves,
      maxServers: maxServers,
      fabLinks: fabLinks,
      srvLinks: srvLinks,
      modules: 2 * (fabLinks + srvLinks),
      oS: oS,
      oF: oF,
      ext: ext,
      bord: bord,
      bUtil: bUtil,
      pc: pc,
      leafPorts: p.srv + p.upl,
      spines: p.upl,
      t2: p.rad * p.rad / 2,
      t3: Math.pow(p.rad, 3) / 4,
      warn: w
    };
  }
};
DCN.SCEN = [{
  name: '768 servers, 3 : 1 oversubscription (default)',
  p: {}
}, {
  name: 'Non-blocking fabric (1 : 1)',
  p: {
    upl: 8,
    uplG: 100,
    srv: 32,
    nic: 25
  }
}, {
  name: 'AI training pod: 100G servers, 1 : 1 fabric',
  p: {
    nic: 100,
    srv: 16,
    upl: 4,
    uplG: 400,
    nLeaf: 16,
    load: 60,
    leave: 90,
    rad: 32,
    bl: 16,
    blG: 100
  }
}, {
  name: 'Two of four spines fail',
  p: {
    fail: 2
  }
}, {
  name: 'Leaf-spine too wide for the spine radix',
  p: {
    nLeaf: 40,
    rad: 32,
    bl: 32
  }
}, {
  name: 'Heavy north-south traffic on a small border',
  p: {
    ext: 50,
    bl: 2,
    blG: 100
  }
}];
export var TVB = {
  FFT: [['1k', 1024, 853, null], ['2k', 2048, 1705, null], ['4k', 4096, 3409, null], ['8k', 8192, 6817, 6913], ['16k', 16384, 13633, 13921], ['32k', 32768, 27265, 27841]],
  GI: [['1/128', 1 / 128], ['1/32', 1 / 32], ['1/16', 1 / 16], ['19/256', 19 / 256], ['1/8', 1 / 8], ['19/128', 19 / 128], ['1/4', 1 / 4]],
  PP: [['PP1', 0.083], ['PP2', 0.083], ['PP3', 0.042], ['PP4', 0.042], ['PP5', 0.021], ['PP6', 0.021], ['PP7', 0.010], ['PP8', 0.010]],
  MOD: [[2, 'QPSK'], [4, '16-QAM'], [6, '64-QAM'], [8, '256-QAM']],
  CR: [['1/2', 1 / 2], ['3/5', 3 / 5], ['2/3', 2 / 3], ['3/4', 3 / 4], ['4/5', 4 / 5], ['5/6', 5 / 6]],
  VID: {
    sd: {
      mpeg2: 3.0,
      avc: 1.6,
      hevc: 1.0
    },
    hd: {
      mpeg2: 12,
      avc: 6.0,
      hevc: 3.5
    },
    uhd: {
      mpeg2: null,
      avc: 25,
      hevc: 15
    }
  },
  ENV: [['urban', 'Urban or large town', 0], ['suburban', 'Suburban', 1], ['open', 'Open or rural', 2]],
  DEF: {
    bw: 8,
    fft: '32k',
    ext: true,
    gi: '1/128',
    pp: 'PP7',
    mb: 8,
    cr: '2/3',
    margin: 3,
    vf: 'hd',
    codec: 'hevc',
    ptx: 1,
    loss: 2.5,
    gt: 8,
    hb: 100,
    f: 600,
    env: 'urban',
    gr: 10,
    lf: 2,
    nf: 6,
    loc: 95,
    sig: 5.5,
    hm: 10
  },
  ovh: function ovh(pp) {
    return TVB.PP.find(function (x) {
      return x[0] === pp;
    })[1] + 0.0035 + 0.0019 + 0.007;
  },
  ofdm: function ofdm(p) {
    var F = TVB.FFT.find(function (x) {
        return x[0] === p.fft;
      }),
      n = F[1],
      K = p.ext && F[3] ? F[3] : F[2],
      T = 7 / (8 * p.bw),
      Tu = n * T,
      gi = TVB.GI.find(function (x) {
        return x[0] === p.gi;
      })[1],
      Tg = Tu * gi,
      Ts = Tu + Tg;
    var cr = TVB.CR.find(function (x) {
        return x[0] === p.cr;
      })[1],
      ov = TVB.ovh(p.pp),
      cells = K * (1 - ov),
      eta = p.mb * cr;
    var rate = cells * eta / Ts;
    var df = 1e6 / Tu,
      occ = K * df / 1e6;
    var gap = 0.8 + 0.18 * (eta - 1),
      cn = DB(Math.pow(2, eta) - 1) + gap;
    return {
      n: n,
      K: K,
      Tu: Tu,
      Tg: Tg,
      Ts: Ts,
      df: df,
      occ: occ,
      cr: cr,
      ov: ov,
      cells: cells,
      eta: eta,
      rate: rate,
      cn: cn,
      sfKm: 0.299792458 * Tg
    };
  },
  hata: function hata(f, hb, hm, d, env) {
    var lf = lgx(f),
      a = (1.1 * lf - 0.7) * hm - (1.56 * lf - 0.8);
    var L = 69.55 + 26.16 * lf - 13.82 * lgx(hb) - a + (44.9 - 6.55 * lgx(hb)) * lgx(d);
    if (env === 'suburban') L -= 2 * Math.pow(lgx(f / 28), 2) + 5.4;else if (env === 'open') L -= 4.78 * lf * lf - 18.33 * lf + 40.94;
    return L;
  },
  calc: function calc(p) {
    var O = TVB.ofdm(p),
      w = [];
    var v = TVB.VID[p.vf][p.codec],
      usable = O.rate * 0.985,
      per = v == null ? null : v + 0.2,
      nsvc = per ? Math.floor(usable / per) : 0;
    var erpkW = p.ptx * UNDB(p.gt - p.loss),
      erpdBW = DB(erpkW * 1000),
      eirp = erpdBW + 2.15 + 30;
    var noise = -174 + DB(O.occ * 1e6) + p.nf,
      Gri = p.gr + 2.15,
      mu = {
        70: 0.524,
        90: 1.282,
        95: 1.645,
        99: 2.326
      }[p.loc] || 1.645;
    var pmin = noise + O.cn + p.margin;
    var emin = pmin + 77.2 + 20 * lgx(p.f) - Gri + p.lf,
      ereq = emin + mu * p.sig;
    var E = function E(d) {
      return eirp - TVB.hata(p.f, p.hb, p.hm, d, p.env) + 77.2 + 20 * lgx(p.f);
    };
    var lo = 0.1,
      hi = 300;
    if (E(lo) < ereq) {
      hi = lo;
    } else {
      for (var i = 0; i < 60; i++) {
        var m = Math.sqrt(lo * hi);
        E(m) >= ereq ? lo = m : hi = m;
      }
    }
    var rH = lo,
      hor = 4.12 * (Math.sqrt(p.hb) + Math.sqrt(p.hm)),
      R = Math.min(rH, hor);
    if (p.f < 150 || p.f > 1500) w.push('Frequency is outside the 150 to 1500 MHz range of the Hata model.');
    if (p.hb < 30 || p.hb > 200) w.push('Transmitter height ' + p.hb + ' m is outside the 30 to 200 m range of the Hata model; treat the radius as rough.');
    if (rH > 20) w.push('The Hata model is defined to 20 km. The radius is an extrapolation.');
    if (hor < rH) w.push('The radio horizon (' + l2f(hor, 0) + ' km) ends coverage before the signal level does.');
    if (p.codec === 'mpeg2' && p.vf === 'uhd') w.push('MPEG-2 is not used for UHD video; choose AVC or HEVC.');
    if (nsvc === 0 && per) w.push('The multiplex (' + l2f(usable, 1) + ' Mbit/s) cannot carry even one ' + p.vf.toUpperCase() + ' programme at ' + l2f(per, 1) + ' Mbit/s.');
    return _objectSpread(_objectSpread({}, O), {}, {
      v: v,
      per: per,
      usable: usable,
      nsvc: nsvc,
      erpkW: erpkW,
      erpdBW: erpdBW,
      eirp: eirp,
      noise: noise,
      pmin: pmin,
      emin: emin,
      ereq: ereq,
      mu: mu,
      rH: rH,
      hor: hor,
      R: R,
      E: E,
      warn: w
    });
  }
};
TVB.SCEN = [{
  name: 'UK-style high-capacity multiplex (default)',
  p: {}
}, {
  name: 'Robust mobile-friendly mode: 8K, QPSK 1/2',
  p: {
    fft: '8k',
    ext: false,
    gi: '1/16',
    pp: 'PP3',
    mb: 2,
    cr: '1/2',
    margin: 3
  }
}, {
  name: 'Large single-frequency network (long guard interval)',
  p: {
    fft: '32k',
    gi: '1/16',
    pp: 'PP4',
    mb: 6,
    cr: '3/5'
  }
}, {
  name: 'Low-power relay on a 60 m mast',
  p: {
    ptx: 0.1,
    hb: 60,
    gt: 6
  }
}, {
  name: 'UHD service on one multiplex',
  p: {
    vf: 'uhd',
    codec: 'hevc',
    mb: 8,
    cr: '5/6'
  }
}, {
  name: '6 MHz channel (North America, Japan style)',
  p: {
    bw: 6,
    mb: 6,
    cr: '3/4',
    gi: '1/16'
  }
}];
export var SAN = {
  NF0: 24,
  NFPRE: 8,
  GPRE: 20,
  TOI: 15,
  SHI: 40,
  MAXMIX: -10,
  PN10: -100,
  PNFLOOR: -145,
  K: 2.5,
  N: 401,
  RBWS: [1, 3, 10, 30, 100, 300, 1e3, 3e3, 10e3, 30e3, 100e3, 300e3, 1e6, 3e6],
  sigs: function sigs(p) {
    var s = [];
    var cw = function cw(f, P, what) {
      return s.push({
        f: f,
        P: P,
        bw: 0,
        what: what
      });
    };
    if (p.sc === 'tx') {
      cw(100, 0, 'Carrier');
      cw(200, -42, '2nd harmonic');
      cw(300, -55, '3rd harmonic');
      cw(400, -65, '4th harmonic');
      cw(500, -70, '5th harmonic');
    } else if (p.sc === 'two') {
      var fa = 100,
        fb = 100.1,
        Pt = p.drv,
        O = 25;
      cw(fa, Pt, 'Tone 1');
      cw(fb, Pt, 'Tone 2');
      var im = 3 * Pt - 2 * O;
      cw(2 * fa - fb, im, 'IM3 from the amplifier');
      cw(2 * fb - fa, im, 'IM3 from the amplifier');
    } else if (p.sc === 'weak') {
      cw(200, -20, 'Strong carrier');
      cw(210, -95, 'Weak signal');
      cw(215, -108, 'Very weak signal');
    } else if (p.sc === 'close') {
      cw(100, -30, 'Carrier A');
      cw(100.02, -33, 'Carrier B');
      cw(100.5, -50, 'Weak neighbour');
    } else if (p.sc === 'chan') {
      s.push({
        f: 900,
        P: -20,
        bw: 5,
        what: '5 MHz modulated channel'
      });
      cw(903.7, -40, 'Narrowband interferer');
    } else if (p.sc === 'fm') {
      [[88.1, -30], [90.3, -42], [93.7, -24], [98.5, -35], [101.1, -28], [104.9, -48], [107.7, -38]].forEach(function (x) {
        return s.push({
          f: x[0],
          P: x[1],
          bw: 0.18,
          what: 'FM station'
        });
      });
    }
    return s;
  },
  danl: function danl(rbw, att, pre) {
    return -174 + DB(rbw * 1.0645) + (pre ? SAN.NFPRE : SAN.NF0) + att - 2.51;
  },
  autoRbw: function autoRbw(span) {
    var t = span * 1e6 / 100;
    var b = SAN.RBWS[0];
    var _iterator3 = _createForOfIteratorHelper(SAN.RBWS),
      _step3;
    try {
      for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
        var r = _step3.value;
        if (r <= t * 1.2) b = r;
      }
    } catch (err) {
      _iterator3.e(err);
    } finally {
      _iterator3.f();
    }
    return b;
  },
  autoAtt: function autoAtt(ref) {
    return lgm(Math.round((ref - SAN.MAXMIX) / 5) * 5, 0, 70);
  },
  tMin: function tMin(spanHz, rbw, vbw) {
    return SAN.K * spanHz / (rbw * Math.min(rbw, vbw));
  },
  calc: function calc(p) {
    var S = SAN,
      w = [],
      f0 = p.f0,
      span = p.span,
      N = S.N;
    var rbw = p.rbwAuto ? S.autoRbw(span) : p.rbw,
      vbw = rbw * p.vbwr,
      att = p.attAuto ? S.autoAtt(p.ref) : p.att,
      G = p.pre ? S.GPRE : 0;
    var enbw = 1.0645 * rbw,
      a = 4 * Math.LN2 / (rbw / 1e6) / (rbw / 1e6);
    var tmin = S.tMin(span * 1e6, rbw, vbw),
      tswp = p.swAuto ? tmin : p.sw / 1000,
      uncal = tswp < tmin - 1e-12;
    var sig = S.sigs(p).filter(function (x) {
      return x.P > -200;
    });
    var cws = sig.filter(function (x) {
        return x.bw === 0 && x.P - att + G > -70;
      }),
      prods = [],
      pm = function pm(P) {
        return P - att + G;
      };
    cws.forEach(function (x) {
      prods.push({
        f: 2 * x.f,
        P: 2 * pm(x.P) - S.SHI + att - G,
        what: '2nd harmonic made inside the analyzer',
        kind: 'int2',
        from: x.what
      });
    });
    cws.forEach(function (x) {
      return cws.forEach(function (y) {
        if (x !== y && x.f !== y.f && Math.abs(x.f - y.f) < span) prods.push({
          f: 2 * x.f - y.f,
          P: 2 * pm(x.P) + pm(y.P) - 2 * S.TOI + att - G,
          what: '3rd-order product made inside the analyzer',
          kind: 'int3',
          from: x.what + ' and ' + y.what
        });
      });
    });
    var all = sig.concat(prods.filter(function (x) {
      return x.P > -200;
    }).map(function (x) {
      return {
        f: x.f,
        P: x.P,
        bw: 0,
        what: x.what,
        "int": true,
        kind: x.kind
      };
    }));
    var lo = f0 - span / 2,
      hi = f0 + span / 2,
      fr = new Float64Array(N),
      y = new Float64Array(N);
    var nAvg = lgm(Math.round(rbw / Math.min(rbw, vbw)), 1, 150),
      pn = Math.pow(10, (-174 + SAN.NF0 + att + DB(enbw) + (p.pre ? SAN.NFPRE - SAN.NF0 : 0)) / 10);
    var r = LU.rng(4242);
    var pnL = function pnL(d) {
      d = Math.abs(d) * 1e6;
      if (d < 1000) d = 1000;
      return Math.max(S.PNFLOOR, S.PN10 - 20 * lgx(d / 1e4));
    };
    for (var k = 0; k < N; k++) {
      var f = lo + span * k / (N - 1);
      fr[k] = f;
      var P = 0;
      var _iterator4 = _createForOfIteratorHelper(all),
        _step4;
      try {
        for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
          var x = _step4.value;
          var d = f - x.f;
          if (x.bw === 0) {
            P += UNDB(x.P) * Math.exp(-a * d * d);
            if (x.P > -50 && Math.abs(d) < span) {
              P += UNDB(x.P + pnL(d) + DB(enbw));
            }
          } else {
            var sa = Math.sqrt(a),
              b = x.bw;
            P += UNDB(x.P) / b * (Math.sqrt(Math.PI / a) / 2) * (erfx(sa * (d + b / 2)) - erfx(sa * (d - b / 2)));
          }
        }
      } catch (err) {
        _iterator4.e(err);
      } finally {
        _iterator4.f();
      }
      var acc = 0;
      for (var i = 0; i < nAvg; i++) acc += DB(Math.max(P + pn * -Math.log(1 - r() * 0.999999), 1e-30));
      y[k] = acc / nAvg;
    }
    var dn = S.danl(rbw, att, p.pre);
    var med = function med(a, b) {
      var t = [];
      for (var j = Math.max(0, a); j <= Math.min(N - 1, b); j++) t.push(y[j]);
      t.sort(function (u, v) {
        return u - v;
      });
      return t[t.length >> 1];
    };
    var pk = [];
    for (var _k5 = 2; _k5 < N - 2; _k5++) {
      if (y[_k5] > y[_k5 - 1] && y[_k5] >= y[_k5 + 1] && y[_k5] > y[_k5 - 2] && y[_k5] >= y[_k5 + 2] && y[_k5] > dn + 13 && y[_k5] > med(_k5 - 15, _k5 + 15) + 12) pk.push({
        f: fr[_k5],
        y: y[_k5],
        k: _k5
      });
    }
    if (!pk.length) {
      var m = 0;
      for (var _k6 = 1; _k6 < N; _k6++) if (y[_k6] > y[m]) m = _k6;
      if (y[m] > dn + 13) pk.push({
        f: fr[m],
        y: y[m],
        k: m
      });
    }
    pk.sort(function (A, B) {
      return B.y - A.y;
    });
    var top = Math.max.apply(Math, _toConsumableArray(sig.map(function (x) {
      return x.bw === 0 ? x.P : x.P - DB(Math.max(1, x.bw * 1e6 / enbw));
    })).concat([-200]));
    var mix = sig.length ? DB(sig.reduce(function (t, x) {
      return t + UNDB(x.P);
    }, 0)) - att + G : -200;
    if (uncal) w.push('UNCAL: the sweep of ' + l2f(tswp * 1000, 0) + ' ms is faster than the ' + l2f(tmin * 1000, 0) + ' ms the filters need. A real analyzer would show too low a level and shifted peaks.');
    if (mix > S.MAXMIX) w.push('The strongest signal puts ' + l2f(mix, 0) + ' dBm on the mixer, above the ' + S.MAXMIX + ' dBm maximum. Distortion made inside the analyzer may be visible. Add attenuation to check.');
    if (top > p.ref + 2) w.push('A signal is above the reference level. The trace is clipped and the instrument may overload.');
    if (f0 - span / 2 < 0) w.push('The sweep starts below 0 Hz; the instrument cannot do that.');
    return {
      fr: fr,
      y: y,
      rbw: rbw,
      vbw: vbw,
      att: att,
      G: G,
      enbw: enbw,
      tmin: tmin,
      tswp: tswp,
      uncal: uncal,
      dn: dn,
      prods: prods,
      pk: pk,
      mix: mix,
      top: top,
      lo: lo,
      hi: hi,
      nAvg: nAvg,
      sig: sig,
      warn: w
    };
  }
};
SAN.DEF = {
  sc: 'tx',
  f0: 300,
  span: 600,
  rbwAuto: true,
  rbw: 3e6,
  vbwr: 1,
  ref: 10,
  dbdiv: 10,
  attAuto: true,
  att: 20,
  pre: false,
  swAuto: true,
  sw: 500,
  drv: -10
};
SAN.SCEN = [{
  name: 'Transmitter and its harmonics (default)',
  p: {}
}, {
  name: 'Amplifier two-tone test: analyzer distortion or real?',
  p: {
    sc: 'two',
    f0: 100,
    span: 1,
    rbwAuto: false,
    rbw: 3e3,
    vbwr: 1,
    ref: 0,
    dbdiv: 10,
    attAuto: false,
    att: 0,
    drv: -10
  }
}, {
  name: 'Finding a weak signal under the noise',
  p: {
    sc: 'weak',
    f0: 212,
    span: 20,
    rbwAuto: false,
    rbw: 1e5,
    vbwr: 1,
    ref: -10,
    attAuto: false,
    att: 20,
    pre: false
  }
}, {
  name: 'Two carriers 20 kHz apart',
  p: {
    sc: 'close',
    f0: 100.2,
    span: 1,
    rbwAuto: false,
    rbw: 1e5,
    vbwr: 1,
    ref: -20,
    attAuto: true
  }
}, {
  name: 'Channel power depends on the filter',
  p: {
    sc: 'chan',
    f0: 900,
    span: 12,
    rbwAuto: false,
    rbw: 3e5,
    vbwr: 1,
    ref: -10,
    attAuto: true
  }
}, {
  name: 'FM broadcast band',
  p: {
    sc: 'fm',
    f0: 98,
    span: 30,
    rbwAuto: false,
    rbw: 3e4,
    vbwr: 1,
    ref: -10,
    attAuto: true
  }
}];
export var L2C = {
  tna: function tna(seed) {
    var r = LU.rng(seed * 7 + 3),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    if (pick(['lat', 'cap']) === 'lat') {
      var scs = pick([15, 30, 60, 120]),
        bler = pick([0, 10, 20]),
        kb = pick([5, 10, 20, 30]),
        kc = pick([20, 50, 100, 200]),
        ks = pick([50, 200, 500, 1000]);
      var _p = _objectSpread(_objectSpread({}, TNA.DEF), {}, {
          gen: '5g',
          scs: scs,
          bler: bler,
          kmBh: kb,
          kmCore: kc,
          kmSrv: ks,
          edge: false
        }),
        L = TNA.latency(_p),
        slot = 1 / (scs / 15),
        prop = (kb + kc + ks) * 0.005,
        fixed = L.one - L.air - prop;
      return {
        id: 'tna-lat',
        title: 'Latency from handset to server in a 5G network',
        story: 'A 5G user reaches a server through the radio, a backhaul of ' + kb + ' km, a transport network of ' + kc + ' km to the core, and an internet path of ' + ks + ' km to the server. The subcarrier spacing is ' + scs + ' kHz and ' + bler + ' % of first transmissions need a retransmission. Find the radio-interface delay, the delay caused by fiber propagation alone, the one-way user-plane delay and the round-trip time.',
        given: [['Slot length', '1 ms / (SCS / 15 kHz)'], ['Radio interface delay', '1.5 slots + 1.5 ms processing + BLER x 8 slots'], ['Light in fiber', '5 microseconds per km'], ['Other fixed delays (RAN node 0.3, backhaul switching 0.1, transport 0.15, gateway 0.25, internet peering 0.2)', '1.0 ms in total'], ['Server processing (added once to the round trip)', '0.5 ms']],
        parts: [{
          id: 'a',
          label: 'Radio interface delay (one way)',
          unit: 'ms',
          ans: L.air,
          tol: 0.03,
          dp: 3
        }, {
          id: 'b',
          label: 'Fiber propagation delay (one way)',
          unit: 'ms',
          ans: prop,
          tol: 0.03,
          dp: 3
        }, {
          id: 'c',
          label: 'One-way user-plane delay',
          unit: 'ms',
          ans: L.one,
          tol: 0.05,
          dp: 2
        }, {
          id: 'd',
          label: 'Round-trip time',
          unit: 'ms',
          ans: L.rtt,
          tol: 0.1,
          dp: 2
        }],
        steps: ['Slot = 1 / (' + scs + ' / 15) = ' + f2(slot, 3) + ' ms', 'Radio = 1.5 x ' + f2(slot, 3) + ' + 1.5 + ' + bler / 100 + ' x 8 x ' + f2(slot, 3) + ' = ' + f2(L.air, 3) + ' ms', 'Propagation = (' + kb + ' + ' + kc + ' + ' + ks + ') km x 0.005 ms/km = ' + f2(prop, 3) + ' ms', 'One way = radio + propagation + fixed delays = ' + f2(L.air, 3) + ' + ' + f2(prop, 3) + ' + ' + f2(fixed, 3) + ' = ' + f2(L.one, 2) + ' ms', 'Round trip = 2 x ' + f2(L.one, 2) + ' + 0.5 = ' + f2(L.rtt, 2) + ' ms'],
        hint: 'The fixed delays are given as one total. Propagation is distance times 5 microseconds per km. The radio delay is the only part that depends on the subcarrier spacing.'
      };
    }
    var bw = pick([20, 40, 60, 100]),
      se = pick([3, 4.5, 6, 7.8]),
      dl = pick([74, 75, 80]),
      act = pick([5, 8, 10, 20]),
      bh = pick([500, 1000, 2500, 10000]),
      sites = pick([20, 40, 80]),
      core = pick([20, 40, 100]);
    var p = _objectSpread(_objectSpread({}, TNA.DEF), {}, {
        gen: '5g',
        bw: bw,
        se: se,
        dl: dl,
        act: act,
        bh: bh,
        sites: sites,
        core: core,
        transit: 400,
        sec: 3
      }),
      C = TNA.capacity(p);
    return {
      id: 'tna-cap',
      title: 'Find the capacity bottleneck',
      story: 'Each cell site has 3 sectors on a ' + bw + ' MHz carrier. ' + act + ' users are active in every sector at the busy hour, and ' + sites + ' sites feed one core gateway. Find the sector capacity, the rate a user gets at each hop if all the sectors behind the gateway are equally busy, and which hop limits the user rate.',
      given: [['Average spectral efficiency', se + ' bit/s/Hz'], ['Downlink share of the carrier', dl + ' %'], ['Backhaul link per site', bh + ' Mbit/s'], ['Core gateway capacity', core + ' Gbit/s'], ['Internet transit capacity', '400 Gbit/s'], ['Hop codes', '1 radio, 2 backhaul, 3 core gateway, 4 internet transit']],
      parts: [{
        id: 'a',
        label: 'Sector capacity',
        unit: 'Mbit/s',
        ans: C.cell,
        tol: Math.max(1, C.cell * 0.01),
        dp: 0
      }, {
        id: 'b',
        label: 'Radio rate per user',
        unit: 'Mbit/s',
        ans: C.hops[0][1],
        tol: Math.max(0.2, C.hops[0][1] * 0.01)
      }, {
        id: 'c',
        label: 'Backhaul rate per user',
        unit: 'Mbit/s',
        ans: C.hops[1][1],
        tol: Math.max(0.2, C.hops[1][1] * 0.01)
      }, {
        id: 'd',
        label: 'Core gateway rate per user',
        unit: 'Mbit/s',
        ans: C.hops[2][1],
        tol: Math.max(0.2, C.hops[2][1] * 0.01)
      }, {
        id: 'e',
        label: 'Limiting hop (code)',
        unit: '',
        ans: C.bn + 1,
        tol: 0.01,
        dp: 0
      }],
      steps: ['Sector = ' + bw + ' x ' + se + ' x ' + dl + '/100 = ' + f2(C.cell, 1) + ' Mbit/s', 'Radio per user = ' + f2(C.cell, 1) + ' / ' + act + ' = ' + f2(C.hops[0][1], 2) + ' Mbit/s', 'Backhaul per user = ' + bh + ' / (3 x ' + act + ') = ' + f2(C.hops[1][1], 2) + ' Mbit/s', 'Users behind the gateway = ' + sites + ' x 3 x ' + act + ' = ' + C.users + '; core per user = ' + core + ' x 1000 / ' + C.users + ' = ' + f2(C.hops[2][1], 2) + ' Mbit/s', 'Transit per user = 400000 / ' + C.users + ' = ' + f2(C.hops[3][1], 2) + ' Mbit/s', 'The smallest is the ' + C.hops[C.bn][0].toLowerCase() + ' (code ' + (C.bn + 1) + ')'],
      hint: 'A hop shared by several sectors divides its capacity among all the users behind it. The user rate is the smallest value in the chain.'
    };
  },
  bh: function bh(seed) {
    var r = LU.rng(seed * 11 + 1),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    if (pick(['load', 'avail']) === 'load') {
      var dem = pick([40, 50, 60, 80]),
        fk = pick([0, 1, 2, 3, 4]),
        fail = 'r' + fk,
        p = _objectSpread(_objectSpread({}, BHN.DEF), {}, {
          dem: dem,
          capR: 2000,
          fail: fail
        }),
        R = BHN.route(p, fail),
        R0 = BHN.route(p, 'none');
      var alive = [0, 1, 2, 3, 4].filter(function (k) {
          return k !== fk;
        }),
        pk = pick(alive),
        L = R.links['r' + pk].load,
        Lb = R0.links['r' + pk].load,
        mx = Math.max.apply(Math, _toConsumableArray(alive.map(function (k) {
          return R.links['r' + k].load;
        })));
      var moved = R.sites.filter(function (s) {
          return s.alt;
        }).length,
        names = ['C-H1', 'H1-H2', 'H2-H3', 'H3-H4', 'H4-C'];
      return {
        id: 'bh-load',
        title: 'Reroute traffic around a ring failure',
        story: 'Seven tail sites feed a five-node ring (C, H1, H2, H3, H4). Every site sends its traffic to the core C by the shorter way round the ring. The average site demand is ' + dem + ' Mbit/s and the weights below scale it. Ring link ' + names[fk] + ' (r' + fk + ') fails and the ring protection moves traffic the other way round. Find the new load on ring link r' + pk + ' (' + names[pk] + '), the busiest ring link, and the number of sites that were rerouted.',
        given: [['Site weights (S1 to S7)', '1, 1, 1.5, 1, 0.5, 1, 1.5'], ['Hubs: S1 and S2 on H1, S3 and S4 on H2, S5 on H3, S6 and S7 on H4', ''], ['Ring links', 'r0 C-H1, r1 H1-H2, r2 H2-H3, r3 H3-H4, r4 H4-C'], ['Demand of a site', 'weight x ' + dem + ' Mbit/s']],
        parts: [{
          id: 'a',
          label: 'Load on r' + pk + ' before the failure',
          unit: 'Mbit/s',
          ans: Lb,
          tol: 0.6,
          dp: 0
        }, {
          id: 'b',
          label: 'Load on r' + pk + ' after the failure',
          unit: 'Mbit/s',
          ans: L,
          tol: 0.6,
          dp: 0
        }, {
          id: 'c',
          label: 'Busiest ring link after the failure',
          unit: 'Mbit/s',
          ans: mx,
          tol: 0.6,
          dp: 0
        }, {
          id: 'd',
          label: 'Sites rerouted',
          unit: '',
          ans: moved,
          tol: 0.01,
          dp: 0
        }],
        steps: R.sites.map(function (s) {
          return s.id + ' (' + s.hub + ', ' + f2(s.d, 0) + ' Mbit/s): ' + (s.path ? 'path ' + s.path.join('+') + (s.alt ? ' (rerouted)' : '') : 'cut off');
        }),
        hint: 'Each hub has two ways to C. Write down the path of every site before and after the failure, then add the demands that use the link you are asked about.'
      };
    }
    var f = pick([11, 15, 18, 23]),
      d = pick([3, 4, 5, 6, 8]),
      FM = pick([25, 28, 30, 32]),
      A = pick([1, 4]),
      B = pick([0.125, 0.25, 0.5]),
      nP = pick([2, 3, 4]),
      nA = 5 - nP;
    var u = 6e-7 * A * B * f * Math.pow(d, 3) * Math.pow(10, -FM / 10),
      yr = 365.25 * 24 * 3600,
      uP = nP * u,
      uA = nA * u;
    return {
      id: 'bh-avail',
      title: 'Availability of a protected ring path',
      story: 'A hub is ' + nP + ' hops from the core one way round the ring and ' + nA + ' hops the other way. Each hop is ' + d + ' km at ' + f + ' GHz with a fade margin of ' + FM + ' dB. Use the multipath outage formula for one hop and ignore rain and equipment. Find the outage of one hop, of the shorter ring path alone, and of the protected pair (both paths must fail at the same time, assumed independent).',
      given: [['Terrain factor A, climate factor B', A + ', ' + B], ['Multipath outage of one hop', 'U = 6e-7 A B f d^3 10^(-FM/10)  (f in GHz, d in km)'], ['One year', '31 557 600 s']],
      parts: [{
        id: 'a',
        label: 'One hop',
        unit: 's/year',
        ans: u * yr,
        tol: Math.max(0.3, u * yr * 0.02),
        dp: 1
      }, {
        id: 'b',
        label: 'Shorter path (' + nP + ' hops, no protection)',
        unit: 's/year',
        ans: uP * yr,
        tol: Math.max(0.5, uP * yr * 0.02),
        dp: 1
      }, {
        id: 'c',
        label: 'Protected pair of paths',
        unit: 'ms/year',
        ans: uP * uA * yr * 1000,
        tol: Math.max(0.01, uP * uA * yr * 1000 * 0.03),
        dp: 3
      }],
      steps: ['U(hop) = 6e-7 x ' + A + ' x ' + B + ' x ' + f + ' x ' + d + '^3 x 10^(-' + FM + '/10) = ' + u.toExponential(3) + '  (' + f2(u * yr, 2) + ' s per year)', 'Shorter path: ' + nP + ' x U = ' + uP.toExponential(3) + '  (' + f2(uP * yr, 2) + ' s per year)', 'Other path: ' + nA + ' x U = ' + uA.toExponential(3), 'Both down at once: ' + uP.toExponential(3) + ' x ' + uA.toExponential(3) + ' = ' + (uP * uA).toExponential(3) + '  (' + f2(uP * uA * yr * 1000, 3) + ' ms per year)'],
      hint: 'Hops in series add their outage times. Two independent paths in parallel multiply their unavailability.'
    };
  },
  dc: function dc(seed) {
    var r = LU.rng(seed * 13 + 5),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    if (pick(['ovs', 'ecmp']) === 'ovs') {
      var nLeaf = pick([8, 12, 16, 24]),
        srv = pick([24, 32, 40, 48]),
        nic = pick([10, 25, 100]),
        upl = pick([4, 6, 8]),
        uplG = pick([40, 100, 400]),
        fail = pick([0, 1, 2]);
      var p = _objectSpread(_objectSpread({}, DCN.DEF), {}, {
          nLeaf: nLeaf,
          srv: srv,
          nic: nic,
          upl: upl,
          uplG: uplG,
          fail: fail,
          load: 50,
          leave: 80,
          rad: 64
        }),
        c = DCN.calc(p);
      return {
        id: 'dc-ovs',
        title: 'Size a leaf-spine fabric',
        story: 'A fabric has ' + nLeaf + ' leaf switches. Each leaf serves ' + srv + ' servers with ' + nic + ' Gbit/s links and has ' + upl + ' uplinks of ' + uplG + ' Gbit/s, one to each of ' + upl + ' spine switches. Find the number of servers, the oversubscription ratio, and the bisection bandwidth of the intact fabric. Then ' + (fail ? fail + ' spine' + (fail > 1 ? 's fail' : ' fails') + '; find the new oversubscription ratio.' : 'find the number of spine ports used on each spine.'),
        given: [['Oversubscription', 'server bandwidth per leaf : uplink bandwidth per leaf'], ['Bisection bandwidth', '(leaves / 2) x the smaller of server and uplink bandwidth per leaf']],
        parts: [{
          id: 'a',
          label: 'Servers',
          unit: '',
          ans: c.servers,
          tol: 0.01,
          dp: 0
        }, {
          id: 'b',
          label: 'Oversubscription (intact)',
          unit: ': 1',
          ans: c.ovsI,
          tol: 0.02
        }, {
          id: 'c',
          label: 'Bisection bandwidth (intact)',
          unit: 'Tbit/s',
          ans: c.bisI,
          tol: 0.02
        }, fail ? {
          id: 'd',
          label: 'Oversubscription after the failure',
          unit: ': 1',
          ans: c.ovs,
          tol: 0.03
        } : {
          id: 'd',
          label: 'Ports used on each spine',
          unit: '',
          ans: c.spineUsed,
          tol: 0.01,
          dp: 0
        }],
        steps: ['Servers = ' + nLeaf + ' x ' + srv + ' = ' + c.servers, 'Server bandwidth per leaf = ' + srv + ' x ' + nic + ' = ' + c.down + ' Gbit/s; uplink = ' + upl + ' x ' + uplG + ' = ' + c.upI + ' Gbit/s; ratio = ' + f2(c.ovsI, 2) + ' : 1', 'Bisection = ' + nLeaf + '/2 x ' + Math.min(c.down, c.upI) + ' Gbit/s = ' + f2(c.bisI, 2) + ' Tbit/s', fail ? 'After the failure the uplink is ' + (upl - fail) + ' x ' + uplG + ' = ' + c.up + ' Gbit/s, so the ratio is ' + c.down + ' / ' + c.up + ' = ' + f2(c.ovs, 2) + ' : 1' : 'Each spine has one link to every leaf: ' + c.spineUsed + ' ports'],
        hint: 'Compare what the servers can send with what the uplinks can carry. A failed spine removes one uplink from every leaf.'
      };
    }
    var m = pick([4, 6, 8, 16, 32]),
      n = pick([2, 3, 4, 5]),
      nn = Math.min(n, m),
      q = DCN.collide(nn, m);
    return {
      id: 'dc-ecmp',
      title: 'Hash collisions on equal-cost paths',
      story: nn + ' large flows leave one leaf for the other racks. The leaf has ' + m + ' working uplinks and the hash that chooses the uplink for each flow is uniform and independent. Find the probability that at least two flows share an uplink, and the probability that all of them are on different uplinks.',
      given: [['Birthday formula', 'P(all different) = (m/m) x ((m-1)/m) x ... x ((m-n+1)/m)']],
      parts: [{
        id: 'a',
        label: 'All flows on different uplinks',
        unit: '%',
        ans: (1 - q) * 100,
        tol: 0.2,
        dp: 1
      }, {
        id: 'b',
        label: 'At least two flows share an uplink',
        unit: '%',
        ans: q * 100,
        tol: 0.2,
        dp: 1
      }],
      steps: ['The first flow can use any of the ' + m + ' uplinks, the second must avoid ' + (nn > 1 ? 'it' : 'none') + ' (' + (m - 1) + ' of ' + m + '), and so on up to flow ' + nn + ' (' + (m - nn + 1) + ' of ' + m + ')', 'P(all different) = ' + Array.from({
        length: nn
      }, function (_, i) {
        return '(' + (m - i) + '/' + m + ')';
      }).join(' x ') + ' = ' + f2(1 - q, 4) + ' = ' + f2((1 - q) * 100, 2) + ' %', 'P(at least one collision) = 1 - ' + f2(1 - q, 4) + ' = ' + f2(q * 100, 2) + ' %'],
      hint: 'Place the flows one at a time. The second flow avoids the first with probability (m-1)/m, the third avoids both with (m-2)/m, and so on.'
    };
  },
  tv: function tv(seed) {
    var r = LU.rng(seed * 17 + 9),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    if (pick(['ofdm', 'link']) === 'ofdm') {
      var bw = pick([6, 7, 8]),
        fft = pick(['8k', '16k', '32k']),
        gi = pick(['1/128', '1/32', '1/16', '1/8']),
        mb = pick([2, 4, 6, 8]),
        cr = pick(['1/2', '2/3', '3/4', '5/6']),
        pp = pick(['PP2', 'PP4', 'PP7']);
      var p = _objectSpread(_objectSpread({}, TVB.DEF), {}, {
          bw: bw,
          fft: fft,
          ext: false,
          gi: gi,
          mb: mb,
          cr: cr,
          pp: pp
        }),
        o = TVB.ofdm(p),
        nm = {
          2: 'QPSK',
          4: '16-QAM',
          6: '64-QAM',
          8: '256-QAM'
        }[mb],
        gv = TVB.GI.find(function (x) {
          return x[0] === gi;
        })[1];
      return {
        id: 'tv-ofdm',
        title: 'DVB-T2 timing and bit rate',
        story: 'A DVB-T2 channel is ' + bw + ' MHz wide and uses ' + fft.toUpperCase() + ' OFDM with ' + o.K + ' active carriers, guard interval ' + gi + ', ' + nm + ', code rate ' + cr + ' and pilot pattern ' + pp + '. Find the useful symbol duration, the guard interval, the largest distance between transmitters of a single-frequency network (path difference equal to the guard interval times the speed of light) and the useful bit rate.',
        given: [['Elementary period T', '7 / (8 x ' + bw + ') microseconds'], ['Useful symbol duration', 'Tu = N_FFT x T, with N_FFT = ' + o.n], ['Overhead taken by pilots and signalling', f2(o.ov * 100, 2) + ' % of the carriers'], ['Bit rate', 'carriers x (1 - overhead) x bits per carrier x code rate / (Tu + guard)'], ['Speed of light', '299 792 km/s']],
        parts: [{
          id: 'a',
          label: 'Useful symbol duration Tu',
          unit: 'us',
          ans: o.Tu,
          tol: Math.max(0.5, o.Tu * 0.003),
          dp: 1
        }, {
          id: 'b',
          label: 'Guard interval',
          unit: 'us',
          ans: o.Tg,
          tol: Math.max(0.3, o.Tg * 0.01),
          dp: 1
        }, {
          id: 'c',
          label: 'Largest SFN transmitter spacing',
          unit: 'km',
          ans: o.sfKm,
          tol: Math.max(0.1, o.sfKm * 0.015)
        }, {
          id: 'd',
          label: 'Useful bit rate',
          unit: 'Mbit/s',
          ans: o.rate,
          tol: Math.max(0.1, o.rate * 0.01)
        }],
        steps: ['T = 7 / (8 x ' + bw + ') = ' + f2(7 / (8 * bw), 5) + ' us; Tu = ' + o.n + ' x T = ' + f2(o.Tu, 1) + ' us', 'Guard = Tu x ' + gi + ' = ' + f2(o.Tg, 1) + ' us', 'Distance = ' + f2(o.Tg, 1) + ' us x 0.299792 km/us = ' + f2(o.sfKm, 2) + ' km', 'Carriers for data = ' + o.K + ' x (1 - ' + f2(o.ov, 4) + ') = ' + f2(o.cells, 0), 'Bits per carrier = ' + mb + ' x ' + cr + ' = ' + f2(o.eta, 3), 'Rate = ' + f2(o.cells, 0) + ' x ' + f2(o.eta, 3) + ' / ' + f2(o.Ts, 1) + ' us = ' + f2(o.rate, 2) + ' Mbit/s'],
        hint: 'Work in microseconds: bits per microsecond are megabits per second. The guard interval is a fraction of Tu.'
      };
    }
    var f = pick([474, 562, 626, 690]),
      cn = pick([8, 12, 15, 17.5, 20]),
      nf = pick([5, 6, 7]),
      occ = pick([5.83, 6.8, 7.61, 7.77]),
      gr = pick([8, 10, 12]),
      lf = pick([1, 2, 3]),
      mg = pick([2, 3, 4]),
      loc = pick([70, 90, 95]),
      mu = {
        70: 0.524,
        90: 1.282,
        95: 1.645
      }[loc],
      sg = 5.5;
    var N = -174 + 10 * Math.log10(occ * 1e6) + nf,
      Pm = N + cn + mg,
      Gi = gr + 2.15,
      Em = Pm + 77.2 + 20 * Math.log10(f) - Gi + lf,
      Er = Em + mu * sg;
    return {
      id: 'tv-link',
      title: 'Minimum field strength for DVB-T2 reception',
      story: 'A fixed receiving antenna with a gain of ' + gr + ' dBd and a feeder loss of ' + lf + ' dB receives a DVB-T2 signal at ' + f + ' MHz. The receiver has a noise figure of ' + nf + ' dB, the signal occupies ' + occ + ' MHz and the mode needs C/N = ' + cn + ' dB in a Gaussian channel, plus a ' + mg + ' dB margin for the real channel. Find the input noise power, the minimum signal power at the receiver input, the minimum median field strength, and the field strength needed to cover ' + loc + ' % of locations when the location variation has a standard deviation of ' + sg + ' dB.',
      given: [['Thermal noise', '-174 dBm/Hz + 10 log10(bandwidth in Hz) + noise figure'], ['Field strength from power', 'E = P + 77.2 + 20 log10(f in MHz) - G(dBi) + L(feeder)   (dBuV/m)'], ['dBd to dBi', 'add 2.15 dB'], ['Location factor for ' + loc + ' %', mu + ' x standard deviation']],
      parts: [{
        id: 'a',
        label: 'Noise power',
        unit: 'dBm',
        ans: N,
        tol: 0.2
      }, {
        id: 'b',
        label: 'Minimum input power',
        unit: 'dBm',
        ans: Pm,
        tol: 0.25
      }, {
        id: 'c',
        label: 'Minimum median field strength',
        unit: 'dBuV/m',
        ans: Em,
        tol: 0.4
      }, {
        id: 'd',
        label: 'Field strength for ' + loc + ' % of locations',
        unit: 'dBuV/m',
        ans: Er,
        tol: 0.5
      }],
      steps: ['N = -174 + 10 log10(' + occ + 'e6) + ' + nf + ' = ' + f2(N, 2) + ' dBm', 'P_min = N + C/N + margin = ' + f2(N, 2) + ' + ' + cn + ' + ' + mg + ' = ' + f2(Pm, 2) + ' dBm', 'Gain = ' + gr + ' + 2.15 = ' + f2(Gi, 2) + ' dBi; E_min = ' + f2(Pm, 2) + ' + 77.2 + 20 log10(' + f + ') - ' + f2(Gi, 2) + ' + ' + lf + ' = ' + f2(Em, 2) + ' dBuV/m', 'E for ' + loc + ' % = ' + f2(Em, 2) + ' + ' + mu + ' x ' + sg + ' = ' + f2(Er, 2) + ' dBuV/m'],
      hint: 'Noise power depends on the occupied bandwidth only. Convert the antenna gain to dBi before using the field-strength formula, and add the location margin last.'
    };
  },
  sa: function sa(seed) {
    var r = LU.rng(seed * 19 + 4),
      pick = function pick(a) {
        return a[Math.floor(r() * a.length)];
      },
      f2 = function f2(x) {
        var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
        return x.toFixed(d);
      };
    var kind = pick(['danl', 'dist', 'sweep']);
    if (kind === 'danl') {
      var _rb = pick([1e3, 3e3, 10e3, 100e3, 300e3]),
        att = pick([0, 10, 20, 30]),
        pre = pick([false, true]),
        rb2 = _rb / 10;
      var d1 = SAN.danl(_rb, att, pre),
        d2 = SAN.danl(rb2, att, pre),
        d3 = SAN.danl(_rb, Math.max(0, att - 10), pre);
      return {
        id: 'sa-danl',
        title: 'Displayed noise floor',
        story: 'A spectrum analyzer has a noise figure of ' + (pre ? SAN.NFPRE + ' dB with its preamplifier on' : SAN.NF0 + ' dB with the preamplifier off') + ', measured with 0 dB of input attenuation. You set an input attenuation of ' + att + ' dB and a resolution bandwidth of ' + (_rb >= 1e3 ? _rb / 1e3 + ' kHz' : _rb + ' Hz') + '. Find the displayed average noise level. Then find it again for a resolution bandwidth ten times narrower and for ' + Math.max(0, att - 10) + ' dB of attenuation.',
        given: [['Displayed average noise level', '-174 + 10 log10(1.0645 x RBW) + NF + attenuation - 2.51   (dBm, RBW in Hz)'], ['Why 1.0645 and 2.51', 'noise bandwidth of a Gaussian filter, and the log-average offset of noise']],
        parts: [{
          id: 'a',
          label: 'Noise level at RBW = ' + (_rb >= 1e3 ? _rb / 1e3 + ' kHz' : _rb + ' Hz'),
          unit: 'dBm',
          ans: d1,
          tol: 0.2
        }, {
          id: 'b',
          label: 'Noise level with RBW ten times narrower',
          unit: 'dBm',
          ans: d2,
          tol: 0.2
        }, {
          id: 'c',
          label: 'Noise level with ' + Math.max(0, att - 10) + ' dB attenuation',
          unit: 'dBm',
          ans: d3,
          tol: 0.2
        }],
        steps: ['10 log10(1.0645 x ' + _rb + ') = ' + f2(DB(1.0645 * _rb), 2) + ' dB', 'Noise = -174 + ' + f2(DB(1.0645 * _rb), 2) + ' + ' + (pre ? SAN.NFPRE : SAN.NF0) + ' + ' + att + ' - 2.51 = ' + f2(d1, 2) + ' dBm', 'Ten times narrower RBW lowers the noise by 10 dB: ' + f2(d2, 2), 'Each dB of attenuation raises the floor by 1 dB: ' + f2(d3, 2) + ' dBm'],
        hint: 'The noise floor falls 10 dB for each factor of ten in RBW and rises 1 dB for every dB of input attenuation.'
      };
    }
    if (kind === 'dist') {
      var P = pick([-30, -20, -10, 0]),
        toi = pick([10, 15, 20]),
        want = pick([60, 70, 80]),
        att0 = pick([0, 10]);
      var pm = P - att0,
        attNeed = Math.max(0, P - (toi - want / 2));
      return {
        id: 'sa-dist',
        title: 'Distortion made inside the analyzer',
        story: 'Two equal tones of ' + P + ' dBm each go into a spectrum analyzer whose mixer has a third-order intercept of +' + toi + ' dBm. With ' + att0 + ' dB of input attenuation, find the level of each tone at the mixer and the third-order product that the analyzer itself creates, relative to a tone. Then find the least attenuation (in whole dB) that pushes this internal product ' + want + ' dB below the tones.',
        given: [['Internal third-order product', 'dBc = -2 x (TOI - mixer level)'], ['Mixer level', 'input level - attenuation']],
        parts: [{
          id: 'a',
          label: 'Mixer level of each tone',
          unit: 'dBm',
          ans: pm,
          tol: 0.1,
          dp: 1
        }, {
          id: 'b',
          label: 'Internal product relative to a tone',
          unit: 'dBc',
          ans: 2 * pm - 2 * toi,
          tol: 0.2
        }, {
          id: 'c',
          label: 'Least attenuation for -' + want + ' dBc',
          unit: 'dB',
          ans: Math.ceil(attNeed - 1e-9),
          tol: 0.01,
          dp: 0
        }],
        steps: ['Mixer level = ' + P + ' - ' + att0 + ' = ' + pm + ' dBm', 'dBc = -2 x (' + toi + ' - (' + pm + ')) = ' + f2(-2 * (toi - pm), 1) + ' dBc', 'Need -2 x (TOI - Pmix) <= -' + want + ', so Pmix <= ' + (toi - want / 2) + ' dBm', 'Attenuation >= ' + P + ' - (' + (toi - want / 2) + ') = ' + f2(P - (toi - want / 2), 1) + (P - (toi - want / 2) <= 0 ? ', which is not positive, so no attenuation is needed: 0 dB' : ', rounded up to ' + Math.ceil(attNeed - 1e-9) + ' dB')],
        hint: 'Third-order products grow 3 dB for each dB of input, so relative to the tones they change 2 dB per dB of mixer level.'
      };
    }
    var span = pick([1, 2, 10, 50, 100]),
      rb = pick([1e3, 3e3, 10e3, 30e3, 100e3]),
      tm = SAN.tMin(span * 1e6, rb, rb),
      rb4 = rb / 10,
      tm2 = SAN.tMin(span * 1e6, rb4, rb4);
    var bwSig = pick([2, 5, 10]),
      Ps = pick([-30, -20, -10]),
      bigRb = pick([1e4, 3e4, 1e5, 3e5]),
      show = Ps + DB(1.0645 * bigRb / (bwSig * 1e6));
    return {
      id: 'sa-sweep',
      title: 'Sweep time and reading a wide signal',
      story: 'You sweep a span of ' + span + ' MHz with a resolution bandwidth of ' + (rb >= 1e3 ? rb / 1e3 + ' kHz' : rb + ' Hz') + ' and a video bandwidth equal to the resolution bandwidth. Find the shortest sweep time that keeps the display calibrated, and the time needed if you make the resolution bandwidth ten times narrower. Then a ' + bwSig + ' MHz wide digitally modulated signal with a total power of ' + Ps + ' dBm is displayed with a resolution bandwidth of ' + bigRb / 1e3 + ' kHz' + '; find the level the trace shows.',
      given: [['Minimum sweep time', '2.5 x span / (RBW x VBW)   (RBW = VBW here)'], ['Level of a signal wider than the filter', 'P - 10 log10(signal bandwidth / (1.0645 x RBW))']],
      parts: [{
        id: 'a',
        label: 'Shortest sweep time',
        unit: 's',
        ans: tm,
        tol: Math.max(0.0005, tm * 0.01),
        dp: 4
      }, {
        id: 'b',
        label: 'Sweep time with RBW ten times narrower',
        unit: 's',
        ans: tm2,
        tol: Math.max(0.005, tm2 * 0.01),
        dp: 3
      }, {
        id: 'c',
        label: 'Trace level of the wide signal',
        unit: 'dBm',
        ans: show,
        tol: 0.2
      }],
      steps: ['t = 2.5 x ' + span + 'e6 / (' + rb + ')^2 = ' + tm.toPrecision(4) + ' s', 'Ten times narrower RBW means 100 times longer: ' + tm2.toPrecision(4) + ' s', 'Noise bandwidth of the filter = 1.0645 x ' + bigRb + ' = ' + f2(1.0645 * bigRb / 1e6, 3) + ' MHz', 'Level = ' + Ps + ' - 10 log10(' + bwSig + ' / ' + f2(1.0645 * bigRb / 1e6, 3) + ') = ' + f2(show, 2) + ' dBm'],
      hint: 'Sweep time scales with the inverse square of the resolution bandwidth. A signal wider than the filter shows only the part of its power that falls in the filter.'
    };
  }
};
L2C.gens = {
  tna: L2C.tna,
  bh: L2C.bh,
  dc: L2C.dc,
  tv: L2C.tv,
  sa: L2C.sa
};
