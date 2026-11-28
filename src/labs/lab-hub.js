// Module 9: Engineering Lab hub, UI adapters and diagrams
// Recovered from CommsLab v34 (main script lines 25544-28285).
import * as React from 'react';
import { GSim, MiniTable, Note, RoGrid, SVGBOX, Waterfall, XYChart, useBoxW } from '../specialty/ui.js';
import { f1 } from '../specialty/content.js';
import { BHN, DCN, L2C, SAN, TNA, TVB, l2f } from './network-models.js';
import { FoSim } from './fiber.js';
import { DtSim } from './drive-test.js';
import { MwSim } from './microwave.js';
import { DasSim } from './das.js';
import { Box, ChallengePanel, Check, Eq, HALO, LSelect, LSlider, LTabs, Pill, Seg, SimTag } from './lab-ui.js';
import { LAB_IND, LAB_KEY, LAB_LEARN, LAB_PATHS, LAB_PRAC, LAB_PRINC, LAB_SIMS, PackCtx, useLabStore, usePack } from './lab-content.js';
import { LAB } from './lab-models.js';
import { Icon, Readout } from '../ui/primitives.js';
import { clamp } from '../core/units.js';
import { useCallback, useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

['tna', 'bh', 'dc', 'tv', 'sa'].forEach(function (id) {
  LAB_SIMS.find(function (s) {
    return s.id === id;
  }).live = true;
});
Object.assign(LAB_LEARN, {
  tna: {
    how: ['A packet from a handset crosses four domains: the radio access network (the air interface and the cell site), the backhaul to a hub, the transport network to the core, and the internet path to a server. Each adds delay and each has a capacity. This simulator shows both: a latency waterfall for one packet, and a chain of capacities that shows which hop limits a user.', 'Latency is the sum of the parts. Radio delay depends on the slot length (5G shortens it by using wider subcarrier spacing), on processing, and on retransmissions. Fiber adds 5 microseconds per km, so distance matters. A 5G core can put the user plane function (UPF) at the edge, near the cell site: the long haul to a distant core and to the content disappears, and the round-trip time falls sharply.', 'Capacity is the opposite problem. A radio sector gives a rate set by bandwidth and spectral efficiency, shared by its active users. Backhaul and core are shared by many sectors, so each user gets a small slice of them. The smallest slice along the chain is what the user can get, and upgrading any other hop changes nothing. In the default setup here the backhaul, not the radio, is the limit.'],
    princ: 'tna',
    practice: 'tna',
    assump: ['Delays are one way, user plane, in an unloaded network. Radio delay = 1.5 slots + processing + BLER x 8 slots, with processing of 2.5 ms (4G) and 1.5 ms (5G). These are illustrative values, not vendor figures.', 'Fiber delay is 5 microseconds per km of route. Node delays are fixed illustrative values: RAN node 0.4 ms (4G) or 0.3 ms (5G), 0.05 ms per transport switch, 0.25 ms per core gateway, 0.1 ms per peering point.', 'Standards set targets for the radio network only: 3GPP TR 25.913 asks for an LTE user-plane latency below 5 ms and ITU-R M.2410 asks for 4 ms (eMBB) and 1 ms (URLLC) for IMT-2020. Compare those with the radio-interface figure here, not with the total.', 'Capacity uses an average cell spectral efficiency (default 2.2 bit/s/Hz for 4G as a planning value, and 7.8 bit/s/Hz for 5G, the ITU-R M.2410 minimum average for dense urban eMBB downlink), the downlink share of the carrier, equal sharing among active users, and all sectors equally busy.'],
    limits: ['No queuing delay: a congested hop would add delay that is not modelled.', 'No control-plane delay (attach, paging, handover) and no transport-layer effects such as TCP.', 'Users get equal shares; real schedulers favour users with a better channel.', '5G non-standalone mode, network slicing and carrier aggregation are not modelled.']
  },
  bh: {
    how: ['Backhaul connects cell sites to the core. This simulator uses a common microwave layout: a ring of hub sites around the core and tail links from cell sites to their hub. Each site sends its traffic to the core by the shorter way round the ring. When a ring link or a hub fails, ring protection sends the traffic the other way.', 'A failure is a capacity problem. When a ring link fails, every site that used it goes the long way round, so some links carry far more than before. A ring sized only for normal traffic overloads exactly when protection is needed. The simulator reports the ring capacity needed to survive the worst single failure; this is why rings are dimensioned for the failed state, not the healthy one.', 'Availability is the other half. Each hop is down for a fraction of the year because of multipath fading and equipment faults. Hops in series add their outage; two independent paths in parallel multiply their unavailability. Protection makes the ring path almost perfect, so the unprotected tail link becomes the weakest part of the chain.'],
    princ: 'bh',
    practice: 'bh',
    assump: ['Fixed topology: core C, a five-node ring (links r0 to r4) and seven tail sites with different traffic weights. Routing is shortest path by hop count; with five nodes there are no ties.', 'When a link is overloaded, all traffic through it is reduced in proportion, and a site gets the smallest factor along its path.', 'Single failures only: one ring link, one tail link or one hub. Detection and switching time (typically tens of milliseconds) is not modelled.', 'Hop outage uses the Vigants-Barnett multipath model, U = 6x10^-7 A B f d^3 10^(-FM/10), plus a fixed equipment term. Rain outage is not included, and it dominates above about 15 GHz in rainy climates.', 'The two paths of a protected ring are assumed independent: no shared tower, power supply or duct.'],
    limits: ['No rain outage, diversity, adaptive modulation or equipment sparing.', 'The topology is fixed; you cannot add sites or links.', 'Link capacity is a number you enter. The Microwave Link Designer computes what a hop can carry from channel width and modulation.', 'Traffic is a constant busy-hour demand: no peaks, bursts or traffic classes.']
  },
  dc: {
    how: ['A leaf-spine fabric connects every leaf switch to every spine switch. Servers plug into leaves; any two racks are then three switches apart (leaf, spine, leaf) and every path has the same length. To add capacity you add spines or faster uplinks. Oversubscription is the ratio of server bandwidth to uplink bandwidth on a leaf: 1:1 never blocks, 3:1 is common when servers are not all busy at once.', 'The simulator shows what failure and load do to that ratio. Losing a spine removes one uplink from every leaf, so oversubscription rises and the uplinks may overload. Traffic is spread over equal-cost paths by hashing each flow onto one uplink. A few large flows can hash onto the same uplink even when the fabric as a whole is lightly loaded; the chance of such a collision is a birthday-problem calculation.', 'Optics follow distance. Copper cable covers a rack, multimode fiber a few tens to a few hundred metres, single-mode fiber hundreds of metres to kilometres. The tool picks the shortest-reach standard module that covers each link, counts them, and shows the border links that carry traffic out of the data center.'],
    princ: 'dc',
    practice: 'dc',
    assump: ['Two-tier leaf-spine (Clos) fabric: each leaf has one uplink to each spine and all fabric links run at the same speed.', 'Traffic is uniform: each server sends a fraction of its link rate, a share of it leaves the rack, and that share spreads evenly over all leaves and spines.', 'Optical reaches are the IEEE 802.3 objectives for the fiber named in the table: 10GBASE-SR 300 m on OM3, 25GBASE-SR 100 m, 40GBASE-SR4 150 m, 100GBASE-SR4 100 m, 100GBASE-DR 500 m, 400GBASE-SR8 100 m, 400GBASE-DR4 500 m, 400GBASE-FR4 2 km, and the LR types 10 km on OM4 or single-mode. Passive copper reach (3 m, 2 m at 400G) is a typical vendor figure.', 'ECMP: each flow is placed on one uplink by a hash that is uniform and independent from flow to flow.'],
    limits: ['No switch latency, buffers, congestion control or packet loss.', 'No optical power budget check; the Fiber Link Budget simulator does that.', 'Three-tier and fat-tree designs appear only as the maximum-size figures.', 'Real traffic is bursty and skewed (incast, elephant flows); the load figure is an average.']
  },
  tv: {
    how: ['A terrestrial TV transmitter covers a wide area, so the question is how many programmes you can carry and how far each receiver can decode them. DVB-T2 sends the multiplex on thousands of OFDM carriers. Longer symbols (a bigger FFT) and longer guard intervals tolerate longer echoes, so transmitters in a single-frequency network can be further apart, but they lower the bit rate. Denser constellations and weaker error correction raise the bit rate and demand a higher carrier-to-noise ratio.', 'The programme count follows from the bit rate. The video format and codec decide how much each programme needs; At the typical rates used here, HEVC carries several times as many HD programmes as MPEG-2 in the same multiplex. Robust modes reach farther but hold only one or two programmes.', 'Coverage follows from the power. The transmitter power, feeder loss and antenna gain give the effective radiated power (ERP). A propagation model turns that into field strength at distance. The receiver needs a minimum field strength, set by its noise, the required C/N and its antenna; a margin is added so that most locations, not only the median one, are served. The radius where the field falls to that value is the coverage radius.'],
    princ: 'tv',
    practice: 'tv',
    assump: ['Timing follows ETSI EN 302 755: elementary period T = 7/(8B) microseconds for a channel of B MHz, useful symbol Tu = N x T, and the standard carrier counts (for example 27 265 normal and 27 841 extended carriers at 32K).', 'Bit rate = data carriers x bits x code rate / symbol time. Pilots and signalling take 1.0, 2.1, 4.2 or 8.3 % (scattered pilot density of the pattern) plus 0.35 % continual pilots, 0.19 % baseband header and 0.7 % L1 and P2 signalling. With these figures the mode 32K extended, 256-QAM 2/3, guard 1/128, PP7 in 8 MHz gives 40.2 Mbit/s, the figure published for UK multiplexes. Not every combination of FFT size, guard interval and pilot pattern is allowed; check the standard before using one.', 'Required C/N is the Shannon limit for the bits per carrier plus an implementation gap that rises from 0.8 dB at 1 bit per carrier to about 1.8 dB at 6.7 bits, fitted to published Gaussian-channel figures (within about 0.7 dB of them). A margin for the real channel is added.', 'Programme bit rates are typical values with statistical multiplexing; real rates depend on content and encoder.', 'Coverage uses the Okumura-Hata median path loss (Hata, 1980) with its suburban and open corrections, defined for 150 to 1500 MHz, transmitter heights of 30 to 200 m and 1 to 20 km. Location variation is log-normal with a standard deviation of 5.5 dB, a typical value for broadcast planning. The radius is capped at the radio horizon (k = 4/3).'],
    limits: ['A circle around one transmitter: no terrain, no clutter, no antenna pattern, no interference from other transmitters or channels.', 'Hata is extrapolated beyond 20 km, where broadcast coverage is normally predicted with ITU-R P.1546 curves or terrain-based tools.', 'No single-frequency-network gain or self-interference; only the guard-interval distance limit.', 'Mobile and portable indoor reception are covered only by the margin you enter.']
  },
  sa: {
    how: ['A swept-tuned spectrum analyzer shows power against frequency. Three settings decide what you see: the span (how much frequency is displayed), the resolution bandwidth RBW (how finely it separates signals and how much noise it lets in), and the reference level with the input attenuator (how much power reaches the first mixer).', 'RBW is a trade-off. Ten times narrower lowers the noise floor by 10 dB and separates closer signals, but the sweep takes 100 times longer. A wide RBW sweeps fast and hides weak signals. A signal wider than the filter, such as a modulated channel, reads lower as the RBW narrows, because the filter only sees part of its power.', 'The analyzer is also a circuit with limits. If too much power reaches its mixer it creates harmonics and intermodulation of its own, which look like faults in the device you are testing. The attenuation test tells them apart: add 10 dB of attenuation. A product made inside the analyzer falls (a second harmonic by 10 dB, a third-order product by 20 dB relative to the tones); a real signal does not move. Too much attenuation raises the noise floor 1 dB for every dB. The skill is finding the setting between the two.'],
    princ: 'sa',
    practice: 'sa',
    assump: ['Swept-tuned analyzer with Gaussian filters: the -3 dB bandwidth is the RBW, the noise bandwidth is 1.0645 x RBW and the 60 dB bandwidth is about 4.5 x RBW.', 'Typical mid-range values: noise figure 24 dB (8 dB with a 20 dB preamplifier), mixer third-order intercept +15 dBm, second-harmonic intercept +40 dBm, maximum mixer level -10 dBm, phase noise -100 dBc/Hz at 10 kHz offset falling 20 dB per decade to a floor of -145 dBc/Hz. Real instruments differ; use the data sheet of yours.', 'Noise is shown with log averaging, so its mean is 2.51 dB below the true noise power. That is the -2.51 dB in the displayed average noise level. The video filter smooths the trace (standard deviation 5.57 dB for one sample, falling as 1 over the square root of the number averaged) but does not move its mean.', 'Shortest calibrated sweep = 2.5 x span / (RBW x the smaller of RBW and VBW). A faster sweep raises an UNCAL flag; the amplitude error itself is not simulated.', 'All signals and levels are simulated.'],
    limits: ['Gaussian filters only; the FFT-based digital filters of modern analyzers behave differently at narrow RBW.', 'No detector modes, marker accuracy or frequency-reference error.', 'Internal distortion covers second harmonics and third-order two-tone products; compression and higher orders are only flagged.', 'The preselector and the device-under-test noise are not modelled.']
  }
});
Object.assign(LAB_PRINC, {
  tna: [{
    h: 'Radio interface delay',
    eq: ['T_{slot} = 1 ms / (SCS / 15 kHz)', 't_{air} = 1.5 T_{slot} + t_{proc} + BLER · 8 T_{slot}'],
    txt: 'Wait on average half a slot, send for one slot, process, and add the retransmissions. Shorter slots (wider subcarrier spacing) cut the first term.'
  }, {
    h: 'Propagation delay',
    eq: ['t_{fiber} = 5 µs/km × route length'],
    txt: 'Light in glass travels at about two thirds of its speed in vacuum. 200 km of route costs 1 ms one way.'
  }, {
    h: 'One-way delay and round trip',
    eq: ['t_{one} = Σ t_{part}', 'RTT = 2 t_{one} + t_{server}'],
    txt: 'The parts are the radio, RAN node, backhaul, transport, gateways and the path to the server.'
  }, {
    h: 'Sector capacity',
    eq: ['C_{sector} = BW · η · D'],
    txt: 'BW is the carrier width, η the average spectral efficiency in bit/s/Hz and D the downlink share of the carrier (1 for FDD, about 0.75 for a TDD 5G carrier).'
  }, {
    h: 'Rate per user at each hop',
    eq: ['R_{hop} = C_{hop} / N_{users sharing}', 'R = min(R_{radio}, R_{backhaul}, R_{core}, R_{transit})'],
    txt: 'A hop shared by several sectors divides its capacity among all their active users. The smallest value limits the user.'
  }, {
    h: 'Targets (standards)',
    eq: ['LTE user plane: t < 5 ms (3GPP TR 25.913)', 'IMT-2020: 4 ms eMBB, 1 ms URLLC (ITU-R M.2410)'],
    txt: 'These are requirements on the radio network in an unloaded state, not on the end-to-end path.'
  }],
  bh: [{
    h: 'Ring routing',
    eq: ['Path of a hub at ring position i: i links one way, 5 - i the other'],
    txt: 'The shorter way is used in the healthy state. After a failure the surviving way is used.'
  }, {
    h: 'Link load and utilization',
    eq: ['Load(l) = Σ demand of the sites whose path uses l', 'Utilization = Load / Capacity'],
    txt: 'Sum the demands along each path. Above 100 % the link drops traffic.'
  }, {
    h: 'Ring dimensioning (N-1)',
    eq: ['C_{ring} ≥ max over failures of the highest ring-link load'],
    txt: 'Size the ring for its worst single failure. When a ring link next to the core is cut, the other link next to the core must carry all the traffic.'
  }, {
    h: 'Hop outage (Vigants-Barnett multipath)',
    eq: ['U_{hop} = 6×10^{−7} · A · B · f · d^{3} · 10^{−FM/10}', 'Downtime = U × 525 960 min/year'],
    txt: 'f in GHz, d in km, FM in dB. A: terrain (4 smooth, 1 average, 0.25 mountainous). B: climate (0.5 hot and humid, 0.25 average, 0.125 dry).'
  }, {
    h: 'Series and parallel paths',
    eq: ['U_{series} = Σ U_{i}', 'U_{parallel} = U_{1} · U_{2}', 'A = 100 · (1 − U)'],
    txt: 'Hops in a path add. Two independent paths multiply. Protection helps the ring but not the tail link.'
  }],
  dc: [{
    h: 'Oversubscription',
    eq: ['Ratio = (N_{srv} · R_{srv}) / (N_{up} · R_{up})'],
    txt: 'Server bandwidth on a leaf divided by its uplink bandwidth. A failed spine reduces N_up for every leaf.'
  }, {
    h: 'Bisection bandwidth',
    eq: ['B_{bis} = (N_{leaf} / 2) · min(N_{srv} R_{srv}, N_{up} R_{up})'],
    txt: 'The throughput available between the two halves of the fabric when every leaf talks across the cut.'
  }, {
    h: 'Size limits (switch with k ports)',
    eq: ['Two tiers, 1:1: k²/2 servers', 'Three-tier fat-tree: k³/4 servers'],
    txt: 'A leaf with k/2 server ports and k/2 uplinks, and spines of k ports, give k²/2 servers (the Clos arrangement, Clos 1953). The fat-tree of Al-Fares, Loukissas and Vahdat (SIGCOMM 2008) reaches k³/4 with three tiers.'
  }, {
    h: 'Spine ports',
    eq: ['Ports used on a spine = number of leaves'],
    txt: 'Each spine has one link to every leaf, so the leaf count is limited by the spine port count.'
  }, {
    h: 'ECMP hash collisions',
    eq: ['P(all different) = Π_{i=0}^{n−1} (m − i)/m', 'P(collision) = 1 − P(all different)'],
    txt: 'n flows hashed uniformly onto m uplinks. With 4 flows and 4 uplinks the chance of a collision is already 91 %.'
  }, {
    h: 'Optics by reach',
    eq: ['Choose the shortest-reach module with reach ≥ link length'],
    txt: 'Copper cable for a rack, multimode SR for tens to a hundred metres, DR and FR for hundreds of metres to 2 km, LR for 10 km.'
  }],
  tv: [{
    h: 'OFDM timing (DVB-T2, ETSI EN 302 755)',
    eq: ['T = 7 / (8 B) µs  (B in MHz)', 'T_{u} = N_{FFT} · T', 'Δf = 1 / T_{u}', 'T_{s} = T_{u} (1 + GI)'],
    txt: 'For 8 MHz and 32K: Tu = 3584 µs and Δf = 279 Hz.'
  }, {
    h: 'Single-frequency network spacing',
    eq: ['d_{max} ≈ c · T_{g}'],
    txt: 'A path-length difference equal to the guard interval times the speed of light. 28 µs gives 8.4 km; 224 µs gives 67 km.'
  }, {
    h: 'Useful bit rate',
    eq: ['R = N_{K} (1 − overhead) · m · CR / T_{s}'],
    txt: 'N_K active carriers, m bits per carrier (2, 4, 6 or 8), CR the code rate. With Ts in microseconds the result is in Mbit/s.'
  }, {
    h: 'Required C/N (estimate)',
    eq: ['η = m · CR', 'C/N ≈ 10 log_{10}(2^{η} − 1) + gap', 'gap ≈ 0.8 + 0.18 (η − 1) dB'],
    txt: 'Shannon for the bits per carrier plus an implementation gap. Fitted to published values to within about 0.7 dB.'
  }, {
    h: 'ERP and EIRP',
    eq: ['ERP = P_{tx} − L_{feed} + G_{dBd}', 'EIRP = ERP + 2.15 dB'],
    txt: 'ERP is relative to a half-wave dipole.'
  }, {
    h: 'Minimum field strength',
    eq: ['N = −174 + 10 log_{10}(B_{occ}) + NF', 'P_{min} = N + C/N + margin', 'E_{min} = P_{min} + 77.2 + 20 log_{10}(f) − G_{dBi} + L_{feed}', 'E_{req} = E_{min} + μ σ'],
    txt: 'f in MHz, E in dBµV/m. μ is 0.52, 1.28 or 1.64 for 70, 90 or 95 % of locations; σ is the location variation.'
  }, {
    h: 'Hata median path loss (urban)',
    eq: ['L = 69.55 + 26.16 log f − 13.82 log h_{b} − a(h_{m}) + (44.9 − 6.55 log h_{b}) log d', 'a(h_{m}) = (1.1 log f − 0.7) h_{m} − (1.56 log f − 0.8)'],
    txt: 'f in MHz, heights in m, d in km. Valid 150 to 1500 MHz and 1 to 20 km. E at distance d = EIRP(dBm) − L + 77.2 + 20 log f.'
  }],
  sa: [{
    h: 'Resolution filter',
    eq: ['Gaussian: attenuation = 3 (2Δ / RBW)² dB at offset Δ', 'ENBW = 1.0645 · RBW'],
    txt: 'The -3 dB point is at half the RBW from the centre. The 60 dB bandwidth is about 4.5 times the RBW.'
  }, {
    h: 'Displayed average noise level',
    eq: ['DANL = −174 + 10 log_{10}(1.0645 RBW) + NF + Att − 2.51  (dBm)'],
    txt: 'Falls 10 dB per decade of RBW and rises 1 dB per dB of attenuation. The preamplifier replaces NF with a lower value.'
  }, {
    h: 'Minimum sweep time',
    eq: ['t_{min} = k · span / (RBW · VBW)    (VBW ≤ RBW),   k ≈ 2.5'],
    txt: 'Ten times narrower RBW makes the sweep 100 times longer. Sweeping faster gives the UNCAL warning.'
  }, {
    h: 'Level of a wideband signal',
    eq: ['Reading = P − 10 log_{10}(BW / ENBW)    (BW > ENBW)'],
    txt: 'A modulated channel wider than the filter shows only the power inside the filter. Integrate over the channel to get channel power.'
  }, {
    h: 'Mixer level and internal distortion',
    eq: ['P_{mix} = P_{in} − Att (+ preamp gain)', '2nd harmonic: dBc = P_{mix} − SHI', '3rd order, two tones: dBc = −2 (TOI − P_{mix})'],
    txt: 'Internal products fall 1 dB per dB (second harmonic) or 2 dB per dB (third order, relative to the tones) as attenuation is added; real signals do not change.'
  }, {
    h: 'Dynamic range',
    eq: ['Best P_{mix}: where internal distortion equals the noise'],
    txt: 'More attenuation lowers distortion but raises noise. The widest display range is at the mixer level where the two cross.'
  }]
});
Object.assign(LAB_PRAC, {
  tna: ['Draw the path from handset to server and list the capacity and the delay of every hop before changing anything.', 'Find the limiting hop first. Adding spectrum to a cell behind a full backhaul gains nothing.', 'Plan backhaul for the busy-hour peak of all sectors it carries, not the average, and leave growth room.', 'For low-latency services, move the user plane close to the users and measure the result with a round-trip test.', 'Check the radio delay against the standard targets, then the total against what the application needs.'],
  bh: ['Start from the topology and the busy-hour demand of every site.', 'Dimension rings for the failed state: take the worst single failure and require every ring link to carry the rerouted load.', 'Check protection really works by switching a link in a maintenance window and watching the loads.', 'Compute the availability of each site and find the weakest element; it is often an unprotected tail link, not the ring.', 'Plan upgrades for the hop that runs out first, usually the links nearest the core.'],
  dc: ['Start from rack count and per-server bandwidth, then choose the oversubscription that the workloads can tolerate.', 'Check the failed state: with one spine down, what is the ratio and the uplink utilization?', 'Make sure the spine has enough ports for the number of leaves you will have at full build.', 'For jobs with few large flows (storage replication, AI training) check ECMP collisions or use flow-aware load balancing.', 'Choose each optic from the measured fiber length and type, and record it.'],
  tv: ['Choose the mode from the service: many programmes (high bit rate) or reliable portable and mobile reception (robust mode).', 'Set the guard interval from the largest transmitter spacing of the single-frequency network.', 'Predict coverage with terrain data and check against field-strength measurements.', 'Allow for the real channel: add margin to the required C/N for portable and indoor reception.', 'Monitor output power, reflected power and the quality of the signal (MER) at the transmitter.'],
  sa: ['Start wide to find signals, then narrow the span around the one you want.', 'Set the reference level just above the largest signal and let the attenuation follow, then check for internal distortion by adding 10 dB.', 'Lower the RBW to see a weak signal or to separate close ones, and slow the sweep to match.', 'Use the preamplifier or lower attenuation only when the signals are small enough.', 'Record level, frequency and settings together: a level means nothing without the RBW.']
});
export var LAB_UI = {};
export var l2bar = function l2bar(v, max, color) {
  return React.createElement("div", {
    style: {
      height: 8,
      background: '#14191f',
      borderRadius: 2
    }
  }, React.createElement("div", {
    style: {
      width: Math.max(1, Math.min(100, max > 0 ? v / max * 100 : 0)) + '%',
      height: '100%',
      background: color || 'var(--green)',
      borderRadius: 2
    }
  }));
};
export var l2rate = function l2rate(v) {
  return !Number.isFinite(v) ? 'n/a' : v >= 1000 ? (v / 1000).toFixed(1) + ' Gbit/s' : v >= 100 ? v.toFixed(0) + ' Mbit/s' : v.toFixed(1) + ' Mbit/s';
};
LAB_UI.tna = {
  def: TNA.DEF,
  scen: TNA.SCEN,
  calc: function calc(p) {
    return TNA.calc(p);
  },
  tone: function tone() {
    return 'am';
  },
  controls: function controls(p, set, setP) {
    var pre = function pre(g) {
      return setP(function (o) {
        return _objectSpread(_objectSpread({}, o), {}, {
          gen: g,
          bw: TNA.PRE[g].bw,
          se: TNA.PRE[g].se,
          dl: TNA.PRE[g].dl,
          scs: TNA.PRE[g].scs
        });
      });
    };
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Radio access"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(Seg, {
      label: "Radio and core generation",
      value: p.gen,
      options: [['4g', '4G LTE + EPC'], ['5g', '5G NR + 5GC']],
      onChange: pre
    }), React.createElement(LSlider, {
      id: "l2-t-bw",
      label: "Carrier bandwidth",
      value: p.bw,
      min: 5,
      max: 200,
      step: 5,
      unit: "MHz",
      onChange: set('bw')
    }), React.createElement(LSlider, {
      id: "l2-t-se",
      label: "Average spectral efficiency of the cell",
      value: p.se,
      min: 0.5,
      max: 12,
      step: 0.1,
      unit: "bit/s/Hz",
      onChange: set('se')
    }), React.createElement(LSlider, {
      id: "l2-t-dl",
      label: "Downlink share of the carrier",
      value: p.dl,
      min: 40,
      max: 100,
      step: 1,
      unit: "%",
      onChange: set('dl'),
      hint: "100 % for FDD. About 75 % for a TDD 5G carrier."
    }), p.gen === '5g' && React.createElement(LSelect, {
      id: "l2-t-scs",
      label: "Subcarrier spacing",
      value: p.scs,
      options: [[15, '15 kHz (1 ms slot)'], [30, '30 kHz (0.5 ms slot)'], [60, '60 kHz (0.25 ms slot)'], [120, '120 kHz (0.125 ms slot)']],
      onChange: set('scs')
    }), React.createElement(LSlider, {
      id: "l2-t-bler",
      label: "First transmissions needing a retransmission",
      value: p.bler,
      min: 0,
      max: 30,
      step: 1,
      unit: "%",
      onChange: set('bler')
    }))), React.createElement(Box, {
      title: "Cell site and users"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "l2-t-sec",
      label: "Sectors per site",
      value: p.sec,
      min: 1,
      max: 6,
      step: 1,
      onChange: set('sec')
    }), React.createElement(LSlider, {
      id: "l2-t-act",
      label: "Active users per sector (busy hour)",
      value: p.act,
      min: 1,
      max: 60,
      step: 1,
      onChange: set('act')
    }))), React.createElement(Box, {
      title: "Transport, core and internet"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "l2-t-bh",
      label: "Backhaul link per site",
      value: p.bh,
      min: 100,
      max: 100000,
      log: true,
      unit: "Mbit/s",
      onChange: set('bh')
    }), React.createElement(LSlider, {
      id: "l2-t-sites",
      label: "Cell sites behind one core gateway",
      value: p.sites,
      min: 5,
      max: 400,
      step: 5,
      onChange: set('sites')
    }), React.createElement(LSlider, {
      id: "l2-t-core",
      label: "Core gateway capacity",
      value: p.core,
      min: 1,
      max: 1000,
      log: true,
      unit: "Gbit/s",
      onChange: set('core')
    }), React.createElement(LSlider, {
      id: "l2-t-tr",
      label: "Internet transit capacity",
      value: p.transit,
      min: 1,
      max: 1000,
      log: true,
      unit: "Gbit/s",
      onChange: set('transit')
    }), React.createElement(LSlider, {
      id: "l2-t-k1",
      label: "Site to hub (fiber route)",
      value: p.kmBh,
      min: 0.5,
      max: 80,
      step: 0.5,
      unit: "km",
      onChange: set('kmBh')
    }), React.createElement(LSlider, {
      id: "l2-t-k2",
      label: "Hub to core",
      value: p.kmCore,
      min: 1,
      max: 800,
      log: true,
      unit: "km",
      onChange: set('kmCore')
    }), React.createElement(LSlider, {
      id: "l2-t-k3",
      label: "Core to server",
      value: p.kmSrv,
      min: 5,
      max: 10000,
      log: true,
      unit: "km",
      onChange: set('kmSrv')
    }), React.createElement(Check, {
      id: "l2-t-edge",
      label: "Edge UPF near the cell site",
      value: p.edge,
      onChange: set('edge'),
      hint: "Local breakout: no trip to the core, and the server is within 20 km."
    }))));
  },
  view: function view(p, r) {
    var _short = ['Radio', 'RAN node', 'Backhaul', 'Transport', 'Core GW', 'Internet'];
    var steps = [].concat(_toConsumableArray(r.parts.map(function (x, i) {
      return {
        kind: 'd',
        label: _short[i],
        v: x[1],
        color: i === 0 ? '#2f6f8a' : undefined
      };
    })), [{
      kind: 'tot',
      label: 'One way'
    }]);
    var cmp = TNA.compare(p);
    var cap = [f1(r.cell, 0) + ' Mbit/s sector', p.bh + ' Mbit/s link', p.core + ' Gbit/s gateway', p.transit + ' Gbit/s transit'];
    var share = [p.act + ' users', p.sec * p.act + ' users', r.users + ' users', r.users + ' users'];
    var mx = Math.max.apply(Math, _toConsumableArray(r.hops.map(function (h) {
      return h[1];
    })));
    var tgt = p.gen === '4g' ? '3GPP TR 25.913 asks LTE for under 5 ms' : 'ITU-R M.2410 asks 5G eMBB for 4 ms (URLLC 1 ms)';
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Latency: one-way user-plane delay by part"
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Radio interface",
      value: f1(r.air, 2),
      unit: "ms",
      color: "c",
      big: true,
      hint: "Wait for the slot, send, process, retransmit"
    }), React.createElement(Readout, {
      label: "One-way delay",
      value: f1(r.one, 2),
      unit: "ms",
      color: "g",
      big: true
    }), React.createElement(Readout, {
      label: "Round-trip time",
      value: f1(r.rtt, 1),
      unit: "ms",
      color: "g",
      big: true
    }), React.createElement(Readout, {
      label: "Slot length",
      value: f1(r.slot, 3),
      unit: "ms",
      color: "c"
    })), React.createElement("div", {
      className: "mt-3"
    }, React.createElement(Waterfall, {
      steps: steps,
      ylab: "delay (ms)",
      fmt: function fmt(v) {
        return f1(v, 2);
      },
      base: 0,
      aria: "Waterfall of one-way delay: radio, RAN node, backhaul, transport, core gateways, internet, and the total"
    })), React.createElement(Note, null, "Radio interface delay ", f1(r.air, 2), " ms in an unloaded cell. ", tgt, "; those targets cover the radio network only, not the end-to-end path. Fiber adds 5 microseconds per km, so ", f1((p.edge ? 0 : p.kmCore) + p.kmBh + (p.edge ? Math.min(p.kmSrv, 20) : p.kmSrv), 0), " km of route costs ", f1(((p.edge ? 0 : p.kmCore) + p.kmBh + (p.edge ? Math.min(p.kmSrv, 20) : p.kmSrv)) * 0.005, 2), " ms one way.")), React.createElement(Box, {
      title: "Capacity: the rate each user can get at every hop",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: r.bn === 0 ? 'var(--green)' : 'var(--red)'
        }
      }, r.bn === 0 ? 'RADIO-LIMITED' : 'LIMITED BY ' + r.hops[r.bn][0].toUpperCase())
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "User rate (smallest hop)",
      value: f1(r.rate, 1),
      unit: "Mbit/s",
      color: r.bn === 0 ? 'g' : 'r',
      big: true
    }), React.createElement(Readout, {
      label: "Sector capacity",
      value: f1(r.cell, 0),
      unit: "Mbit/s",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Backhaul to fill all sectors",
      value: f1(r.bhNeed, 0),
      unit: "Mbit/s",
      color: r.bhNeed > p.bh ? 'r' : 'g'
    }), React.createElement(Readout, {
      label: "Core to fill all sites",
      value: f1(r.coreNeed, 1),
      unit: "Gbit/s",
      color: r.coreNeed > p.core ? 'r' : 'g'
    })), React.createElement("div", {
      className: "mt-3 grid gap-2 grid-cols-[minmax(0,1fr)]"
    }, r.hops.map(function (h, i) {
      return React.createElement("div", {
        key: i,
        className: "inset px-3 py-2",
        style: {
          borderColor: i === r.bn ? 'var(--red)' : undefined
        }
      }, React.createElement("div", {
        className: "flex flex-wrap items-baseline gap-x-3 gap-y-0.5"
      }, React.createElement("span", {
        className: "text-[13px] ".concat(i === r.bn ? 'r' : '')
      }, h[0]), React.createElement("span", {
        className: "d text-[11.5px]"
      }, cap[i], ", shared by ", share[i]), React.createElement("span", {
        className: "mono ml-auto text-[14px]",
        style: {
          color: i === r.bn ? 'var(--red)' : 'var(--green)'
        }
      }, l2rate(h[1]))), React.createElement("div", {
        className: "mt-1"
      }, l2bar(h[1], mx, i === r.bn ? 'var(--red)' : 'var(--green)')));
    })), React.createElement(Note, null, "Each hop is divided among every active user behind it, with all sectors equally busy. The smallest value is the rate a user gets; upgrading any other hop changes nothing.")), React.createElement(Box, {
      title: "4G, 5G and 5G with an edge UPF on the same transport network"
    }, React.createElement(MiniTable, {
      cols: ['Option', 'Radio delay (ms)', 'One-way (ms)', 'Round trip (ms)', 'Sector (Mbit/s)', 'User rate (Mbit/s)'],
      minW: 520,
      rows: cmp.map(function (c) {
        return [c[0], f1(c[1].air, 2), f1(c[1].one, 2), f1(c[1].rtt, 1), f1(c[1].cell, 0), f1(c[1].rate, 1)];
      }),
      hi: p.gen === '4g' ? 0 : p.edge ? 2 : 1
    }), React.createElement(Note, null, "The comparison keeps your backhaul, core, internet and distance settings and changes only the radio and the user-plane placement.")));
  }
};
export function BhDiagram(_ref170) {
  var p = _ref170.p,
    r = _ref170.r;
  var cx = 300,
    cy = 235,
    R = 105,
    ang = function ang(i) {
      return (-90 + 72 * i) * Math.PI / 180;
    },
    hub = function hub(i) {
      return [cx + R * Math.cos(ang(i)), cy + R * Math.sin(ang(i))];
    };
  var colr = function colr(l) {
    return l.dead ? '#59616b' : l.util > 1 ? 'var(--red)' : l.util > 0.7 ? 'var(--amber)' : 'var(--green)';
  };
  var wid = function wid(l) {
    return l.dead ? 2 : 2 + 4 * Math.min(1.2, l.util);
  };
  var sitePos = BHN.SITES.map(function (s, i) {
    var h = hub(s[1]),
      u = [Math.cos(ang(s[1])), Math.sin(ang(s[1]))],
      v = [-u[1], u[0]],
      sib = BHN.SITES.filter(function (x) {
        return x[1] === s[1];
      }),
      j = sib.indexOf(s),
      off = (j - (sib.length - 1) / 2) * 52;
    return [h[0] + u[0] * 78 + v[0] * off, h[1] + u[1] * 78 + v[1] * off];
  });
  var failedHub = /^h\d$/.test(p.fail) ? +p.fail[1] : 0;
  return React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("svg", {
    viewBox: "0 0 600 450",
    role: "img",
    "aria-label": "Ring of hub sites around the core with seven tail sites; link colour shows utilization and a failed element is crossed out",
    style: {
      width: '100%',
      height: 'auto',
      maxHeight: 480,
      display: 'block'
    }
  }, [0, 1, 2, 3, 4].map(function (i) {
    var l = r.links['r' + i],
      a = hub(i),
      b = hub((i + 1) % 5),
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      out = [m[0] - cx, m[1] - cy],
      n = Math.hypot(out[0], out[1]),
      lx = m[0] + out[0] / n * 16,
      ly = m[1] + out[1] / n * 16;
    return React.createElement("g", {
      key: 'r' + i
    }, React.createElement("line", {
      x1: a[0],
      y1: a[1],
      x2: b[0],
      y2: b[1],
      stroke: colr(l),
      strokeWidth: wid(l),
      strokeDasharray: l.dead ? '6 5' : undefined,
      strokeLinecap: "round"
    }), React.createElement("text", {
      x: lx,
      y: ly + 3,
      fontSize: "11",
      textAnchor: "middle",
      fill: l.dead ? 'var(--red)' : 'var(--ink)',
      fontFamily: "var(--mono)",
      style: HALO
    }, l.dead ? 'r' + i + ' DOWN' : 'r' + i + '  ' + f1(l.load, 0)));
  }), BHN.SITES.map(function (s, i) {
    var l = r.links['t' + (i + 1)],
      a = hub(s[1]),
      b = sitePos[i],
      st = r.sites[i];
    return React.createElement("g", {
      key: 't' + i
    }, React.createElement("line", {
      x1: a[0],
      y1: a[1],
      x2: b[0],
      y2: b[1],
      stroke: colr(l),
      strokeWidth: Math.max(1.5, wid(l) * 0.7),
      strokeDasharray: l.dead ? '4 4' : undefined
    }), React.createElement("circle", {
      cx: b[0],
      cy: b[1],
      r: "13",
      fill: "#0c0f12",
      stroke: st.iso ? 'var(--red)' : st.alt ? 'var(--amber)' : 'var(--green)',
      strokeWidth: "2"
    }), React.createElement("text", {
      x: b[0],
      y: b[1] + 3.5,
      fontSize: "10.5",
      textAnchor: "middle",
      fill: "var(--ink)",
      fontFamily: "var(--mono)"
    }, s[0]), React.createElement("text", {
      x: b[0],
      y: b[1] + (b[1] > cy ? 27 : -18),
      fontSize: "10",
      textAnchor: "middle",
      fill: st.iso ? 'var(--red)' : 'var(--dim)',
      fontFamily: "var(--mono)",
      style: HALO
    }, st.iso ? 'cut off' : f1(st.carried, 0) + (st.carried < st.d - 0.5 ? ' of ' + f1(st.d, 0) : '')));
  }), [1, 2, 3, 4].map(function (i) {
    var h = hub(i),
      dead = failedHub === i;
    return React.createElement("g", {
      key: 'h' + i
    }, React.createElement("circle", {
      cx: h[0],
      cy: h[1],
      r: "16",
      fill: "#0c0f12",
      stroke: dead ? 'var(--red)' : 'var(--cyan)',
      strokeWidth: "2"
    }), React.createElement("text", {
      x: h[0],
      y: h[1] + 4,
      fontSize: "11.5",
      textAnchor: "middle",
      fill: dead ? 'var(--red)' : 'var(--cyan)',
      fontFamily: "var(--mono)"
    }, dead ? '✕' : 'H' + i));
  }), React.createElement("g", null, React.createElement("rect", {
    x: hub(0)[0] - 18,
    y: hub(0)[1] - 18,
    width: "36",
    height: "36",
    fill: "#0c0f12",
    stroke: "var(--green)",
    strokeWidth: "2"
  }), React.createElement("text", {
    x: hub(0)[0],
    y: hub(0)[1] + 4,
    fontSize: "12",
    textAnchor: "middle",
    fill: "var(--green)",
    fontFamily: "var(--mono)"
  }, "CORE")), React.createElement("text", {
    x: "14",
    y: "438",
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, "Link colour: green under 70 %, amber 70 to 100 %, red overloaded, grey broken. Numbers are Mbit/s.")));
}
LAB_UI.bh = {
  def: BHN.DEF,
  scen: BHN.SCEN,
  calc: function calc(p) {
    return BHN.calc(p);
  },
  tone: function tone(p, r) {
    return r.iso.length || r.over.length ? 'r' : 'am';
  },
  controls: function controls(p, set) {
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Failure and protection"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "l2-b-fail",
      label: "What fails",
      value: p.fail,
      options: BHN.FAIL,
      onChange: set('fail')
    }), React.createElement(Check, {
      id: "l2-b-prot",
      label: "Ring protection on",
      value: p.prot,
      onChange: set('prot'),
      hint: "Off: traffic stays on its normal path and is lost if that path is cut."
    }))), React.createElement(Box, {
      title: "Traffic and link capacity"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "l2-b-dem",
      label: "Average site demand",
      value: p.dem,
      min: 10,
      max: 300,
      step: 5,
      unit: "Mbit/s",
      onChange: set('dem')
    }), React.createElement(LSlider, {
      id: "l2-b-grow",
      label: "Traffic growth factor",
      value: p.grow,
      min: 1,
      max: 6,
      step: 0.5,
      unit: "x",
      onChange: set('grow')
    }), React.createElement(LSlider, {
      id: "l2-b-capr",
      label: "Ring link capacity",
      value: p.capR,
      min: 100,
      max: 5000,
      log: true,
      unit: "Mbit/s",
      onChange: set('capR')
    }), React.createElement(LSlider, {
      id: "l2-b-capt",
      label: "Tail link capacity",
      value: p.capT,
      min: 50,
      max: 2000,
      log: true,
      unit: "Mbit/s",
      onChange: set('capT')
    }))), React.createElement(Box, {
      title: "Hop availability (multipath fading)"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "l2-b-f",
      label: "Frequency",
      value: p.f,
      options: [[7, '7 GHz'], [11, '11 GHz'], [15, '15 GHz'], [18, '18 GHz'], [23, '23 GHz'], [38, '38 GHz']],
      onChange: set('f')
    }), React.createElement(LSlider, {
      id: "l2-b-fm",
      label: "Fade margin of every hop",
      value: p.FM,
      min: 15,
      max: 50,
      step: 1,
      unit: "dB",
      onChange: set('FM')
    }), React.createElement(LSlider, {
      id: "l2-b-kr",
      label: "Ring hop length",
      value: p.kmR,
      min: 1,
      max: 30,
      step: 0.5,
      unit: "km",
      onChange: set('kmR')
    }), React.createElement(LSlider, {
      id: "l2-b-kt",
      label: "Tail hop length",
      value: p.kmT,
      min: 0.5,
      max: 20,
      step: 0.5,
      unit: "km",
      onChange: set('kmT')
    }), React.createElement(LSelect, {
      id: "l2-b-a",
      label: "Terrain",
      value: p.A,
      options: [[4, 'Smooth, over water (A = 4)'], [1, 'Average (A = 1)'], [0.25, 'Mountainous (A = 0.25)']],
      onChange: set('A')
    }), React.createElement(LSelect, {
      id: "l2-b-b",
      label: "Climate",
      value: p.B,
      options: [[0.5, 'Hot and humid (B = 0.5)'], [0.25, 'Average (B = 0.25)'], [0.125, 'Dry (B = 0.125)']],
      onChange: set('B')
    }), React.createElement(LSlider, {
      id: "l2-b-ueq",
      label: "Equipment unavailability per hop",
      value: p.ueq,
      min: 0,
      max: 200,
      step: 5,
      unit: "ppm",
      onChange: set('ueq')
    }))));
  },
  view: function view(p, r) {
    var rows = r.sites.map(function (s) {
      return [s.id, s.hub, f1(s.d, 0), s.iso ? 'none' : [s.tail].concat(s.path).join(' > '), f1(s.carried, 0), s.iso ? 'CUT OFF' : s.carried < s.d - 0.5 ? 'CONGESTED' : s.alt ? 'REROUTED' : 'normal'];
    });
    var ringRows = [0, 1, 2, 3, 4].map(function (i) {
      var l = r.links['r' + i];
      return ['r' + i, ['C-H1', 'H1-H2', 'H2-H3', 'H3-H4', 'H4-C'][i], f1(l.load, 0), String(l.cap), l.dead ? 'down' : f1(l.util * 100, 0) + ' %'];
    });
    var nines = function nines(a) {
      var u = 1 - a / 100;
      return u <= 0 ? 'n/a' : f1(-Math.log10(u), 1);
    };
    var okRing = p.capR >= r.need - 1e-9;
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Backhaul ring",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: r.iso.length || r.over.length ? 'var(--red)' : 'var(--green)'
        }
      }, r.iso.length ? r.iso.length + ' CUT OFF' : r.over.length ? 'OVERLOADED' : 'ALL TRAFFIC CARRIED')
    }, React.createElement(BhDiagram, {
      p: p,
      r: r
    }), React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Offered traffic",
      value: f1(r.offered, 0),
      unit: "Mbit/s",
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Carried",
      value: f1(r.carried, 0),
      unit: "Mbit/s",
      color: r.lost > 0.5 ? 'r' : 'g',
      big: true
    }), React.createElement(Readout, {
      label: "Lost",
      value: f1(r.lost, 0),
      unit: "Mbit/s",
      color: r.lost > 0.5 ? 'r' : 'g'
    }), React.createElement(Readout, {
      label: "Ring capacity for the worst single failure",
      value: f1(r.need, 0),
      unit: "Mbit/s",
      color: okRing ? 'g' : 'r',
      hint: 'Worst case: ' + BHN.failName(r.worst)
    })), React.createElement(Note, null, okRing ? 'The ring link capacity covers the worst single failure (' + BHN.failName(r.worst) + ').' : 'The ring link capacity of ' + p.capR + ' Mbit/s is below the ' + f1(r.need, 0) + ' Mbit/s that the worst single failure (' + BHN.failName(r.worst) + ') puts on one link.')), React.createElement(Box, {
      title: "Sites"
    }, React.createElement(MiniTable, {
      cols: ['Site', 'Hub', 'Demand (Mbit/s)', 'Path to the core', 'Carried (Mbit/s)', 'State'],
      rows: rows,
      minW: 560
    })), React.createElement(Box, {
      title: "Ring links"
    }, React.createElement(MiniTable, {
      cols: ['Link', 'Between', 'Load (Mbit/s)', 'Capacity (Mbit/s)', 'Utilization'],
      rows: ringRows,
      minW: 420
    })), React.createElement(Box, {
      title: "Availability of each site with the ring intact"
    }, React.createElement(MiniTable, {
      cols: ['Site', 'Hops (normal / other way)', 'No protection', 'Downtime', 'With ring protection', 'Downtime'],
      minW: 640,
      rows: r.av.map(function (a) {
        return [a.id, a.nP + ' / ' + a.nA, a.a0.toFixed(5) + ' %  (' + nines(a.a0) + ' nines)', f1(a.m0, 1) + ' min/yr', a.a1.toFixed(5) + ' %  (' + nines(a.a1) + ' nines)', f1(a.m1, 1) + ' min/yr'];
      })
    }), React.createElement(Note, null, "One ring hop is down ", f1(r.Ur * 525960, 1), " minutes a year and one tail hop ", f1(r.Ut * 525960, 1), " minutes (multipath plus equipment). Protection multiplies the unavailability of the two ring paths, so what is left is mainly the unprotected tail link. Rain outage is not included.")));
  }
};
export var l2freq = function l2freq(mhz, span) {
  var dp = span >= 100 ? 1 : span >= 10 ? 2 : span >= 1 ? 3 : 4;
  return mhz >= 1000 ? (mhz / 1000).toFixed(dp + 1) + ' GHz' : mhz >= 1 ? mhz.toFixed(dp) + ' MHz' : (mhz * 1000).toFixed(Math.max(1, dp - 1)) + ' kHz';
};
export var l2hz = function l2hz(h) {
  return h >= 1e6 ? h / 1e6 + ' MHz' : h >= 1e3 ? h / 1e3 + ' kHz' : h + ' Hz';
};
export function DcDiagram(_ref171) {
  var p = _ref171.p,
    r = _ref171.r;
  var nL = Math.min(p.nLeaf, 8),
    nS = Math.min(p.upl, 8),
    W = 600,
    H = 300,
    sx = function sx(i) {
      return 60 + (i + 0.5) * (W - 200) / nS;
    },
    lx = function lx(i) {
      return 40 + (i + 0.5) * (W - 190) / nL;
    };
  var dead = function dead(j) {
      return j >= p.upl - p.fail;
    },
    col = r.util > 1 ? 'var(--red)' : r.util > 0.7 ? 'var(--amber)' : 'var(--green)';
  return React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Leaf-spine fabric: spine switches on top, leaf switches below, servers under each leaf, and a border leaf on the right",
    style: {
      width: '100%',
      height: 'auto',
      maxHeight: 340,
      display: 'block'
    }
  }, Array.from({
    length: nL
  }).map(function (_, i) {
    return Array.from({
      length: nS
    }).map(function (_, j) {
      return React.createElement("line", {
        key: i + '-' + j,
        x1: lx(i),
        y1: 150,
        x2: sx(j),
        y2: 52,
        stroke: dead(j) ? '#59616b' : col,
        strokeWidth: "1.1",
        strokeDasharray: dead(j) ? '3 4' : undefined,
        opacity: dead(j) ? 0.6 : 0.75
      });
    });
  }), Array.from({
    length: nS
  }).map(function (_, j) {
    return React.createElement("line", {
      key: 'b' + j,
      x1: W - 52,
      y1: 150,
      x2: sx(j),
      y2: 52,
      stroke: dead(j) ? '#59616b' : 'var(--cyan)',
      strokeWidth: "1",
      strokeDasharray: dead(j) ? '3 4' : '2 3',
      opacity: ".55"
    });
  }), Array.from({
    length: nS
  }).map(function (_, j) {
    return React.createElement("g", {
      key: 's' + j
    }, React.createElement("rect", {
      x: sx(j) - 24,
      y: 36,
      width: "48",
      height: "22",
      fill: "#0c0f12",
      stroke: dead(j) ? 'var(--red)' : 'var(--cyan)',
      strokeWidth: "1.6"
    }), React.createElement("text", {
      x: sx(j),
      y: 51,
      fontSize: "11",
      textAnchor: "middle",
      fill: dead(j) ? 'var(--red)' : 'var(--cyan)',
      fontFamily: "var(--mono)"
    }, dead(j) ? '✕ S' + (j + 1) : 'S' + (j + 1)));
  }), Array.from({
    length: nL
  }).map(function (_, i) {
    var ns = Math.min(p.srv, 6);
    return React.createElement("g", {
      key: 'l' + i
    }, React.createElement("rect", {
      x: lx(i) - 22,
      y: 150,
      width: "44",
      height: "20",
      fill: "#0c0f12",
      stroke: "var(--green)",
      strokeWidth: "1.6"
    }), React.createElement("text", {
      x: lx(i),
      y: 164,
      fontSize: "10.5",
      textAnchor: "middle",
      fill: "var(--green)",
      fontFamily: "var(--mono)"
    }, "L", i + 1), Array.from({
      length: ns
    }).map(function (_, k) {
      var x = lx(i) - ns * 5 + k * 10 + 2;
      return React.createElement("g", {
        key: k
      }, React.createElement("line", {
        x1: lx(i),
        y1: 170,
        x2: x + 3,
        y2: 222,
        stroke: "#2a323b"
      }), React.createElement("rect", {
        x: x,
        y: 222,
        width: "6",
        height: "14",
        fill: "#2f6f8a"
      }));
    }), React.createElement("text", {
      x: lx(i),
      y: 254,
      fontSize: "9.5",
      textAnchor: "middle",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, p.srv, " srv"));
  }), React.createElement("rect", {
    x: W - 92,
    y: 150,
    width: "80",
    height: "22",
    fill: "#0c0f12",
    stroke: "var(--cyan)",
    strokeWidth: "1.6"
  }), React.createElement("text", {
    x: W - 52,
    y: 165,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--cyan)",
    fontFamily: "var(--mono)"
  }, "BORDER"), React.createElement("text", {
    x: W - 52,
    y: 188,
    fontSize: "9.5",
    textAnchor: "middle",
    fill: "var(--dim)",
    fontFamily: "var(--mono)"
  }, f1(r.bord, 0), " Gbit/s out"), React.createElement("text", {
    x: "10",
    y: 290,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--sans)"
  }, p.nLeaf > 8 || p.upl > 8 ? "Showing ".concat(nL, " of ").concat(p.nLeaf, " leaves and ").concat(nS, " of ").concat(p.upl, " spines. ") : '', "Each leaf has one link to every spine. Colour: uplink load.")));
}
LAB_UI.dc = {
  def: DCN.DEF,
  scen: DCN.SCEN,
  calc: function calc(p) {
    return DCN.calc(p);
  },
  tone: function tone(p, r) {
    return r.util > 1 || r.bUtil > 1 ? 'r' : 'am';
  },
  controls: function controls(p, set) {
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Fabric"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "l2-d-nl",
      label: "Leaf switches",
      value: p.nLeaf,
      min: 2,
      max: 64,
      step: 1,
      onChange: set('nLeaf')
    }), React.createElement(LSlider, {
      id: "l2-d-sv",
      label: "Servers per leaf",
      value: p.srv,
      min: 4,
      max: 64,
      step: 1,
      onChange: set('srv')
    }), React.createElement(Seg, {
      label: "Server link speed",
      value: p.nic,
      options: DCN.NIC.map(function (v) {
        return [v, v + 'G'];
      }),
      onChange: set('nic')
    }), React.createElement(LSlider, {
      id: "l2-d-up",
      label: "Uplinks per leaf (one to each spine)",
      value: p.upl,
      min: 2,
      max: 16,
      step: 1,
      onChange: set('upl')
    }), React.createElement(Seg, {
      label: "Uplink speed",
      value: p.uplG,
      options: DCN.UPL.map(function (v) {
        return [v, v + 'G'];
      }),
      onChange: set('uplG')
    }), React.createElement(Seg, {
      label: "Ports on a spine switch",
      value: p.rad,
      options: DCN.RAD.map(function (v) {
        return [v, String(v)];
      }),
      onChange: set('rad')
    }), React.createElement(LSlider, {
      id: "l2-d-fl",
      label: "Spines failed",
      value: p.fail,
      min: 0,
      max: Math.max(1, p.upl),
      step: 1,
      onChange: set('fail')
    }))), React.createElement(Box, {
      title: "Traffic"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "l2-d-ld",
      label: "Server link load",
      value: p.load,
      min: 5,
      max: 100,
      step: 5,
      unit: "%",
      onChange: set('load')
    }), React.createElement(LSlider, {
      id: "l2-d-lv",
      label: "Traffic that leaves the rack",
      value: p.leave,
      min: 0,
      max: 100,
      step: 5,
      unit: "%",
      onChange: set('leave')
    }), React.createElement(LSlider, {
      id: "l2-d-ex",
      label: "Traffic that leaves the data center",
      value: p.ext,
      min: 0,
      max: 100,
      step: 5,
      unit: "%",
      onChange: set('ext')
    }), React.createElement(LSlider, {
      id: "l2-d-fw",
      label: "Large flows from one leaf (ECMP test)",
      value: p.flows,
      min: 1,
      max: 16,
      step: 1,
      onChange: set('flows')
    }), React.createElement(LSlider, {
      id: "l2-d-bl",
      label: "Border router links",
      value: p.bl,
      min: 1,
      max: 32,
      step: 1,
      onChange: set('bl')
    }), React.createElement(Seg, {
      label: "Border link speed",
      value: p.blG,
      options: [[100, '100G'], [400, '400G']],
      onChange: set('blG')
    }))), React.createElement(Box, {
      title: "Cable lengths"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "l2-d-ds",
      label: "Server to leaf",
      value: p.dServ,
      min: 0.5,
      max: 500,
      log: true,
      unit: "m",
      onChange: set('dServ')
    }), React.createElement(LSlider, {
      id: "l2-d-df",
      label: "Leaf to spine",
      value: p.dFab,
      min: 1,
      max: 5000,
      log: true,
      unit: "m",
      onChange: set('dFab')
    }))));
  },
  view: function view(p, r) {
    var ovsTxt = Number.isFinite(r.ovs) ? f1(r.ovs, 2) + ' : 1' : 'isolated';
    var pcPts = Array.from({
      length: Math.max(2, Math.min(24, r.live + 4))
    }, function (_, i) {
      return [i + 1, DCN.collide(i + 1, r.live) * 100];
    });
    var cap = [['Server bandwidth per leaf', r.down, 'var(--cyan)'], ['Uplink capacity, intact', r.upI, 'var(--green)'], ['Uplink capacity now', r.up, r.fail ? 'var(--amber)' : 'var(--green)'], ['Inter-rack traffic offered', r.offered, r.util > 1 ? 'var(--red)' : 'var(--cyan)']];
    var mx = Math.max.apply(Math, _toConsumableArray(cap.map(function (c) {
      return c[1];
    })));
    var optRows = [['Server to leaf', p.dServ + ' m', r.oS, r.srvLinks], ['Leaf to spine', p.dFab + ' m', r.oF, r.fabLinks]].map(function (x) {
      return [x[0], x[1], x[2] ? x[2].name : 'none standard', x[2] ? x[2].medium : '', x[2] ? l2f(x[2].reach >= 1000 ? x[2].reach / 1000 : x[2].reach, 0) + (x[2].reach >= 1000 ? ' km' : ' m') : '', String(x[3])];
    });
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Leaf-spine fabric",
      right: React.createElement("span", {
        className: "mono text-[12px]",
        style: {
          color: r.util > 1 || r.live === 0 ? 'var(--red)' : 'var(--green)'
        }
      }, r.live === 0 ? 'ISOLATED' : r.util > 1 ? 'UPLINKS OVERLOADED' : 'WITHIN CAPACITY')
    }, React.createElement(DcDiagram, {
      p: p,
      r: r
    }), React.createElement("div", {
      className: "mt-3"
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Servers",
      value: String(r.servers),
      color: "c",
      big: true
    }), React.createElement(Readout, {
      label: "Oversubscription",
      value: ovsTxt,
      color: r.ovs > 4 ? 'r' : r.ovs > 2 ? 'a' : 'g',
      big: true,
      hint: 'Intact: ' + f1(r.ovsI, 2) + ' : 1'
    }), React.createElement(Readout, {
      label: "Uplink utilization",
      value: Number.isFinite(r.util) ? f1(r.util * 100, 0) : 'n/a',
      unit: "%",
      color: r.util > 1 ? 'r' : r.util > 0.7 ? 'a' : 'g',
      big: true
    }), React.createElement(Readout, {
      label: "Bisection bandwidth",
      value: f1(r.bis, 2),
      unit: "Tbit/s",
      color: "c",
      big: true,
      hint: 'Intact: ' + f1(r.bisI, 2) + ' Tbit/s'
    }), React.createElement(Readout, {
      label: "Worst-case inter-rack rate per server",
      value: f1(r.perSrv, 1),
      unit: "Gbit/s",
      color: "c"
    }), React.createElement(Readout, {
      label: "Spine ports used (each spine)",
      value: r.spineUsed + ' of ' + p.rad,
      color: r.spineUsed > p.rad ? 'r' : 'g'
    }), React.createElement(Readout, {
      label: "Leaf ports",
      value: String(r.leafPorts),
      color: "c"
    }), React.createElement(Readout, {
      label: "Border utilization",
      value: f1(r.bUtil * 100, 0),
      unit: "%",
      color: r.bUtil > 1 ? 'r' : 'g'
    })))), React.createElement(Box, {
      title: "Bandwidth on one leaf (Gbit/s)"
    }, React.createElement("div", {
      className: "grid gap-2 grid-cols-[minmax(0,1fr)]"
    }, cap.map(function (c, i) {
      return React.createElement("div", {
        key: i
      }, React.createElement("div", {
        className: "flex justify-between text-[12.5px]"
      }, React.createElement("span", null, c[0]), React.createElement("span", {
        className: "mono",
        style: {
          color: c[2]
        }
      }, f1(c[1], 0))), l2bar(c[1], mx, c[2]));
    })), React.createElement(Note, null, "Oversubscription = ", r.down, " / ", r.upI, " = ", f1(r.ovsI, 2), " : 1 with every spine up. Inter-rack traffic offered to the uplinks is ", r.down, " x ", p.load, " % x ", p.leave, " % = ", f1(r.offered, 0), " Gbit/s per leaf.")), React.createElement(Box, {
      title: "Optics and cabling"
    }, React.createElement(MiniTable, {
      cols: ['Link', 'Length', 'Module', 'Medium', 'Reach', 'Links'],
      rows: optRows,
      minW: 520
    }), React.createElement(Note, null, r.modules, " transceivers or cable ends in total (", r.srvLinks, " server links and ", r.fabLinks, " fabric links, two ends each). Each module is the shortest-reach standard type that covers the length. Passive copper cable is a typical vendor limit, not a standard.")), React.createElement(Box, {
      title: "Equal-cost multipath: chance that large flows share an uplink"
    }, React.createElement(XYChart, {
      series: [{
        pts: pcPts,
        color: 'var(--amber)',
        label: 'Probability of a collision (' + r.live + ' working uplinks)'
      }],
      marks: [{
        x: Math.min(p.flows, pcPts.length),
        y: r.pc * 100,
        label: f1(r.pc * 100, 0) + ' %',
        color: 'var(--green)'
      }],
      xlab: "Number of large flows",
      ylab: "Collision probability (%)",
      ymin: 0,
      ymax: 100,
      xmin: 1,
      aria: "Probability that at least two of n flows hash onto the same uplink"
    }), React.createElement(Note, null, "With ", p.flows, " large flow", p.flows > 1 ? 's' : '', " on ", r.live, " uplinks the chance that two share an uplink is ", f1(r.pc * 100, 1), " %. The fabric can be mostly idle and still have one congested link.")), React.createElement(Box, {
      title: "How big can it grow? (maximum servers with a non-blocking design)"
    }, React.createElement(MiniTable, {
      cols: ['Switch ports k', 'Two tiers (k squared / 2)', 'Three tiers, fat-tree (k cubed / 4)'],
      rows: DCN.RAD.map(function (k) {
        return [String(k), String(k * k / 2), String(Math.pow(k, 3) / 4)];
      }),
      hi: DCN.RAD.indexOf(p.rad),
      minW: 380
    }), React.createElement(Note, null, "Clos (1953) showed how to build a larger switch from smaller ones. The fat-tree of Al-Fares, Loukissas and Vahdat (2008) uses k-port switches at three tiers to connect k cubed / 4 hosts.")));
  }
};
LAB_UI.tv = {
  def: TVB.DEF,
  scen: TVB.SCEN,
  calc: function calc(p) {
    return TVB.calc(p);
  },
  tone: function tone() {
    return 'am';
  },
  controls: function controls(p, set) {
    var F = TVB.FFT.find(function (x) {
      return x[0] === p.fft;
    });
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "DVB-T2 mode"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(Seg, {
      label: "Channel width",
      value: p.bw,
      options: [[6, '6 MHz'], [7, '7 MHz'], [8, '8 MHz']],
      onChange: set('bw')
    }), React.createElement(LSelect, {
      id: "l2-v-fft",
      label: "FFT size",
      value: p.fft,
      options: TVB.FFT.map(function (x) {
        return [x[0], x[0].toUpperCase() + ' (' + x[1] + ' points)'];
      }),
      onChange: set('fft')
    }), F[3] && React.createElement(Check, {
      id: "l2-v-ext",
      label: "Extended carrier mode",
      value: p.ext,
      onChange: set('ext'),
      hint: F[2] + ' carriers normal, ' + F[3] + ' extended'
    }), React.createElement(LSelect, {
      id: "l2-v-gi",
      label: "Guard interval",
      value: p.gi,
      options: TVB.GI.map(function (x) {
        return [x[0], x[0]];
      }),
      onChange: set('gi')
    }), React.createElement(LSelect, {
      id: "l2-v-pp",
      label: "Pilot pattern",
      value: p.pp,
      options: TVB.PP.map(function (x) {
        return [x[0], x[0] + ' (about ' + f1(x[1] * 100, 1) + ' % scattered pilots)'];
      }),
      onChange: set('pp')
    }), React.createElement(Seg, {
      label: "Constellation",
      value: p.mb,
      options: TVB.MOD.map(function (x) {
        return [x[0], x[1]];
      }),
      onChange: set('mb')
    }), React.createElement(LSelect, {
      id: "l2-v-cr",
      label: "Code rate",
      value: p.cr,
      options: TVB.CR.map(function (x) {
        return [x[0], x[0]];
      }),
      onChange: set('cr')
    }), React.createElement(LSlider, {
      id: "l2-v-mg",
      label: "Margin for the real channel",
      value: p.margin,
      min: 0,
      max: 12,
      step: 0.5,
      unit: "dB",
      onChange: set('margin')
    }))), React.createElement(Box, {
      title: "Programmes"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(Seg, {
      label: "Picture format",
      value: p.vf,
      options: [['sd', 'SD'], ['hd', 'HD'], ['uhd', 'UHD']],
      onChange: set('vf')
    }), React.createElement(Seg, {
      label: "Video codec",
      value: p.codec,
      options: [['mpeg2', 'MPEG-2'], ['avc', 'AVC (H.264)'], ['hevc', 'HEVC (H.265)']],
      onChange: set('codec')
    }))), React.createElement(Box, {
      title: "Transmitter"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "l2-v-pt",
      label: "Transmitter output power",
      value: p.ptx,
      min: 0.05,
      max: 50,
      log: true,
      unit: "kW",
      onChange: set('ptx')
    }), React.createElement(LSlider, {
      id: "l2-v-ls",
      label: "Feeder and combiner loss",
      value: p.loss,
      min: 0,
      max: 8,
      step: 0.5,
      unit: "dB",
      onChange: set('loss')
    }), React.createElement(LSlider, {
      id: "l2-v-gt",
      label: "Antenna gain",
      value: p.gt,
      min: 0,
      max: 18,
      step: 0.5,
      unit: "dBd",
      onChange: set('gt')
    }), React.createElement(LSlider, {
      id: "l2-v-hb",
      label: "Antenna height",
      value: p.hb,
      min: 20,
      max: 350,
      step: 5,
      unit: "m",
      onChange: set('hb')
    }), React.createElement(LSlider, {
      id: "l2-v-f",
      label: "Frequency",
      value: p.f,
      min: 174,
      max: 862,
      step: 1,
      unit: "MHz",
      onChange: set('f')
    }), React.createElement(LSelect, {
      id: "l2-v-env",
      label: "Surroundings",
      value: p.env,
      options: TVB.ENV.map(function (x) {
        return [x[0], x[1]];
      }),
      onChange: set('env')
    }))), React.createElement(Box, {
      title: "Receiver"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "l2-v-gr",
      label: "Receive antenna gain",
      value: p.gr,
      min: 0,
      max: 16,
      step: 0.5,
      unit: "dBd",
      onChange: set('gr')
    }), React.createElement(LSlider, {
      id: "l2-v-lf",
      label: "Down-lead loss",
      value: p.lf,
      min: 0,
      max: 8,
      step: 0.5,
      unit: "dB",
      onChange: set('lf')
    }), React.createElement(LSlider, {
      id: "l2-v-nf",
      label: "Receiver noise figure",
      value: p.nf,
      min: 3,
      max: 10,
      step: 0.5,
      unit: "dB",
      onChange: set('nf')
    }), React.createElement(LSelect, {
      id: "l2-v-loc",
      label: "Locations to serve",
      value: p.loc,
      options: [[70, '70 % of locations'], [90, '90 % of locations'], [95, '95 % of locations'], [99, '99 % of locations']],
      onChange: set('loc')
    }), React.createElement(LSlider, {
      id: "l2-v-sg",
      label: "Location variation (standard deviation)",
      value: p.sig,
      min: 2,
      max: 9,
      step: 0.5,
      unit: "dB",
      onChange: set('sig')
    }))));
  },
  view: function view(p, r) {
    var dist = Array.from({
        length: 120
      }, function (_, i) {
        return 1 + i * 1;
      }),
      eP = dist.map(function (d) {
        return [d, r.E(d)];
      });
    var modName = TVB.MOD.find(function (x) {
      return x[0] === p.mb;
    })[1];
    var modPts = TVB.MOD.map(function (m, mi) {
      return {
        label: m[1],
        color: ['var(--dim)', 'var(--cyan)', 'var(--amber)', 'var(--green)'][mi],
        w: 1.6,
        pts: TVB.CR.map(function (c) {
          var o = TVB.ofdm(_objectSpread(_objectSpread({}, p), {}, {
            mb: m[0],
            cr: c[0]
          }));
          return [o.cn, o.rate];
        })
      };
    });
    var stage = [['Studio', 'Programmes and playout'], ['Encoder', r.v == null ? 'not practical' : f1(r.v, 1) + ' Mbit/s per programme'], ['Multiplexer', r.nsvc + ' programme' + (r.nsvc === 1 ? '' : 's') + ' in ' + f1(r.usable, 1) + ' Mbit/s'], ['Modulator', modName + ' ' + p.cr + ', ' + p.fft.toUpperCase() + ', ' + p.gi], ['Transmitter', f1(r.erpkW, 2) + ' kW ERP'], ['Receiver', 'needs ' + f1(r.ereq, 1) + ' dBuV/m']];
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "From studio to receiver"
    }, React.createElement("div", {
      className: "grid gap-2 grid-cols-2 md:grid-cols-6"
    }, stage.map(function (s, i) {
      return React.createElement("div", {
        key: i,
        className: "inset px-2 py-2 min-w-0"
      }, React.createElement("div", {
        className: "lab"
      }, i + 1, ". ", s[0]), React.createElement("div", {
        className: "text-[12.5px] leading-snug mt-0.5 break-words"
      }, s[1]));
    })), React.createElement("div", {
      className: "mt-3"
    }, React.createElement(RoGrid, null, React.createElement(Readout, {
      label: "Useful bit rate",
      value: f1(r.rate, 2),
      unit: "Mbit/s",
      color: "g",
      big: true
    }), React.createElement(Readout, {
      label: "Programmes",
      value: String(r.nsvc),
      color: r.nsvc > 0 ? 'g' : 'r',
      big: true,
      hint: p.vf.toUpperCase() + ' ' + p.codec.toUpperCase()
    }), React.createElement(Readout, {
      label: "Required C/N",
      value: f1(r.cn, 1),
      unit: "dB",
      color: "c",
      big: true,
      hint: "Estimate for a Gaussian channel"
    }), React.createElement(Readout, {
      label: "Coverage radius",
      value: f1(r.R, 1),
      unit: "km",
      color: "g",
      big: true,
      hint: r.R < r.rH - 0.01 ? 'Limited by the radio horizon' : 'Limited by the signal level'
    }), React.createElement(Readout, {
      label: "Useful symbol Tu",
      value: f1(r.Tu, 0),
      unit: "us",
      color: "c"
    }), React.createElement(Readout, {
      label: "Carrier spacing",
      value: f1(r.df, 0),
      unit: "Hz",
      color: "c"
    }), React.createElement(Readout, {
      label: "Guard interval",
      value: f1(r.Tg, 1),
      unit: "us",
      color: "c"
    }), React.createElement(Readout, {
      label: "Largest SFN spacing",
      value: f1(r.sfKm, 1),
      unit: "km",
      color: "c",
      hint: "Path difference equal to the guard interval times the speed of light"
    }), React.createElement(Readout, {
      label: "ERP",
      value: f1(r.erpdBW, 1),
      unit: 'dBW (' + f1(r.erpkW, 2) + ' kW)',
      color: "c"
    }), React.createElement(Readout, {
      label: "Minimum median field strength",
      value: f1(r.emin, 1),
      unit: "dBuV/m",
      color: "c"
    }), React.createElement(Readout, {
      label: 'Needed for ' + p.loc + ' % of locations',
      value: f1(r.ereq, 1),
      unit: "dBuV/m",
      color: "a"
    }), React.createElement(Readout, {
      label: "Occupied bandwidth",
      value: f1(r.occ, 2),
      unit: "MHz",
      color: "c"
    })))), React.createElement(Box, {
      title: "Field strength against distance"
    }, React.createElement(XYChart, {
      series: [{
        pts: eP,
        color: 'var(--green)',
        label: 'Predicted median field strength (Hata)'
      }],
      hlines: [{
        y: r.ereq,
        label: 'needed for ' + p.loc + ' %',
        color: 'var(--amber)'
      }, {
        y: r.emin,
        label: 'minimum median',
        color: 'var(--dim)',
        left: true
      }],
      vlines: [{
        x: Math.min(r.R, 120),
        label: 'radius ' + f1(r.R, 0) + ' km',
        color: 'var(--cyan)'
      }],
      xlab: "Distance from the transmitter (km)",
      ylab: "Field strength (dBuV/m)",
      xmin: 0,
      xmax: 120,
      ymin: 20,
      ymax: 100,
      aria: "Predicted field strength against distance with the required level and the coverage radius"
    }), React.createElement(Note, null, "Radio horizon at these heights: ", f1(r.hor, 0), " km. The Hata model is defined to 20 km, so the curve beyond that is an extrapolation.")), React.createElement(Box, {
      title: "Capacity against robustness for this FFT size, guard interval and pilot pattern"
    }, React.createElement(XYChart, {
      series: modPts,
      marks: [{
        x: r.cn,
        y: r.rate,
        label: modName + ' ' + p.cr,
        color: 'var(--green)'
      }],
      xlab: "Required C/N (dB)",
      ylab: "Bit rate (Mbit/s)",
      ymin: 0,
      aria: "Bit rate against required carrier to noise ratio for every constellation and code rate"
    }), React.createElement(Note, null, "Moving right and up gives more programmes but needs a stronger signal. Each line is one constellation and its six code rates.")));
  }
};
export function SaScreen(_ref172) {
  var p = _ref172.p,
    r = _ref172.r,
    labels = _ref172.labels;
  var _useBoxW = useBoxW(),
    _useBoxW2 = _slicedToArray(_useBoxW, 2),
    bref = _useBoxW2[0],
    bw = _useBoxW2[1],
    W = Math.max(320, bw > 0 ? bw : 640),
    H = Math.round(clamp(W * 0.56, 250, 400)),
    Lm = 48,
    Rm = 10,
    Tm = 12,
    Bm = 38,
    pw = W - Lm - Rm,
    ph = H - Tm - Bm,
    top = p.ref,
    bot = p.ref - p.dbdiv * 10,
    N = r.y.length;
  var X = function X(k) {
      return Lm + k / (N - 1) * pw;
    },
    Y = function Y(v) {
      return Tm + (top - clamp(v, bot, top)) / (top - bot) * ph;
    };
  var pts = '';
  for (var k = 0; k < N; k++) pts += X(k).toFixed(1) + ',' + Y(r.y[k]).toFixed(1) + ' ';
  var items = [];
  r.sig.forEach(function (s) {
    return items.push({
      f: s.f,
      "int": false,
      name: s.what.replace(' from the amplifier', ''),
      bw: s.bw
    });
  });
  r.prods.forEach(function (s) {
    if (s.P > -200) items.push({
      f: s.f,
      "int": true,
      name: pw < 420 ? 'int.' : 'internal',
      bw: 0
    });
  });
  var raw = items.filter(function (it) {
    return it.f >= r.lo && it.f <= r.hi;
  }).map(function (it) {
    var k = Math.round((it.f - r.lo) / (r.hi - r.lo) * (N - 1));
    var m = -1e9;
    for (var j = Math.max(0, k - 3); j <= Math.min(N - 1, k + 3); j++) m = Math.max(m, r.y[j]);
    return _objectSpread(_objectSpread({}, it), {}, {
      k: k,
      lvl: m
    });
  }).filter(function (it) {
    return it.lvl > r.dn + 9 && it.lvl > bot;
  }).sort(function (a, b) {
    return a.k - b.k;
  });
  var lab = [];
  raw.forEach(function (it) {
    var q = lab[lab.length - 1];
    if (q && Math.abs(q.k - it.k) <= 2) {
      if (!q.name.split(' + ').includes(it.name)) q.name = it["int"] ? q.name + ' + ' + it.name : it.name + ' + ' + q.name;
      q["int"] = q["int"] || it["int"];
    } else lab.push(_objectSpread({}, it));
  });
  lab.splice(14);
  var rowEnd = [-1e9, -1e9, -1e9];
  lab.forEach(function (it) {
    var hw = it.name.length * 2.9,
      x = clamp(X(it.k), Lm + hw, W - Rm - hw);
    var row = rowEnd.findIndex(function (e) {
      return x - hw > e + 3;
    });
    if (row < 0) row = rowEnd.indexOf(Math.min.apply(Math, rowEnd));
    rowEnd[row] = x + hw;
    it.row = row;
  });
  return React.createElement("div", {
    ref: bref,
    className: "min-w-0"
  }, React.createElement("svg", {
    viewBox: "0 0 ".concat(W, " ").concat(H),
    role: "img",
    "aria-label": "Spectrum display from ".concat(l2freq(r.lo, p.span), " to ").concat(l2freq(r.hi, p.span), ", reference level ").concat(p.ref, " dBm, ").concat(p.dbdiv, " dB per division"),
    style: _objectSpread(_objectSpread({}, SVGBOX), {}, {
      height: 'auto'
    })
  }, Array.from({
    length: 11
  }).map(function (_, i) {
    return React.createElement("g", {
      key: 'g' + i
    }, React.createElement("line", {
      x1: Lm,
      x2: W - Rm,
      y1: Tm + i * ph / 10,
      y2: Tm + i * ph / 10,
      stroke: i === 0 || i === 10 ? '#2a323b' : '#1b2128'
    }), React.createElement("text", {
      x: Lm - 5,
      y: Tm + i * ph / 10 + 3,
      fontSize: "10",
      textAnchor: "end",
      fill: "var(--dim)",
      fontFamily: "var(--mono)"
    }, i === 0 ? top : top - i * p.dbdiv), React.createElement("line", {
      x1: Lm + i * pw / 10,
      x2: Lm + i * pw / 10,
      y1: Tm,
      y2: Tm + ph,
      stroke: i === 0 || i === 10 ? '#2a323b' : '#1b2128'
    }));
  }), React.createElement("text", {
    x: Lm,
    y: H - 22,
    fontSize: "10.5",
    fill: "var(--dim)",
    fontFamily: "var(--mono)"
  }, l2freq(r.lo, p.span)), React.createElement("text", {
    x: Lm + pw / 2,
    y: H - 22,
    fontSize: "10.5",
    textAnchor: "middle",
    fill: "var(--ink)",
    fontFamily: "var(--mono)"
  }, pw < 420 ? l2freq(p.f0, p.span) : l2freq(p.f0, p.span) + '  span ' + l2freq(p.span, p.span)), React.createElement("text", {
    x: W - Rm,
    y: H - 22,
    fontSize: "10.5",
    textAnchor: "end",
    fill: "var(--dim)",
    fontFamily: "var(--mono)"
  }, l2freq(r.hi, p.span)), React.createElement("text", {
    x: pw < 420 ? 6 : Lm,
    y: H - 6,
    fontSize: pw < 420 ? 9.5 : 10.5,
    fill: "var(--dim)",
    fontFamily: "var(--mono)"
  }, "RBW ", l2hz(r.rbw), "  VBW ", l2hz(r.vbw), "  Att ", r.att, " dB", r.G ? '  Preamp' : '', "  ", p.dbdiv, " dB/div  dBm"), r.uncal && React.createElement("text", {
    x: W - Rm - 4,
    y: Tm + 14,
    fontSize: "12",
    textAnchor: "end",
    fill: "var(--red)",
    fontFamily: "var(--mono)",
    style: HALO
  }, "UNCAL"), React.createElement("polyline", {
    points: pts,
    fill: "none",
    stroke: "var(--green)",
    strokeWidth: "1.3",
    strokeLinejoin: "round"
  }), labels && lab.map(function (it, i) {
    var x = X(it.k),
      y = Y(it.lvl),
      ty = Math.max(Tm + 10 + it.row * 11, y - 7 - it.row * 11),
      c = it["int"] ? 'var(--red)' : 'var(--cyan)';
    return React.createElement("g", {
      key: i
    }, React.createElement("path", {
      d: "M".concat(x - 3, ",").concat(y - 3, " L").concat(x + 3, ",").concat(y - 3, " L").concat(x, ",").concat(y + 1, " Z"),
      fill: c
    }), React.createElement("text", {
      x: clamp(x, Lm + it.name.length * 2.7, W - Rm - it.name.length * 2.7),
      y: ty,
      fontSize: "9.5",
      textAnchor: "middle",
      fill: c,
      fontFamily: "var(--mono)",
      style: HALO
    }, it.name));
  })));
}
LAB_UI.sa = {
  def: SAN.DEF,
  scen: SAN.SCEN,
  calc: function calc(p) {
    return SAN.calc(p);
  },
  tone: function tone() {
    return 'am';
  },
  controls: function controls(p, set, setP, r) {
    return React.createElement(React.Fragment, null, React.createElement(Box, {
      title: "Signals under test"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSelect, {
      id: "l2-s-sc",
      label: "Signal source",
      value: p.sc,
      options: [['tx', 'Transmitter with harmonics'], ['two', 'Amplifier two-tone test'], ['weak', 'Weak signals near noise'], ['close', 'Two close carriers'], ['chan', 'Modulated channel'], ['fm', 'FM broadcast band']],
      onChange: set('sc'),
      hint: "The example scenarios also set a suitable frequency and span."
    }), p.sc === 'two' && React.createElement(LSlider, {
      id: "l2-s-drv",
      label: "Amplifier output per tone",
      value: p.drv,
      min: -40,
      max: 5,
      step: 1,
      unit: "dBm",
      onChange: set('drv')
    }))), React.createElement(Box, {
      title: "Frequency"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "l2-s-f0",
      label: "Centre frequency",
      value: p.f0,
      min: 0.1,
      max: 3000,
      log: true,
      unit: "MHz",
      onChange: set('f0')
    }), React.createElement(LSlider, {
      id: "l2-s-span",
      label: "Span",
      value: p.span,
      min: 0.01,
      max: 3000,
      log: true,
      unit: "MHz",
      onChange: set('span')
    }))), React.createElement(Box, {
      title: "Bandwidth and sweep"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(Check, {
      id: "l2-s-ra",
      label: "Resolution bandwidth automatic",
      value: p.rbwAuto,
      onChange: set('rbwAuto'),
      hint: "Auto sets RBW to about a hundredth of the span."
    }), React.createElement(LSelect, {
      id: "l2-s-rbw",
      label: p.rbwAuto ? 'Resolution bandwidth (now ' + l2hz(r.rbw) + ')' : 'Resolution bandwidth',
      value: p.rbwAuto ? r.rbw : p.rbw,
      options: SAN.RBWS.map(function (v) {
        return [v, l2hz(v)];
      }),
      onChange: function onChange(v) {
        return setP(function (o) {
          return _objectSpread(_objectSpread({}, o), {}, {
            rbwAuto: false,
            rbw: v
          });
        });
      }
    }), React.createElement(LSelect, {
      id: "l2-s-vbw",
      label: "Video bandwidth",
      value: p.vbwr,
      options: [[3, '3 x RBW'], [1, 'Equal to RBW'], [0.3, '0.3 x RBW'], [0.1, '0.1 x RBW'], [0.03, '0.03 x RBW'], [0.01, '0.01 x RBW']],
      onChange: set('vbwr')
    }), React.createElement(Check, {
      id: "l2-s-sa",
      label: "Sweep time automatic",
      value: p.swAuto,
      onChange: set('swAuto')
    }), !p.swAuto && React.createElement(LSlider, {
      id: "l2-s-sw",
      label: "Sweep time",
      value: p.sw,
      min: 1,
      max: 20000,
      log: true,
      unit: "ms",
      onChange: set('sw')
    }))), React.createElement(Box, {
      title: "Amplitude"
    }, React.createElement("div", {
      className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
    }, React.createElement(LSlider, {
      id: "l2-s-ref",
      label: "Reference level (top of screen)",
      value: p.ref,
      min: -100,
      max: 30,
      step: 5,
      unit: "dBm",
      onChange: set('ref')
    }), React.createElement(Seg, {
      label: "Scale",
      value: p.dbdiv,
      options: [[5, '5 dB/div'], [10, '10 dB/div'], [2, '2 dB/div']],
      onChange: set('dbdiv')
    }), React.createElement(Check, {
      id: "l2-s-aa",
      label: "Input attenuation automatic",
      value: p.attAuto,
      onChange: set('attAuto'),
      hint: "Auto keeps the mixer at -10 dBm for a signal at the reference level."
    }), React.createElement(LSlider, {
      id: "l2-s-att",
      label: p.attAuto ? 'Input attenuation (now ' + r.att + ' dB)' : 'Input attenuation',
      value: p.attAuto ? r.att : p.att,
      min: 0,
      max: 70,
      step: 5,
      unit: "dB",
      onChange: function onChange(v) {
        return setP(function (o) {
          return _objectSpread(_objectSpread({}, o), {}, {
            attAuto: false,
            att: v
          });
        });
      }
    }), React.createElement(Check, {
      id: "l2-s-pre",
      label: "Preamplifier on",
      value: p.pre,
      onChange: set('pre'),
      hint: "Lowers the noise floor but puts 20 dB more signal on the mixer."
    }), React.createElement("button", {
      className: "btn",
      onClick: function onClick() {
        return setP(function (o) {
          return _objectSpread(_objectSpread({}, o), {}, {
            attAuto: false,
            att: Math.min(70, r.att + 10)
          });
        });
      }
    }, "Distortion test: add 10 dB attenuation"))));
  },
  view: function view(p, r) {
    return React.createElement(SaView, {
      p: p,
      r: r
    });
  }
};
export function SaView(_ref173) {
  var p = _ref173.p,
    r = _ref173.r;
  var _useState207 = useState(true),
    _useState208 = _slicedToArray(_useState207, 2),
    lab = _useState208[0],
    setLab = _useState208[1];
  var pk = r.pk.slice(0, 6),
    first = pk[0];
  var P1 = Math.max.apply(Math, _toConsumableArray(r.sig.map(function (s) {
    return s.P;
  })).concat([-100]));
  var att = Array.from({
    length: 15
  }, function (_, i) {
    return i * 5;
  });
  var noise = att.map(function (a) {
      return [a, SAN.danl(r.rbw, a, p.pre) - P1];
    }),
    h2 = att.map(function (a) {
      return [a, P1 - a + r.G - SAN.SHI];
    }),
    im3 = att.map(function (a) {
      return [a, -2 * (SAN.TOI - (P1 - a + r.G))];
    });
  return React.createElement(React.Fragment, null, React.createElement(Box, {
    title: "Spectrum display",
    right: React.createElement(Check, {
      id: "l2-s-lab",
      label: "Show labels",
      value: lab,
      onChange: setLab
    })
  }, React.createElement(SaScreen, {
    p: p,
    r: r,
    labels: lab
  }), React.createElement("div", {
    className: "mt-3"
  }, React.createElement(RoGrid, null, React.createElement(Readout, {
    label: "Displayed noise floor",
    value: f1(r.dn, 1),
    unit: "dBm",
    color: "c",
    big: true,
    hint: "Average level of noise in this RBW"
  }), React.createElement(Readout, {
    label: "Resolution bandwidth",
    value: l2hz(r.rbw),
    color: "c",
    big: true,
    hint: 'Noise bandwidth ' + l2hz(Math.round(r.enbw))
  }), React.createElement(Readout, {
    label: "Shortest calibrated sweep",
    value: f1(r.tmin * 1000, r.tmin < 1 ? 1 : 0),
    unit: "ms",
    color: r.uncal ? 'r' : 'c',
    big: true,
    hint: 'Sweep time now ' + f1(r.tswp * 1000, 0) + ' ms'
  }), React.createElement(Readout, {
    label: "Power on the mixer",
    value: f1(r.mix, 1),
    unit: "dBm",
    color: r.mix > SAN.MAXMIX ? 'r' : 'g',
    big: true,
    hint: "Total input power minus attenuation (plus preamp gain)"
  }))), React.createElement("div", {
    className: "mt-3"
  }, React.createElement("div", {
    className: "lab mb-1"
  }, "Peaks on the screen"), pk.length ? React.createElement(MiniTable, {
    cols: ['#', 'Frequency', 'Level (dBm)', 'Relative to #1 (dB)'],
    minW: 380,
    rows: pk.map(function (k, i) {
      return [String(i + 1), l2freq(k.f, p.span), f1(k.y, 1), i === 0 ? '' : Math.abs(k.y - first.y) < 0.05 ? '0.0' : f1(k.y - first.y, 1)];
    })
  }) : React.createElement("div", {
    className: "d text-[13px]"
  }, "No peak is more than 13 dB above the displayed noise. Narrow the RBW, lower the attenuation or switch the preamplifier on.")), React.createElement(Note, null, "Red labels mark products made inside the analyzer; cyan labels mark real signals. Hide the labels to test yourself, then raise the attenuation by 10 dB: a real signal stays put and a product made inside the analyzer drops.")), React.createElement(Box, {
    title: "Dynamic range: noise floor and analyzer distortion against attenuation"
  }, React.createElement(XYChart, {
    series: [{
      pts: noise,
      color: 'var(--amber)',
      label: 'Noise floor'
    }, {
      pts: h2,
      color: 'var(--cyan)',
      label: 'Second harmonic made in the analyzer'
    }, {
      pts: im3,
      color: 'var(--red)',
      label: 'Third-order product made in the analyzer'
    }],
    marks: [{
      x: r.att,
      y: SAN.danl(r.rbw, r.att, p.pre) - P1,
      label: 'now',
      color: 'var(--green)'
    }],
    xlab: "Input attenuation (dB)",
    ylab: "Level relative to the strongest signal (dBc)",
    xmin: 0,
    xmax: 70,
    aria: "Noise floor rises and internal distortion falls as input attenuation increases"
  }), React.createElement(Note, null, "Distortion made inside the analyzer falls as you add attenuation and the noise floor rises. The widest clean display is where the lines cross. Strongest signal in this scenario: ", f1(P1, 0), " dBm.")));
}
export function SimCard(_ref174) {
  var s = _ref174.s,
    open = _ref174.open,
    compact = _ref174.compact;
  var P = usePack(),
    ind = P.ind.find(function (i) {
      return i.id === s.ind;
    });
  return React.createElement("div", {
    className: "panel p-3 flex flex-col gap-2 min-w-0",
    style: {
      background: 'var(--panel2)'
    }
  }, React.createElement("div", {
    className: "flex items-center gap-2"
  }, React.createElement("span", {
    className: s.live ? 'g' : 'd'
  }, React.createElement(Icon, {
    name: s.icon,
    size: 18
  })), React.createElement("b", {
    className: "text-[14px] min-w-0"
  }, s.name)), React.createElement("div", {
    className: "flex flex-wrap gap-1.5"
  }, React.createElement(Pill, {
    color: s.live ? 'var(--green)' : 'var(--dim)'
  }, s.live ? 'LIVE' : 'NEXT PHASE'), React.createElement(Pill, null, ind ? ind.name : '')), !compact && React.createElement("p", {
    className: "m-0 text-[12.5px] leading-snug d"
  }, s.sum), !compact && React.createElement("div", {
    className: "text-[11.5px] d"
  }, React.createElement("span", {
    className: "lab"
  }, "Teaches "), s.skills), React.createElement("div", {
    className: "mt-auto pt-1 flex gap-2"
  }, s.live ? React.createElement("button", {
    className: "btn on",
    onClick: function onClick() {
      return open('sim', s.id);
    }
  }, "Open simulator") : React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return open('sim', s.id);
    }
  }, "Details"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return open('ind', s.ind);
    }
  }, "Learn first")));
}
export function LabHub(_ref175) {
  var open = _ref175.open,
    store = _ref175.store;
  var P = usePack(),
    H = P.hero,
    LAB_SIMS = P.sims,
    LAB_IND = P.ind,
    LAB_PATHS = P.paths;
  var _useState209 = useState(''),
    _useState210 = _slicedToArray(_useState209, 2),
    q = _useState210[0],
    setQ = _useState210[1];
  var live = LAB_SIMS.filter(function (s) {
      return s.live;
    }),
    solved = Object.values(store.solved).reduce(function (a, b) {
      return a + (b ? 1 : 0);
    }, 0);
  var needle = q.trim().toLowerCase();
  var hitS = needle ? LAB_SIMS.filter(function (s) {
    return (s.name + ' ' + s.sum + ' ' + s.skills).toLowerCase().includes(needle);
  }) : [];
  var hitI = needle ? LAB_IND.filter(function (i) {
    return (i.name + ' ' + i.tag + ' ' + i.blurb + ' ' + i.principles.map(function (p) {
      return p.h;
    }).join(' ') + ' ' + i.chain.map(function (c) {
      return c[0];
    }).join(' ')).toLowerCase().includes(needle);
  }) : [];
  var nameOf = function nameOf(t, id) {
    return t === 'sim' ? (LAB_SIMS.find(function (s) {
      return s.id === id;
    }) || {}).name : (LAB_IND.find(function (i) {
      return i.id === id;
    }) || {}).name;
  };
  return React.createElement("div", {
    className: "grid gap-5 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "panel p-4 md:p-6",
    style: {
      background: 'linear-gradient(135deg,#0f1a17,#0e1418 55%,#131018)'
    }
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 mb-1"
  }, React.createElement(Pill, {
    color: "var(--cyan)"
  }, "TEACHING LAB"), React.createElement(SimTag, {
    text: "ALL DATA SIMULATED"
  })), React.createElement("h3", {
    className: "m-0 mt-1 text-[22px] md:text-[28px] font-semibold tracking-[.06em] leading-tight"
  }, H.title), React.createElement("div", {
    className: "mono g text-[14px] md:text-[16px] mt-1"
  }, H.motto), React.createElement("p", {
    className: "mt-3 mb-4 max-w-2xl leading-relaxed d text-[14px]"
  }, H.intro), React.createElement("div", {
    className: "max-w-xl"
  }, React.createElement("label", {
    htmlFor: 'lab-q-' + P.key,
    className: "lab block mb-1"
  }, "Search simulators and industries"), React.createElement("div", {
    className: "flex items-center gap-2 inset px-2 py-1.5"
  }, React.createElement("span", {
    className: "d"
  }, React.createElement(Icon, {
    name: "Search",
    size: 16
  })), React.createElement("input", {
    id: 'lab-q-' + P.key,
    type: "text",
    value: q,
    onChange: function onChange(e) {
      return setQ(e.target.value);
    },
    placeholder: H.ph,
    className: "flex-1 min-w-0 bg-transparent text-[14px]",
    style: {
      outline: 'none',
      color: 'var(--ink)'
    }
  }), q && React.createElement("button", {
    className: "btn",
    style: {
      padding: '2px 7px'
    },
    "aria-label": "Clear search",
    onClick: function onClick() {
      return setQ('');
    }
  }, React.createElement(Icon, {
    name: "X",
    size: 12
  })))), needle && React.createElement("div", {
    className: "mt-3 grid gap-2 max-w-2xl",
    "aria-live": "polite"
  }, hitS.length + hitI.length === 0 && React.createElement("div", {
    className: "d text-[13px]"
  }, "Nothing matches \u201C", q, "\u201D. ", H.tryMsg), hitS.map(function (s) {
    return React.createElement("button", {
      key: s.id,
      className: "btn text-left flex items-center gap-2",
      onClick: function onClick() {
        return open('sim', s.id);
      }
    }, React.createElement(Icon, {
      name: s.icon,
      size: 15
    }), React.createElement("span", {
      className: "normal-case tracking-normal text-[13px]"
    }, s.name), React.createElement(Pill, {
      color: s.live ? 'var(--green)' : 'var(--dim)'
    }, s.live ? 'LIVE' : 'NEXT PHASE'));
  }), hitI.map(function (i) {
    return React.createElement("button", {
      key: i.id,
      className: "btn text-left flex items-center gap-2",
      onClick: function onClick() {
        return open('ind', i.id);
      }
    }, React.createElement(Icon, {
      name: i.icon,
      size: 15
    }), React.createElement("span", {
      className: "normal-case tracking-normal text-[13px]"
    }, i.name), React.createElement(Pill, null, "INDUSTRY BRIEF"));
  })), React.createElement("div", {
    className: "flex flex-wrap gap-x-6 gap-y-1 mt-4 mono text-[12px]"
  }, React.createElement("span", null, React.createElement("span", {
    className: "g"
  }, live.length), " ", React.createElement("span", {
    className: "d"
  }, "live simulators")), LAB_SIMS.length > live.length && React.createElement("span", null, React.createElement("span", {
    className: "a"
  }, LAB_SIMS.length - live.length), " ", React.createElement("span", {
    className: "d"
  }, "planned")), React.createElement("span", null, React.createElement("span", {
    className: "c"
  }, LAB_IND.length), " ", React.createElement("span", {
    className: "d"
  }, "industry briefs")), React.createElement("span", null, React.createElement("span", {
    className: "g"
  }, solved), " ", React.createElement("span", {
    className: "d"
  }, "challenges solved")))), store.recent.length > 0 && React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1.5"
  }, "Pick up where you left off"), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, store.recent.map(function (r, i) {
    return nameOf(r.t, r.id) && React.createElement("button", {
      key: i,
      className: "btn",
      onClick: function onClick() {
        return open(r.t, r.id);
      }
    }, nameOf(r.t, r.id));
  }))), React.createElement("div", null, React.createElement("h3", {
    className: "m-0 mb-2 text-[13px] font-semibold tracking-[.14em] uppercase"
  }, "Featured simulators"), React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)] md:grid-cols-2 xl:grid-cols-4"
  }, live.map(function (s) {
    return React.createElement(SimCard, {
      key: s.id,
      s: s,
      open: open
    });
  }))), React.createElement("div", null, React.createElement("h3", {
    className: "m-0 mb-2 text-[13px] font-semibold tracking-[.14em] uppercase"
  }, "Browse by industry"), React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)] md:grid-cols-2 xl:grid-cols-4"
  }, LAB_IND.map(function (i) {
    var ss = i.sims.map(function (id) {
      return LAB_SIMS.find(function (s) {
        return s.id === id;
      });
    });
    return React.createElement("button", {
      key: i.id,
      className: "panel p-3 text-left flex flex-col gap-1.5 min-w-0",
      style: {
        background: 'var(--panel2)',
        cursor: 'pointer',
        color: 'var(--ink)'
      },
      onClick: function onClick() {
        return open('ind', i.id);
      }
    }, React.createElement("span", {
      className: "flex items-center gap-2"
    }, React.createElement("span", {
      className: "c"
    }, React.createElement(Icon, {
      name: i.icon,
      size: 18
    })), React.createElement("b", {
      className: "text-[14px]"
    }, i.name)), React.createElement("span", {
      className: "text-[12px] d"
    }, i.tag), React.createElement("span", {
      className: "text-[12.5px] leading-snug"
    }, i.blurb), React.createElement("span", {
      className: "flex flex-wrap gap-1.5 mt-1"
    }, ss.map(function (s) {
      return React.createElement(Pill, {
        key: s.id,
        color: s.live ? 'var(--green)' : 'var(--dim)'
      }, s.live ? 'LIVE: ' : 'PLANNED: ', s.name);
    })));
  }))), React.createElement("div", null, React.createElement("h3", {
    className: "m-0 mb-2 text-[13px] font-semibold tracking-[.14em] uppercase"
  }, "Learning paths"), React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)] md:grid-cols-2"
  }, LAB_PATHS.map(function (pa) {
    return React.createElement("div", {
      key: pa.id,
      className: "panel p-3 min-w-0",
      style: {
        background: 'var(--panel2)'
      }
    }, React.createElement("b", {
      className: "text-[14px]"
    }, pa.name), React.createElement("div", {
      className: "d text-[12px] mb-2"
    }, pa.sub), React.createElement("ol", {
      className: "m-0 pl-0 grid gap-1.5",
      style: {
        listStyle: 'none'
      }
    }, pa.steps.map(function (st, i) {
      return React.createElement("li", {
        key: i,
        className: "flex items-center gap-2"
      }, React.createElement("span", {
        className: "mono d w-4 text-[12px]"
      }, i + 1), React.createElement("button", {
        className: "btn text-left flex-1",
        onClick: function onClick() {
          return open(st[0], st[1]);
        }
      }, React.createElement("span", {
        className: "normal-case tracking-normal text-[12.5px]"
      }, st[2])));
    })));
  }))), React.createElement("div", null, React.createElement("h3", {
    className: "m-0 mb-2 text-[13px] font-semibold tracking-[.14em] uppercase"
  }, "Simulator directory"), React.createElement("div", {
    className: "overflow-x-auto"
  }, React.createElement("table", {
    className: "w-full text-[12.5px]",
    style: {
      borderCollapse: 'collapse',
      minWidth: 560
    }
  }, React.createElement("thead", null, React.createElement("tr", null, ['#', 'Simulator', 'Industry', 'Status', ''].map(function (c, i) {
    return React.createElement("th", {
      key: i,
      className: "lab text-left px-2 py-1.5",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, c || React.createElement("span", {
      className: "sr-only"
    }, "Open"));
  }))), React.createElement("tbody", null, LAB_SIMS.map(function (s) {
    return React.createElement("tr", {
      key: s.id,
      style: {
        borderBottom: '1px solid #1b2128'
      }
    }, React.createElement("td", {
      className: "px-2 py-1 mono d"
    }, s.n), React.createElement("td", {
      className: "px-2"
    }, React.createElement("b", null, s.name)), React.createElement("td", {
      className: "px-2 d"
    }, LAB_IND.find(function (i) {
      return i.id === s.ind;
    }).name), React.createElement("td", {
      className: "px-2"
    }, React.createElement(Pill, {
      color: s.live ? 'var(--green)' : 'var(--amber)'
    }, s.live ? 'LIVE' : 'NEXT PHASE')), React.createElement("td", {
      className: "px-2 py-1 text-right"
    }, React.createElement("button", {
      className: "btn",
      onClick: function onClick() {
        return open('sim', s.id);
      }
    }, s.live ? 'Open' : 'Details')));
  })))), React.createElement("p", {
    className: "d text-[12px] mt-2 mb-0"
  }, H.dirNote)), React.createElement("div", {
    className: "inset px-3 py-2 text-[12px] leading-relaxed d"
  }, React.createElement("b", {
    className: "a"
  }, "How to read the results."), " Each simulator states its units and assumptions beneath the controls. Values are labelled SIMULATED because they come from equations and pseudo-random generators, never from measurements of a real network. Where a model is an approximation, the page says why."));
}
export function PlannedSim(_ref176) {
  var s = _ref176.s,
    open = _ref176.open;
  var P = usePack(),
    LAB_SIMS = P.sims,
    ind = P.ind.find(function (i) {
      return i.id === s.ind;
    });
  return React.createElement("div", {
    className: "grid gap-3 max-w-2xl grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("span", {
    className: "d"
  }, React.createElement(Icon, {
    name: s.icon,
    size: 20
  })), React.createElement("h3", {
    className: "m-0 text-[16px] font-semibold tracking-[.1em] uppercase"
  }, s.name), React.createElement(Pill, {
    color: "var(--amber)"
  }, "NEXT PHASE")), React.createElement("p", {
    className: "m-0 leading-relaxed"
  }, s.sum), React.createElement("div", {
    className: "inset px-3 py-2 text-[13px] leading-snug"
  }, "This interactive simulator is planned for a later phase, so it is not available yet. The ", React.createElement("b", null, ind.name), " brief covers how it works, the equations, practical use and a worked challenge, and the live simulators below share its ideas."), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn on",
    onClick: function onClick() {
      return open('ind', s.ind);
    }
  }, "Open the ", ind.name, " brief"), ind.sims.map(function (id) {
    return LAB_SIMS.find(function (x) {
      return x.id === id;
    });
  }).filter(function (x) {
    return x.live;
  }).map(function (x) {
    return React.createElement("button", {
      key: x.id,
      className: "btn",
      onClick: function onClick() {
        return open('sim', x.id);
      }
    }, x.name);
  })));
}
export function IndustryPage(_ref177) {
  var ind = _ref177.ind,
    open = _ref177.open,
    store = _ref177.store,
    up = _ref177.up;
  var LAB_SIMS = usePack().sims;
  var _useState211 = useState('arch'),
    _useState212 = _slicedToArray(_useState211, 2),
    tab = _useState212[0],
    setTab = _useState212[1],
    _useState213 = useState(0),
    _useState214 = _slicedToArray(_useState213, 2),
    node = _useState214[0],
    setNode = _useState214[1];
  useEffect(function () {
    setTab('arch');
    setNode(0);
  }, [ind.id]);
  var tabs = [['arch', 'Architecture'], ['how', 'How it works'], ['princ', 'Engineering principles'], ['prac', 'Practical application'], ['chal', 'Engineering challenge']];
  var ch = useMemo(function () {
    return ind.challenge();
  }, [ind]);
  return React.createElement("div", null, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2 mb-1"
  }, React.createElement("span", {
    className: "c"
  }, React.createElement(Icon, {
    name: ind.icon,
    size: 20
  })), React.createElement("h3", {
    className: "m-0 text-[16px] font-semibold tracking-[.1em] uppercase"
  }, ind.name), React.createElement(Pill, {
    color: "var(--cyan)"
  }, "INDUSTRY BRIEF")), React.createElement("div", {
    className: "d text-[13px] mb-3"
  }, ind.tag), React.createElement(LTabs, {
    tabs: tabs,
    cur: tab,
    onChange: setTab,
    idp: 'li-' + ind.id
  }), React.createElement("div", {
    id: 'li-' + ind.id + '-p',
    role: "tabpanel",
    "aria-labelledby": 'li-' + ind.id + '-t-' + tab,
    className: "mt-3 min-w-0"
  }, tab === 'arch' && React.createElement("div", {
    className: "grid gap-3 max-w-4xl grid-cols-[minmax(0,1fr)]"
  }, React.createElement("p", {
    className: "m-0 text-[13px] d"
  }, "Select a block to read what it does."), React.createElement("div", {
    className: "flex flex-wrap items-center gap-1.5",
    role: "group",
    "aria-label": "System blocks"
  }, ind.chain.map(function (c, i) {
    return React.createElement(React.Fragment, {
      key: i
    }, React.createElement("button", {
      className: "btn ".concat(node === i ? 'on cy' : ''),
      "aria-pressed": node === i,
      onClick: function onClick() {
        return setNode(i);
      }
    }, React.createElement("span", {
      className: "normal-case tracking-normal text-[12.5px]"
    }, c[0])), i < ind.chain.length - 1 && React.createElement("span", {
      className: "d"
    }, React.createElement(Icon, {
      name: "ChevronRight",
      size: 14
    })));
  })), React.createElement("div", {
    className: "inset px-3 py-2 leading-relaxed text-[14px]",
    "aria-live": "polite"
  }, React.createElement("b", {
    className: "g"
  }, ind.chain[node][0], "."), " ", ind.chain[node][1]), React.createElement("div", null, React.createElement("div", {
    className: "lab mb-1.5"
  }, "Simulators for this industry"), React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)] md:grid-cols-2"
  }, ind.sims.map(function (id) {
    return React.createElement(SimCard, {
      key: id,
      s: LAB_SIMS.find(function (s) {
        return s.id === id;
      }),
      open: open,
      compact: true
    });
  })))), tab === 'how' && React.createElement("div", {
    className: "grid gap-3 max-w-3xl grid-cols-[minmax(0,1fr)]"
  }, ind.how.map(function (t, i) {
    return React.createElement("p", {
      key: i,
      className: "m-0 leading-relaxed text-[14px]"
    }, t);
  })), tab === 'princ' && React.createElement("div", {
    className: "grid gap-4 max-w-3xl grid-cols-[minmax(0,1fr)]"
  }, ind.principles.map(function (p, i) {
    return React.createElement("div", {
      key: i
    }, React.createElement("h4", {
      className: "m-0 mb-1 text-[13px] font-semibold g"
    }, p.h), React.createElement(Eq, {
      t: p.eq
    }), React.createElement("p", {
      className: "m-0 text-[13px] leading-relaxed d"
    }, p.txt));
  })), tab === 'prac' && React.createElement("ul", {
    className: "m-0 pl-5 grid gap-2 max-w-3xl text-[14px] leading-relaxed"
  }, ind.practice.map(function (t, i) {
    return React.createElement("li", {
      key: i
    }, t);
  })), tab === 'chal' && React.createElement("div", {
    className: "grid gap-4 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(ChallengePanel, {
    fixed: ch,
    indId: ind.id,
    store: store,
    up: up
  }), ind.sims.map(function (id) {
    return LAB_SIMS.find(function (s) {
      return s.id === id;
    });
  }).filter(function (s) {
    return s.live;
  }).map(function (s) {
    return React.createElement("div", {
      key: s.id,
      className: "inset px-3 py-2 max-w-3xl text-[13px]"
    }, "Want more? ", React.createElement("button", {
      className: "btn on",
      onClick: function onClick() {
        return open('sim', s.id);
      },
      style: {
        marginLeft: 6
      }
    }, "Randomised challenges in ", s.name));
  }))));
}
export function Lab(_ref178) {
  var _ref178$pack = _ref178.pack,
    pack = _ref178$pack === void 0 ? LAB_PACK : _ref178$pack,
    sj = _ref178.sj;
  return React.createElement(PackCtx.Provider, {
    value: pack
  }, React.createElement(LabInner, {
    sj: sj
  }));
}
export function LabInner(_ref179) {
  var sj = _ref179.sj;
  var P = usePack(),
    LAB_SIMS = P.sims,
    LAB_IND = P.ind;
  var _useLabStore = useLabStore(P.key),
    _useLabStore2 = _slicedToArray(_useLabStore, 2),
    store = _useLabStore2[0],
    up = _useLabStore2[1];
  var _useState215 = useState({
      t: 'hub'
    }),
    _useState216 = _slicedToArray(_useState215, 2),
    view = _useState216[0],
    setView = _useState216[1],
    top = useRef(null),
    first = useRef(true);
  var open = useCallback(function (t, id, n) {
    setView({
      t: t,
      id: id,
      n: n
    });
    if (t !== 'hub') up(function (s) {
      return _objectSpread(_objectSpread({}, s), {}, {
        recent: [{
          t: t,
          id: id
        }].concat(_toConsumableArray((s.recent || []).filter(function (r) {
          return !(r.t === t && r.id === id);
        }))).slice(0, 5)
      });
    });
  }, [up]);
  useEffect(function () {
    if (sj && sj.id) open('sim', sj.id, sj.n);
  }, [sj]);
  useEffect(function () {
    if (first.current) {
      first.current = false;
      return;
    }
    var e = top.current;
    if (e) e.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }, [view]);
  var sim = view.t === 'sim' ? LAB_SIMS.find(function (s) {
      return s.id === view.id;
    }) : null,
    ind = view.t === 'ind' ? LAB_IND.find(function (i) {
      return i.id === view.id;
    }) : null;
  var crumb = sim ? sim.name : ind ? ind.name : null;
  return React.createElement("div", {
    className: "p-3 md:p-4 min-w-0"
  }, React.createElement("div", {
    ref: top,
    style: {
      scrollMarginTop: 'calc(var(--hh,70px) + env(safe-area-inset-top,0px) + 56px)'
    }
  }), crumb && React.createElement("nav", {
    "aria-label": "Lab location",
    className: "flex flex-wrap items-center gap-2 mb-3 text-[12.5px]"
  }, React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return open('hub');
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "ChevronLeft",
    size: 13
  }), "Lab home")), ind && sim === null && null, React.createElement("span", {
    className: "d"
  }, "/"), React.createElement("span", {
    className: "c"
  }, crumb)), view.t === 'hub' && React.createElement(LabHub, {
    open: open,
    store: store
  }), ind && React.createElement(IndustryPage, {
    ind: ind,
    open: open,
    store: store,
    up: up
  }), sim && React.createElement(React.Fragment, {
    key: view.n || 0
  }, P.render(sim, store, up) || React.createElement(PlannedSim, {
    s: sim,
    open: open
  })));
}
export var LAB_PACK = {
  sims: LAB_SIMS,
  ind: LAB_IND,
  paths: LAB_PATHS,
  learn: LAB_LEARN,
  princ: LAB_PRINC,
  prac: LAB_PRAC,
  key: LAB_KEY,
  gens: _objectSpread({
    das: LAB.chal.das,
    mw: LAB.chal.mw,
    dt: LAB.chal.dt,
    fo: LAB.chal.fo
  }, L2C.gens),
  hero: {
    title: 'COMMUNICATIONS ENGINEERING LAB',
    motto: 'Explore. Simulate. Understand. Engineer.',
    intro: 'Pick an industry, open its system, change the parameters and watch the numbers move. Every model uses the standard equations, shows its assumptions and says what it leaves out. Models are simplified for learning; they are not planning software and none of the data is from a real network.',
    ph: 'Try: fresnel, splitter, RSRP, link budget',
    tryMsg: 'Try a topic such as fiber, rain, handover or oversubscription.',
    dirNote: 'All nine simulators are live: four from the first phase (DAS, microwave link, drive test, fiber budget) and five more (network architecture, microwave backhaul, data center, TV broadcasting, spectrum analyzer). Each has an industry brief, a simulator, equations, practice notes and randomised challenges.'
  },
  render: function render(sim, store, up) {
    return sim.id === 'das' ? React.createElement(DasSim, {
      store: store,
      up: up
    }) : sim.id === 'mw' ? React.createElement(MwSim, {
      store: store,
      up: up
    }) : sim.id === 'dt' ? React.createElement(DtSim, {
      store: store,
      up: up
    }) : sim.id === 'fo' ? React.createElement(FoSim, {
      store: store,
      up: up
    }) : LAB_UI[sim.id] ? React.createElement(GSim, {
      key: sim.id,
      sim: sim,
      spec: LAB_UI[sim.id],
      store: store,
      up: up
    }) : null;
  }
};
