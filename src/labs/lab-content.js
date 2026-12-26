// Engineering Lab simulator list, industry briefs, learning text, lab store
// Recovered from CommsLab v34 (main script lines 18365-19158).
import * as React from 'react';
import { useCallback, useEffect, useState } from '../core/react-hooks.js';
import { _objectSpread, _slicedToArray, _typeof } from '../core/helpers.js';

export var LAB_SIMS = [{
  id: 'das',
  n: 1,
  name: 'IBS-DAS Designer',
  ind: 'das',
  icon: 'Building2',
  live: true,
  sum: 'Build a multi-floor distributed antenna system and watch power fall along every branch, then see the simplified coverage map it produces.',
  skills: 'Branch power, splitter and cable loss, EIRP, indoor coverage'
}, {
  id: 'mw',
  n: 2,
  name: 'Microwave Link Designer',
  ind: 'microwave',
  icon: 'Radio',
  live: true,
  sum: 'Design a point-to-point hop over terrain: free-space loss, Fresnel clearance, fade margin, rain and multipath availability.',
  skills: 'FSPL, Fresnel zone, link budget, rain fade, availability'
}, {
  id: 'dt',
  n: 3,
  name: 'Drive Test Visualizer',
  ind: 'drivetest',
  icon: 'Car',
  live: true,
  sum: 'Drive a test vehicle along a route past four synthetic cells and read RSRP, RSRQ, SINR, handovers and coverage holes.',
  skills: 'RSRP/RSRQ/SINR, handover A3, coverage holes, interference'
}, {
  id: 'tna',
  n: 4,
  name: 'Telecom Network Architecture',
  ind: 'telecom',
  icon: 'Network',
  live: false,
  sum: 'Follow a packet from a handset through the RAN, backhaul and core to an internet server; compare 4G and 5G.',
  skills: 'RAN, backhaul, core, 4G versus 5G'
}, {
  id: 'bh',
  n: 5,
  name: 'Microwave Backhaul Network',
  ind: 'microwave',
  icon: 'Share2',
  live: false,
  sum: 'Connect cell sites through hub sites with microwave hops and fail a link to see how traffic reroutes.',
  skills: 'Topology, capacity, protection, rerouting'
}, {
  id: 'dc',
  n: 6,
  name: 'Data Center Network',
  ind: 'datacenter',
  icon: 'Server',
  live: false,
  sum: 'Explore a leaf-spine fabric from server to border router, with optics and oversubscription.',
  skills: 'Leaf-spine, oversubscription, transceivers'
}, {
  id: 'tv',
  n: 7,
  name: 'TV Broadcasting System',
  ind: 'tv',
  icon: 'Tv',
  live: false,
  sum: 'Trace a programme from studio to receiver through encoding, multiplexing, OFDM modulation and the transmitter.',
  skills: 'Encoding, DVB-T2/OFDM, ERP, coverage'
}, {
  id: 'fo',
  n: 8,
  name: 'Fiber Optic Link Budget',
  ind: 'fiber',
  icon: 'Cable',
  live: true,
  sum: 'Add up connector, splice, splitter and fiber losses to find received power, margin and maximum reach.',
  skills: 'Loss budget, margin, overload, reach'
}, {
  id: 'sa',
  n: 9,
  name: 'RF Spectrum Analyzer',
  ind: 'rftest',
  icon: 'AudioWaveform',
  live: false,
  sum: 'Set span, RBW and reference level on a virtual analyzer with several signals, harmonics and interferers.',
  skills: 'Span, RBW, noise floor, harmonics'
}];
export var LAB_PATHS = [{
  id: 'indoor',
  name: 'Indoor coverage engineer',
  sub: 'From a block diagram to a verified building',
  steps: [['ind', 'das', 'Read the IBS-DAS brief'], ['sim', 'das', 'Design a DAS'], ['sim', 'dt', 'Verify with a drive test'], ['ind', 'telecom', 'See where it fits in the network']]
}, {
  id: 'transport',
  name: 'Transport and backhaul engineer',
  sub: 'Radio hops, fiber spans and their budgets',
  steps: [['ind', 'microwave', 'Read the microwave brief'], ['sim', 'mw', 'Design a hop'], ['sim', 'fo', 'Budget a fiber span'], ['ind', 'datacenter', 'Meet the data-center end of the network']]
}, {
  id: 'optim',
  name: 'RF optimization engineer',
  sub: 'Read measurements, find the cause, choose the fix',
  steps: [['ind', 'telecom', 'Telecom basics'], ['ind', 'drivetest', 'Drive-test brief'], ['sim', 'dt', 'Run a drive test'], ['sim', 'das', 'Compare indoor and outdoor coverage']]
}, {
  id: 'first',
  name: 'First look at communications',
  sub: 'Short tour for a newcomer',
  steps: [['ind', 'telecom', 'How a mobile network is built'], ['ind', 'rftest', 'What RF engineers measure'], ['sim', 'mw', 'Close a radio link'], ['sim', 'fo', 'Close an optical link']]
}];
export var LAB_IND = [{
  id: 'telecom',
  name: 'Telecommunications',
  icon: 'Radio',
  tag: 'Cell sites, radio access, backhaul and core',
  sims: ['tna', 'dt'],
  blurb: 'How a phone call or data session travels from a handset to a server and back.',
  chain: [['Handset (UE)', 'The user device. It measures reference signals from nearby cells, reports them, and transmits on the uplink under power control.'], ['Antenna and radio unit', 'The antenna radiates the cell signal; the radio unit holds the power amplifier and the receiver front end. Mounted close to the antenna to avoid feeder loss.'], ['Baseband unit', 'Digital processing: coding, scheduling, modulation, and the radio protocol layers. It may sit at the site or in a central hub.'], ['Backhaul', 'The link from the cell site to the rest of the network: fiber or microwave. Its capacity must exceed the busy-hour traffic of every cell it carries.'], ['Core network', 'Authenticates users, assigns addresses, anchors mobility and connects to other networks.'], ['Internet / services', 'Servers, voice platforms and other operators. Delay here adds to what the user feels.']],
  how: ['A mobile network is a chain of three parts. The radio access network (RAN) is the cell sites: antennas, radio units and baseband processing that talk to handsets over the air. Backhaul carries the traffic from each site to the core, usually over fiber or point-to-point microwave. The core network handles identity, mobility and routing, and connects to the internet.', 'Each cell covers an area set by transmit power, antenna height and gain, frequency and the surroundings. Neighbouring cells reuse frequencies, so the signal of one cell is the interference of another. Planning therefore balances coverage (every place gets enough signal) against capacity and interference (nothing else is too strong).'],
  principles: [{
    h: 'Shannon capacity',
    eq: ['C = B · log_{2}(1 + SNR)'],
    txt: 'The upper bound on error-free bit rate for bandwidth B and signal-to-noise ratio SNR (linear, not dB). Real radios reach a fraction of it.'
  }, {
    h: 'Link budget',
    eq: ['P_{rx} = P_{tx} + G_{tx} − L_{path} + G_{rx} − L_{other}'],
    txt: 'All terms in dB or dBm. The path loss L_{path} grows with distance and frequency.'
  }, {
    h: 'Noise power',
    eq: ['N = −174 dBm/Hz + 10 log_{10}(B) + NF'],
    txt: 'Thermal noise at 290 K plus the receiver noise figure NF. It sets the weakest signal that can be decoded.'
  }, {
    h: 'Frequency reuse',
    eq: ['SINR = S / (I + N)'],
    txt: 'Cells on the same channel interfere. Reuse lowers SINR at the cell edge, which lowers the usable modulation order.'
  }],
  practice: ['Radio planning predicts coverage with propagation models and checks it against drive-test measurements.', 'Capacity planning counts users and busy-hour traffic per cell, then adds carriers, sectors or small cells.', 'Backhaul engineers size each link above the sum of the cell peaks it aggregates and plan protection routes.', 'Optimization engineers tune tilt, power, neighbour lists and handover parameters using measurement data.', 'Troubleshooting follows the chain: handset, air interface, site equipment, transport, core.'],
  challenge: function challenge() {
    var sinr = 15,
      B = 20,
      lin = Math.pow(10, sinr / 10),
      C = B * Math.log2(1 + lin);
    return {
      id: 'ind-telecom',
      title: 'Shannon limit of a 20 MHz carrier',
      story: 'A cell-edge user on a 20 MHz carrier measures an SINR of 15 dB. Estimate the theoretical limit and a realistic rate.',
      given: [['Bandwidth', B + ' MHz'], ['SINR', sinr + ' dB'], ['Implementation factor', '0.75 of the Shannon limit']],
      parts: [{
        id: 'a',
        label: 'SINR as a power ratio',
        unit: '',
        ans: lin,
        tol: 0.1
      }, {
        id: 'b',
        label: 'Shannon limit',
        unit: 'Mb/s',
        ans: C,
        tol: 0.6
      }, {
        id: 'c',
        label: 'Realistic rate',
        unit: 'Mb/s',
        ans: 0.75 * C,
        tol: 0.5
      }],
      steps: ['SINR (linear) = 10^(15/10) = ' + lin.toFixed(2), 'C = B log2(1 + SINR) = 20 x log2(' + (1 + lin).toFixed(2) + ') = ' + C.toFixed(1) + ' Mb/s', 'Realistic rate = 0.75 x ' + C.toFixed(1) + ' = ' + (0.75 * C).toFixed(1) + ' Mb/s'],
      hint: 'Convert dB to a ratio first. log2(x) = log10(x) / log10(2).'
    };
  }
}, {
  id: 'das',
  name: 'IBS-DAS and HetNet',
  icon: 'Building2',
  tag: 'Indoor coverage and small-cell layers',
  sims: ['das'],
  blurb: 'How signal is carried into buildings where the outdoor network cannot reach.',
  chain: [['Signal source', 'A base-station radio port, a small cell or a repeater (BDA) feeds the system. Output power per carrier is the starting point of every budget.'], ['Head-end', 'Combines operators and bands, sets levels and (in active systems) converts RF to optical.'], ['Riser', 'Coax, or fiber in active systems, running up the building to each floor.'], ['Splitters and tappers / remote units', 'Passive splitters divide power; remote units regenerate it. This is where passive and active systems differ.'], ['Antennas', 'Small ceiling or wall antennas radiate the signal at low power. Placement decides coverage.'], ['Users', 'Handsets inside the building. They also see the outdoor macro signal, so handover to and from it must be planned.']],
  how: ['Buildings attenuate outdoor signals. Walls, glass coatings and floors can remove tens of dB, and one outdoor cell cannot supply the capacity of a busy tower or stadium. An in-building system brings the signal in at a low level through many small antennas.', 'A passive DAS distributes the RF from a source through coaxial cable, splitters and connectors, so every dB lost in the distribution comes straight out of the antenna power. An active DAS converts the signal to light, carries it over fiber to remote units that amplify it to a set output, so antenna power no longer depends on the cable run. A hybrid design uses fiber to a unit per floor and coax from there.', 'HetNet means macro cells, small cells and indoor systems working as layers of one network. The layers share spectrum, so their boundaries and handovers need planning.'],
  principles: [{
    h: 'Distribution path (power at the antenna)',
    eq: ['P_{ant} = P_{src} − L_{head} − L_{riser} − L_{split,floor} − L_{split,ant} − L_{horiz} − n · L_{conn}', 'EIRP = P_{ant} + G_{ant}'],
    txt: 'Pure subtraction in dB along the cable. It says how much power reaches each antenna, not what a phone will receive.'
  }, {
    h: 'Cable and splitter loss',
    eq: ['L_{cable} = α(f) · length / 100', 'α(f) = α_{900} · √(f / 900)', 'L_{split} = 10 log_{10}(N) + L_{excess}'],
    txt: 'Coax loss is quoted in dB per 100 m. An N-way equal splitter divides power by N, which is 10 log10 N dB, plus a small excess loss.'
  }, {
    h: 'Coverage prediction (a separate calculation)',
    eq: ['PL(d) = 20 log_{10}(f) − 27.55 + 10 n log_{10}(d) + Σ L_{wall}', 'RSRP = EIRP − 10 log_{10}(12 N_{RB}) − PL'],
    txt: 'Indoor path loss with exponent n and a loss per wall crossed. RSRP is a per-resource-element power, so the carrier power is spread over 12 subcarriers per resource block.'
  }, {
    h: 'Active versus passive',
    eq: ['Passive: P_{ant} falls with every loss', 'Active: P_{ant} = P_{RU} − short jumper'],
    txt: 'In an active system the optical link has its own budget; check it separately.'
  }],
  practice: ['Site survey and floor plans decide antenna positions; walls, lifts and atria drive the layout.', 'A branch-by-branch link budget is made for every antenna; passive systems use tappers to balance power across floors.', 'Connector quality matters: poor joints cause passive intermodulation (PIM), which raises the uplink noise.', 'After installation, cables are swept for return loss and distance-to-fault, and a walk test measures RSRP, SINR and throughput on every floor.', 'Handover zones at entrances, lifts and stairwells are tuned so calls move smoothly between indoor and outdoor cells.'],
  challenge: function challenge() {
    var dbm = 43,
      w = Math.pow(10, dbm / 10) / 1000,
      ls = 10 * Math.log10(8) + 0.5,
      p = dbm - 3 - ls;
    return {
      id: 'ind-das',
      title: 'Power through a head-end and a splitter',
      story: 'A BTS port delivers 43 dBm per carrier to a DAS head-end with a 3 dB combiner, followed by a passive 1:8 splitter.',
      given: [['Source power', dbm + ' dBm'], ['Combiner loss', '3 dB'], ['Splitter', '1:8, loss = 10 log10(N) + 0.5 dB']],
      parts: [{
        id: 'a',
        label: 'Source power in watts',
        unit: 'W',
        ans: w,
        tol: 0.2
      }, {
        id: 'b',
        label: 'Splitter loss',
        unit: 'dB',
        ans: ls,
        tol: 0.05
      }, {
        id: 'c',
        label: 'Power at one splitter output',
        unit: 'dBm',
        ans: p,
        tol: 0.1
      }],
      steps: ['43 dBm = 10^(43/10) mW = ' + (w * 1000).toFixed(0) + ' mW = ' + w.toFixed(1) + ' W', 'Splitter = 10 log10(8) + 0.5 = ' + ls.toFixed(2) + ' dB', 'Output = 43 - 3 - ' + ls.toFixed(2) + ' = ' + p.toFixed(2) + ' dBm'],
      hint: 'W = 10^(dBm/10) / 1000.'
    };
  }
}, {
  id: 'microwave',
  name: 'Microwave',
  icon: 'Satellite',
  tag: 'Point-to-point radio links and backhaul',
  sims: ['mw', 'bh'],
  blurb: 'Narrow-beam radio hops that join cell sites where fiber is not available.',
  chain: [['Indoor unit / modem', 'Modulates the data stream and applies error correction; adaptive modulation lowers the order when fading deepens.'], ['Radio unit', 'Converts to the carrier frequency and amplifies; often mounted directly behind the dish.'], ['Feeder / waveguide', 'Connects radio and antenna; loss here subtracts from the budget at both ends.'], ['Parabolic antenna', 'High-gain dish; gain rises with the square of diameter times frequency.'], ['Radio path', 'Free space plus terrain, atmosphere and weather. The hop must clear obstacles by a fraction of the Fresnel zone.'], ['Far-end antenna and radio', 'Mirror of the transmit chain, followed by the demodulator.']],
  how: ['A microwave hop is two dishes that see each other. The transmitter sends a narrow beam; the receiver picks it up with a similar dish. Because the beam is narrow and high-gain, a few watts of transmit power can bridge tens of kilometres.', 'The path is not just a line. A zone around it, the first Fresnel zone, must be mostly free of obstacles, and the earth bulges up in the middle of a long hop. At frequencies above about 10 GHz, rain is the main cause of outage; at lower frequencies and over long, flat or humid paths, multipath fading dominates. Engineers add fade margin to ride through both.'],
  principles: [{
    h: 'Free-space path loss',
    eq: ['FSPL = 92.45 + 20 log_{10}(f_{GHz}) + 20 log_{10}(d_{km})'],
    txt: 'Loss between two isotropic antennas in free space. It grows 6 dB for every doubling of distance or frequency.'
  }, {
    h: 'Link budget and fade margin',
    eq: ['RSL = P_{tx} − L_{feed} + G_{tx} − FSPL − L_{gas} − L_{diff} + G_{rx} − L_{feed}', 'FM = RSL − S_{rx}'],
    txt: 'RSL is the received signal level; S_rx the receiver threshold for the chosen modulation. FM is the allowance for fading.'
  }, {
    h: 'Fresnel zone and earth bulge',
    eq: ['F_{1} = 17.314 · √(d_{1} d_{2} / (f · d))   (m; d in km, f in GHz)', 'h_{b} = d_{1} d_{2} / (12.742 k)   (m)'],
    txt: 'A hop is normally planned for at least 0.6 F1 clearance at k = 4/3 and no obstruction at a lower k (about 2/3).'
  }, {
    h: 'Rain attenuation (ITU-R P.838-3 and P.530-18)',
    eq: ['γ_{R} = k · R^{α}   (dB/km)', 'A_{0.01} = γ_{R} · d · r', 'A_{p} = A_{0.01} · C_{1} p^{−(C_{2} + C_{3} log_{10} p)}'],
    txt: 'k and α depend on frequency and polarization. r shortens the path to account for rain cells being finite. A_p is the fade exceeded for p percent of the year.'
  }, {
    h: 'Multipath outage (Vigants form)',
    eq: ['U = 6×10^{−7} · A · B · f · d^{3} · 10^{−FM/10}'],
    txt: 'A is a terrain factor and B a climate factor. Useful for 2-11 GHz paths of 6-60 km; it is a planning estimate, not a site prediction.'
  }],
  practice: ['A path survey checks line of sight with terrain data, then confirms obstacles on site.', 'Frequency licensing and interference analysis choose the channel; polarization and antenna discrimination help co-existence.', 'Diversity (space or frequency) and protection (1+1 hot standby) improve availability where multipath is the limit.', 'Commissioning aligns the antennas for maximum received level and compares the result with the predicted RSL and fade margin.', 'Adaptive modulation lets a hop carry high capacity in clear weather and drop to a robust mode in rain instead of failing.'],
  challenge: function challenge() {
    var f = 13,
      d = 25,
      fs = 92.45 + 20 * Math.log10(f) + 20 * Math.log10(d),
      lam = 299.79 / f;
    return {
      id: 'ind-microwave',
      title: 'Path loss of a 13 GHz hop',
      story: 'A 13 GHz link joins two sites 25 km apart. Find the wavelength and the free-space path loss.',
      given: [['Frequency', f + ' GHz'], ['Distance', d + ' km'], ['Speed of light', '3 x 10^8 m/s']],
      parts: [{
        id: 'a',
        label: 'Wavelength',
        unit: 'mm',
        ans: 300 / f,
        tol: 0.1
      }, {
        id: 'b',
        label: 'Free-space path loss',
        unit: 'dB',
        ans: fs,
        tol: 0.1
      }],
      steps: ['Wavelength = c / f = 300 / ' + f + ' = ' + (300 / f).toFixed(2) + ' mm', 'FSPL = 92.45 + 20 log10(13) + 20 log10(25) = 92.45 + ' + (20 * Math.log10(f)).toFixed(2) + ' + ' + (20 * Math.log10(d)).toFixed(2) + ' = ' + fs.toFixed(2) + ' dB'],
      hint: 'Use f in GHz and d in km in the 92.45 formula.'
    };
  }
}, {
  id: 'datacenter',
  name: 'Data Center',
  icon: 'Server',
  tag: 'Leaf-spine fabrics, optics and cabling',
  sims: ['dc'],
  blurb: 'How servers are connected so any machine can talk to any other at high speed.',
  chain: [['Servers', 'Each server connects to a top-of-rack switch with copper or short-reach optics at 10, 25 or 100 Gb/s.'], ['Top-of-rack / leaf switch', 'Aggregates the servers of a rack and connects upward to every spine.'], ['Spine switches', 'Connect all leaves. Any server pair is the same small number of hops apart.'], ['Core / border', 'Connects the fabric to other sites, the internet and the WAN.'], ['Transceivers and cabling', 'Short-reach multimode optics inside a hall, single-mode optics between halls and buildings.']],
  how: ['A modern data center uses a leaf-spine fabric: every leaf switch connects to every spine switch, so traffic between any two racks crosses leaf, spine, leaf. Adding capacity means adding spines or faster links, and any path has the same latency.', 'Optics are chosen by distance and cost. Multimode fiber with short-reach transceivers serves runs of tens to a few hundred metres; single-mode fiber covers kilometres. Each link has a loss budget just like a telecom span, only shorter.'],
  principles: [{
    h: 'Oversubscription',
    eq: ['Ratio = (server ports × server rate) / (uplink ports × uplink rate)'],
    txt: '1:1 means no blocking; 3:1 is common for general workloads when not every server is busy at once.'
  }, {
    h: 'Bisection bandwidth',
    eq: ['B_{bis} = (number of spine links crossing the cut) × link rate'],
    txt: 'The throughput available between two halves of the fabric.'
  }, {
    h: 'Optical link budget',
    eq: ['P_{rx} = P_{tx} − (α L + n_{conn} L_{conn})  ≥  S_{rx} + margin'],
    txt: 'The same rule as the Fiber Link Budget simulator. Dirty connectors are the usual cause of a marginal link.'
  }, {
    h: 'Latency',
    eq: ['t = hops × switch delay + L / (c / n)'],
    txt: 'Light travels at about 5 µs per kilometre in fiber.'
  }],
  practice: ['Design starts from rack count and per-server bandwidth, then sets the oversubscription and spine count.', 'Cabling is documented link by link, with the optic type, fiber type and length recorded.', 'Troubleshooting a failed link: check port status and optics diagnostics (Tx and Rx power), clean and inspect connectors, check fiber type and polarity, then test with a light source and power meter.', 'Capacity is monitored; a link running above 70-80 % of capacity at peak is usually upgraded.'],
  challenge: function challenge() {
    var dn = 48 * 25,
      up = 6 * 100;
    return {
      id: 'ind-dc',
      title: 'Oversubscription of a leaf switch',
      story: 'A leaf switch has 48 server ports at 25 Gb/s and 6 uplinks at 100 Gb/s to the spines.',
      given: [['Server ports', '48 x 25 Gb/s'], ['Uplinks', '6 x 100 Gb/s'], ['Goal', '1:1 (non-blocking)']],
      parts: [{
        id: 'a',
        label: 'Downlink capacity',
        unit: 'Gb/s',
        ans: dn,
        tol: 1,
        dp: 0
      }, {
        id: 'b',
        label: 'Uplink capacity',
        unit: 'Gb/s',
        ans: up,
        tol: 1,
        dp: 0
      }, {
        id: 'c',
        label: 'Oversubscription ratio (n : 1)',
        unit: '',
        ans: dn / up,
        tol: 0.05
      }, {
        id: 'd',
        label: '100 Gb/s uplinks needed for 1:1',
        unit: '',
        ans: dn / 100,
        tol: 0.01,
        dp: 0
      }],
      steps: ['Down = 48 x 25 = ' + dn + ' Gb/s', 'Up = 6 x 100 = ' + up + ' Gb/s', 'Ratio = ' + dn + ' / ' + up + ' = ' + dn / up + ' : 1', 'For 1:1 the uplinks must carry ' + dn + ' Gb/s, which is ' + dn / 100 + ' links of 100 Gb/s'],
      hint: 'Ratio = downlink capacity divided by uplink capacity.'
    };
  }
}, {
  id: 'tv',
  name: 'TV Broadcasting',
  icon: 'Tv',
  tag: 'Digital terrestrial broadcast chains',
  sims: ['tv'],
  blurb: 'How a programme becomes a signal that thousands of receivers decode.',
  chain: [['Studio and playout', 'Produces and schedules video, audio and data.'], ['Encoder', 'Compresses video (for example AVC or HEVC) and audio to a fixed bit rate.'], ['Multiplexer', 'Combines several programmes into one transport stream.'], ['Modulator', 'Applies error correction and maps bits onto OFDM carriers (DVB-T2, ATSC 3.0, ISDB-T are examples).'], ['Transmitter and antenna', 'High-power amplifier, filter, feeder and a gain antenna on a tall mast.'], ['Receivers', 'TVs and set-top boxes. Coverage ends where field strength falls below the receiver threshold.']],
  how: ['A terrestrial broadcast is one transmitter serving a wide area. The programme is compressed, multiplexed with others and turned into an OFDM signal, thousands of narrowband carriers sent together. OFDM tolerates echoes, so several transmitters on the same channel can form a single-frequency network.', 'Coverage is set by effective radiated power (ERP), antenna height, terrain and the field strength a receiver needs. Error correction trades bit rate for robustness: a more robust mode reaches farther but carries fewer programmes.'],
  principles: [{
    h: 'Effective radiated power',
    eq: ['ERP (dBW) = P_{tx} (dBW) − L_{feed} + G_{ant} (dBd)'],
    txt: 'Antenna gain referred to a dipole (dBd). EIRP is 2.15 dB higher than ERP.'
  }, {
    h: 'OFDM timing',
    eq: ['Δf = 1 / T_{u}', 'T_{s} = T_{u} + T_{g}'],
    txt: 'Subcarrier spacing is the inverse of the useful symbol time. The guard interval T_g absorbs echoes shorter than itself.'
  }, {
    h: 'Field strength',
    eq: ['E (dBµV/m) = P_{r} (dBm) + 20 log_{10}(f_{MHz}) + 77.2 − G_{i} (dBi) + L_{feed} (dB)'],
    txt: 'Receivers specify a minimum field strength; planning compares predicted field strength with it.'
  }, {
    h: 'Net bit rate',
    eq: ['R = N_{data} × bits/carrier × code rate / T_{s}'],
    txt: 'More robust constellations and stronger codes lower R but extend coverage.'
  }],
  practice: ['Coverage is predicted with terrain-based propagation models and checked with field-strength measurements.', 'Network design chooses between one high tower and several lower transmitters in a single-frequency network.', 'Station monitoring tracks output power, reflected power (VSWR) and signal quality (MER).', 'Interference with neighbouring channels and neighbouring countries is coordinated.'],
  challenge: function challenge() {
    var P = 10,
      Pd = 10 * Math.log10(P * 1000),
      erp = Pd - 1.5 + 12,
      kw = Math.pow(10, erp / 10) / 1000,
      df = 1 / 896e-6;
    return {
      id: 'ind-tv',
      title: 'ERP and OFDM spacing',
      story: 'A 10 kW transmitter feeds an antenna with 12 dBd gain through a feeder with 1.5 dB loss. The OFDM useful symbol is 896 microseconds.',
      given: [['Transmitter power', '10 kW'], ['Feeder loss', '1.5 dB'], ['Antenna gain', '12 dBd'], ['Useful symbol time', '896 µs']],
      parts: [{
        id: 'a',
        label: 'Transmitter power',
        unit: 'dBW',
        ans: Pd,
        tol: 0.05
      }, {
        id: 'b',
        label: 'ERP',
        unit: 'dBW',
        ans: erp,
        tol: 0.1
      }, {
        id: 'c',
        label: 'ERP',
        unit: 'kW',
        ans: kw,
        tol: 1
      }, {
        id: 'd',
        label: 'Subcarrier spacing',
        unit: 'Hz',
        ans: df,
        tol: 1,
        dp: 0
      }],
      steps: ['10 kW = 10 log10(10 000) = ' + Pd.toFixed(1) + ' dBW', 'ERP = ' + Pd.toFixed(1) + ' - 1.5 + 12 = ' + erp.toFixed(1) + ' dBW', 'ERP = 10^(' + erp.toFixed(1) + '/10) = ' + (kw * 1000).toFixed(0) + ' W = ' + kw.toFixed(1) + ' kW', 'Spacing = 1 / 896 µs = ' + df.toFixed(0) + ' Hz'],
      hint: 'dBW = 10 log10(P in watts).'
    };
  }
}, {
  id: 'drivetest',
  name: 'Drive Testing and RF Optimization',
  icon: 'Car',
  tag: 'Measure, find the cause, change the network',
  sims: ['dt'],
  blurb: 'How engineers measure a live network from a vehicle and decide what to change.',
  chain: [['Test phone / scanner', 'A phone logs what a user would see; a scanner measures all cells, even ones the phone is not using.'], ['GPS and logger', 'Stamps every measurement with a position and time.'], ['Post-processing', 'Maps and statistics: coverage by threshold, handover events, failures.'], ['Analysis', 'Separates causes: weak coverage, interference, pilot pollution, missing neighbours, parameter faults.'], ['Optimization actions', 'Tilt, azimuth, power, neighbour relations, handover parameters, new sites.'], ['Re-test', 'The same route is driven again to confirm the change helped.']],
  how: ['A drive test collects radio measurements along a planned route. The key LTE quantities are RSRP (signal level of the reference signal), RSRQ (signal quality relative to total received power) and SINR (signal against interference plus noise), together with the serving cell, neighbours and every handover.', 'Engineers read the results in three layers: is there enough signal (RSRP), is it clean (SINR, RSRQ), and does the phone move between cells at the right place and time (handover events). A weak-coverage hole needs more signal; an interference problem usually needs less of the wrong signal.'],
  principles: [{
    h: 'Measurement definitions',
    eq: ['RSRQ = N_{RB} · RSRP / RSSI', 'SINR = S / (I + N)'],
    txt: 'RSRP is power per resource element (dBm), not the whole carrier. RSRQ falls as the load of all cells rises (about −3 dB in an empty cell, about −10.8 dB in a fully loaded one).'
  }, {
    h: 'Path loss with shadowing',
    eq: ['PL = 40(1 − 4×10^{−3} Δh_{b}) log_{10}(R) − 18 log_{10}(Δh_{b}) + 21 log_{10}(f) + 80', 'RSRP = P_{RE} + G − L − PL − X_{σ}'],
    txt: '3GPP TR 36.942 macro model (R in km, f in MHz, base-station height above rooftops Δh_b in m). X_σ is slow shadow fading.'
  }, {
    h: 'Handover event A3',
    eq: ['M_{n} > M_{s} + Off  held for the time-to-trigger'],
    txt: 'The neighbour must beat the serving cell by an offset for a set time. Too low and the phone ping-pongs; too high or too slow and the call drops before it hands over.'
  }, {
    h: 'Coverage KPI',
    eq: ['coverage % = samples with RSRP ≥ threshold / all samples'],
    txt: 'Thresholds such as −105 dBm RSRP and 0 dB SINR are common starting points, but they are operator specific.'
  }],
  practice: ['Plan the route to cover the cluster and the roads that matter to users.', 'Check the equipment, the GPS fix and the log settings before driving.', 'Plot RSRP, SINR and events on a map; list the worst segments and their serving and dominant cells.', 'Classify each problem: coverage hole, overshoot, pilot pollution, missing neighbour, late or early handover.', 'Change one thing at a time, record it, and drive again.'],
  challenge: function challenge() {
    var rsrp = -95,
      rssi = -65,
      n = 50,
      rq = 10 * Math.log10(n) + rsrp - rssi;
    return {
      id: 'ind-dt',
      title: 'RSRQ from RSRP and RSSI',
      story: 'A test phone reports RSRP = -95 dBm and RSSI = -65 dBm on a 10 MHz carrier (50 resource blocks).',
      given: [['RSRP', rsrp + ' dBm'], ['RSSI', rssi + ' dBm'], ['Resource blocks', n]],
      parts: [{
        id: 'a',
        label: '10 log10(N_RB)',
        unit: 'dB',
        ans: 10 * Math.log10(n),
        tol: 0.05
      }, {
        id: 'b',
        label: 'RSRQ',
        unit: 'dB',
        ans: rq,
        tol: 0.1
      }],
      steps: ['10 log10(50) = ' + (10 * Math.log10(n)).toFixed(2) + ' dB', 'RSRQ = 10 log10(N_RB) + RSRP - RSSI = ' + (10 * Math.log10(n)).toFixed(2) + ' + (' + rsrp + ') - (' + rssi + ') = ' + rq.toFixed(2) + ' dB'],
      hint: 'In dB: RSRQ = 10 log10(N) + RSRP(dBm) - RSSI(dBm).'
    };
  }
}, {
  id: 'fiber',
  name: 'Fiber / Optical Transport',
  icon: 'Cable',
  tag: 'Light over glass, from campus to submarine',
  sims: ['fo'],
  blurb: 'How light carries data over glass and how engineers make sure enough of it arrives.',
  chain: [['Transmitter', 'A laser driven by the data signal, at 850, 1310 or 1550 nm.'], ['Connector', 'Joins patch cords to equipment; a speck of dust can add decibels of loss.'], ['Fiber and splices', 'Single-mode (about 9 µm core) for distance, multimode (50 µm) for short links. Fusion splices join lengths with very low loss.'], ['Passive splitter / WDM / amplifier', 'Splitters share one fiber among many users; WDM carries several wavelengths; amplifiers extend very long spans.'], ['Connector', 'The far-end connection.'], ['Receiver', 'A photodiode converts light back to current; it needs a minimum power (sensitivity) and must not exceed a maximum (overload).']],
  how: ['Light travels in the core of a glass fiber and stays there because the cladding has a lower refractive index. Single-mode fiber carries one mode and has low loss and no modal dispersion, so it is used for long links. Multimode fiber is cheaper to connect and used for short runs inside buildings.', 'A link works when the power arriving at the receiver lies between its sensitivity and its overload level. The loss budget adds up every loss on the way, and the engineer keeps a design margin for ageing, repairs and temperature.'],
  principles: [{
    h: 'Power in dBm',
    eq: ['P (dBm) = 10 log_{10}(P / 1 mW)'],
    txt: 'Losses then simply subtract. A loss of 3 dB halves the power.'
  }, {
    h: 'Loss budget',
    eq: ['L = α · L_{km} + n_{c} L_{c} + n_{s} L_{s} + L_{split} + L_{other}', 'P_{rx} = P_{tx} − L'],
    txt: 'Typical single-mode attenuation is about 0.35 dB/km at 1310 nm and 0.22 dB/km at 1550 nm; typical values, check the cable datasheet.'
  }, {
    h: 'Margin and reach',
    eq: ['Margin = P_{rx} − S_{rx}', 'L_{max} = (P_{tx} − S_{rx} − M − L_{fixed}) / α'],
    txt: 'The longest span that still keeps a design margin M. Fixed losses are the connectors, splices and splitters.'
  }, {
    h: 'Overload',
    eq: ['P_{rx,max} = P_{tx,max} − L  ≤  P_{ovl}'],
    txt: 'A short, clean link can send too much light. The fix is an optical attenuator.'
  }],
  practice: ['Test every installed link with a light source and power meter (and an OTDR to locate events), and compare it with the budget.', 'Clean and inspect connector end faces before mating; contamination is the most common cause of excess loss.', 'Keep a record of loss per link so later faults can be compared against the baseline.', 'Allow a design margin for future repair splices and ageing.', 'Dispersion and optical noise, which this simulator does not model, limit very long or very fast links.'],
  challenge: function challenge() {
    var a = 0.22,
      km = 40,
      loss = a * km + 2 * 0.5 + 3 * 0.1,
      tx = -3,
      sens = -24,
      prx = tx - loss;
    return {
      id: 'ind-fiber',
      title: 'A 40 km single-mode span',
      story: 'Two facilities are joined by 40 km of single-mode fiber at 1550 nm. The Tx power is -3 dBm and the receiver sensitivity is -24 dBm.',
      given: [['Attenuation', a + ' dB/km'], ['Length', km + ' km'], ['Connectors', '2 x 0.5 dB'], ['Splices', '3 x 0.1 dB']],
      parts: [{
        id: 'a',
        label: 'Total loss',
        unit: 'dB',
        ans: loss,
        tol: 0.05
      }, {
        id: 'b',
        label: 'Received power',
        unit: 'dBm',
        ans: prx,
        tol: 0.05
      }, {
        id: 'c',
        label: 'Margin',
        unit: 'dB',
        ans: prx - sens,
        tol: 0.05
      }],
      steps: ['Fiber = 0.22 x 40 = 8.80 dB; connectors = 1.00 dB; splices = 0.30 dB', 'Total = ' + loss.toFixed(2) + ' dB', 'P_rx = -3 - ' + loss.toFixed(2) + ' = ' + prx.toFixed(2) + ' dBm; margin = ' + prx.toFixed(2) + ' - (-24) = ' + (prx - sens).toFixed(2) + ' dB'],
      hint: 'Add the three losses, then subtract from the transmit power.'
    };
  }
}, {
  id: 'rftest',
  name: 'RF Testing and Measurement',
  icon: 'AudioWaveform',
  tag: 'Instruments, units and what they reveal',
  sims: ['sa'],
  blurb: 'What RF engineers measure, with which instrument, and how to read the numbers.',
  chain: [['Device under test', 'An amplifier, filter, antenna, cable or whole radio.'], ['Coupler / attenuator', 'Protects the instrument and sets the signal level; its loss is subtracted from readings.'], ['Signal generator', 'Provides a known test signal at a known level and frequency.'], ['Spectrum analyzer', 'Shows power against frequency: signals, harmonics, noise, spurious emissions.'], ['Vector network analyzer', 'Measures reflection and transmission (S-parameters) with phase.'], ['Power meter', 'Gives accurate average power.']],
  how: ['RF measurement turns the invisible into numbers. A spectrum analyzer sweeps a narrow filter across a frequency range and plots the power it sees. A vector network analyzer sends a known signal into a device and measures what is reflected and what passes through. A power meter measures total power accurately.', 'Good measurement depends on the setup: cable and attenuator losses, the resolution bandwidth, the noise floor of the instrument, and matched impedances. Ignoring them is the most common reason for results that do not agree with theory.'],
  principles: [{
    h: 'Power units',
    eq: ['P (dBm) = 10 log_{10}(P / 1 mW)', 'P (dBW) = P (dBm) − 30'],
    txt: '0 dBm is 1 mW; +30 dBm is 1 W.'
  }, {
    h: 'Analyzer noise floor',
    eq: ['DANL = −174 dBm/Hz + 10 log_{10}(RBW) + NF'],
    txt: 'Narrowing the resolution bandwidth by 10 lowers the displayed noise by 10 dB.'
  }, {
    h: 'Reflection',
    eq: ['VSWR = (1 + |Γ|) / (1 − |Γ|)', 'RL = −20 log_{10}|Γ|', 'ML = −10 log_{10}(1 − |Γ|^{2})'],
    txt: 'Γ is the reflection coefficient. Return loss RL and mismatch loss ML describe how much power is reflected and lost.'
  }, {
    h: 'Time and frequency',
    eq: ['x(t) = Σ A_{n} cos(2π f_{n} t + φ_{n})'],
    txt: 'A signal in time is a sum of sinusoids; the analyzer shows their amplitudes against frequency.'
  }],
  practice: ['Calibrate the instrument and include the loss of every cable and attenuator in the reading.', 'Choose the span and RBW to resolve the signals you care about; a narrow RBW is slower but shows weaker signals.', 'Check the noise floor before concluding that a spur is absent.', 'Measure return loss of antennas and feeder lines before and after installation.', 'Record the test setup with the result so it can be repeated.'],
  challenge: function challenge() {
    var v = 1.5,
      g = (v - 1) / (v + 1),
      rl = -20 * Math.log10(g),
      ml = -10 * Math.log10(1 - g * g);
    return {
      id: 'ind-rf',
      title: 'Return loss and mismatch loss',
      story: 'An antenna measured at its feed has a VSWR of 1.5.',
      given: [['VSWR', v]],
      parts: [{
        id: 'a',
        label: 'Reflection coefficient |Γ|',
        unit: '',
        ans: g,
        tol: 0.005
      }, {
        id: 'b',
        label: 'Return loss',
        unit: 'dB',
        ans: rl,
        tol: 0.1
      }, {
        id: 'c',
        label: 'Mismatch loss',
        unit: 'dB',
        ans: ml,
        tol: 0.01
      }],
      steps: ['|Γ| = (VSWR - 1) / (VSWR + 1) = 0.5 / 2.5 = ' + g.toFixed(3), 'RL = -20 log10(' + g.toFixed(3) + ') = ' + rl.toFixed(2) + ' dB', 'ML = -10 log10(1 - ' + (g * g).toFixed(3) + ') = ' + ml.toFixed(3) + ' dB'],
      hint: 'Start from |Γ| = (VSWR - 1) / (VSWR + 1).'
    };
  }
}];
export var LAB_LEARN = {
  das: {
    how: ['A distributed antenna system (DAS) spreads one signal source over many small antennas so that every part of a building gets coverage. The system has a source (a base-station port, small cell or repeater), a head-end, a riser up the building, distribution to each floor and the antennas themselves.', 'Passive DAS uses coaxial cable, splitters and connectors only. Nothing amplifies the signal, so power at an antenna equals source power minus every loss on its branch. A branch that is long, or sits behind many splits, ends up weaker, and installers use tappers or attenuators to balance branches.', 'Active DAS converts RF to light at the head-end and carries it over fiber to remote units. Each unit amplifies to a set output, so the antenna power no longer depends on how far the unit is from the head-end. What matters instead is the optical budget of the fiber. Hybrid DAS runs fiber to one unit per floor and coax from there.', 'This simulator does two separate calculations. Distribution path: how much power reaches each antenna port. RF coverage: how that power spreads through a floor with walls. The second is a simplified estimate for teaching; a real design uses a survey and prediction software.'],
    princ: 'das',
    practice: 'das',
    assump: ['Power values are per carrier (the whole carrier, in dBm). RSRP values are per resource element: carrier power minus 10 log10(12 N_RB).', 'Cable attenuation scales with the square root of frequency from a typical value at 900 MHz. Vendor curves differ slightly.', 'Splitters are equal-split with 0.5 dB excess loss. Connector loss is a fixed value per connector pair. No PIM, no return loss, no VSWR.', 'Star topology: one cable per floor from the head-end and one cable per antenna from the floor splitter. Horizontal length = stub + 1.25 x distance along the corridor.', 'Coverage: single floor, no floor-to-floor leakage, receiver 0 dBi, no body loss, one frequency, walls counted by ray crossings.'],
    limits: ['The indoor model has one path-loss exponent for the whole floor; real buildings vary from room to room.', 'No fading, no multipath, no reflections, no interference from the outdoor network or other antennas.', 'The result is a teaching estimate and is not a substitute for a site survey, a calibrated prediction or a walk test.']
  },
  mw: {
    how: ['A microwave link joins two sites with a pair of directional dishes. The budget starts from transmit power, adds antenna gains, and subtracts the free-space path loss, the feeder losses and any extra losses such as gas absorption or diffraction. What is left is the received signal level (RSL). The distance between RSL and the receiver threshold is the fade margin.', 'The path must also be physically clear. Radio energy spreads in a zone around the straight line; the first Fresnel zone contains most of it. The earth itself bulges up between the sites by an amount that depends on distance and the atmosphere (the k-factor). The profile view shows the terrain with the bulge added, the line of sight and the Fresnel zone.', 'A link fails when a fade eats the margin. Rain fades matter above about 10 GHz and are estimated with the ITU-R P.838 and P.530 methods. Multipath fading matters most below about 11 GHz over long paths and is estimated here with the Vigants form. Availability is the fraction of the year the margin is not exceeded.'],
    princ: 'mw',
    practice: 'mw',
    assump: ['Rain: ITU-R P.838-3 specific attenuation from the Gaussian-sum fit of k and alpha given in the Recommendation (defined from 1 to 1000 GHz; outside that the frequency is held at the nearest limit); path reduction and percentage scaling from ITU-R P.530-18. The 0.01 % rain rate is an input, not a site value. For a real site use ITU-R P.837.', 'Multipath: Vigants form with terrain factor A and climate factor B. It is annual, non-diversity, and intended for 2-11 GHz. It is a teaching rule, not the ITU-R P.530-17 method: it ignores the location and the antenna heights above sea level, and for the default factors it asks for a fade margin from about 17 dB below to 11 dB above the P.530-17 fade depth (compared for seven locations, 10 to 50 km, 6 and 11 GHz and 99.99 and 99.999 %). Use P.530-17 for a real design.', 'Gaseous absorption uses a coarse table that departs from ITU-R P.676 (1013.25 hPa, 15 C, 7.5 g/m3) by -15 % to +58 % at its ten frequencies, and from a 12 g/m3 atmosphere by up to 41 %. It matches no single atmosphere, so replace it with the ITU-R P.676 value for a real design.', 'Diffraction: single knife edge (ITU-R P.526 approximation) at the worst point; clearance is checked at the chosen k and at k = 2/3.', 'Receiver threshold = -174 dBm/Hz + 10 log10(bandwidth) + noise figure + required SNR. The required SNR values are typical figures that include coding.', 'Rain and multipath unavailability are added, which is conservative because the two rarely happen together.'],
    limits: ['The terrain is a generated profile, not survey data.', 'Rain model validity: up to 40 GHz and 60 km here, which is the stated range of the ITU-R P.530 method. The P.838-3 coefficients themselves are defined from 1 to 1000 GHz, but the path-reduction and percentage-scaling steps are not stated for that range.', 'Reflections from water, ducting, diversity and interference are not modelled.', 'Capacity is approximate (symbol rate = bandwidth / 1.25, 90 % efficiency).']
  },
  dt: {
    how: ['In a drive test an engineer drives a planned route with test phones, a scanner and a GPS logger. At each position the phone reports the serving cell and the strength and quality of the signals it hears. A map of those readings shows where the network is strong, where it is weak, and where the phone changes cell.', 'Here the vehicle drives past four synthetic cells (A to D). Cells use an omni-directional pattern and one carrier. A shadow zone on the route stands in for a building cluster. Every value on the screen is generated by the model below; none of it comes from a real network.', 'Read the display in three steps. First RSRP: is the wanted signal strong enough? Then SINR and RSRQ: is it clean, or is another cell competing? Finally the serving-cell trace: does the handover occur where it should? The report at the bottom collects the findings the way a drive-test report would.'],
    princ: 'dt',
    practice: 'dt',
    assump: ['SIMULATED DATA. The cells, route, coordinates and measurements are synthetic and do not describe any real network.', 'Path loss: 3GPP TR 36.942 macro model (urban); the shadow zone adds a smooth extra loss; shadowing is a repeatable pseudo-random field with a 50 m correlation distance. Its standard deviation is about 0.99 times the chosen value and no value exceeds 2.32 times it.', 'Each cell radiates a fixed total power over the chosen number of resource blocks; RSRP is the power per resource element.', 'RSRQ and SINR use the load of the neighbour cells as a share of resource elements that interfere. Own-cell load shapes RSRQ.', 'Handover: event A3 with offset and time-to-trigger on raw RSRP, with no filtering. Radio link failure: SINR below the threshold for 1 s.', 'Throughput is a Shannon-bounded estimate (0.75 factor, 5.55 b/s/Hz cap), not a scheduler result.'],
    limits: ['Omni cells only: real sites have three sectors with antenna patterns and tilt.', 'No fast fading, no mobility-dependent Doppler, no uplink, no MIMO, no carrier aggregation.', 'The coverage hole is a fixed obstruction on the route; the effect of moving it is not modelled.']
  },
  fo: {
    how: ['A fiber link needs enough light at the receiver. The transmitter launches a power (dBm) and every element on the way takes some of it: the fiber itself (dB per kilometre), each connector pair, each splice and any splitter. Subtracting the sum from the launch power gives the received power.', 'The receiver must see at least its sensitivity, so the margin is received power minus sensitivity. Engineers keep part of that margin as a design allowance for ageing, repairs and temperature. A receiver also has an overload level: a very short, clean link can send too much power and needs an attenuator.', 'The level diagram shows power falling step by step along the path, with the receiver limits as horizontal lines. The sweep shows how the margin shrinks as the span gets longer.'],
    princ: 'fo',
    practice: 'fo',
    assump: ['Attenuation values are typical datasheet figures: single-mode 0.35 dB/km at 1310 nm and 0.22 dB/km at 1550 nm; multimode 3.0 dB/km at 850 nm and 1.0 dB/km at 1300 nm. You can type another value.', 'Transceiver presets use the launch powers, sensitivities and overload levels commonly published for the IEEE 802.3 10GBASE-LR, -ER and -SR optics. Real modules differ; use the datasheet.', 'Splitter insertion loss uses a typical planar-lightwave-circuit value: 10 log10(N) + 0.35 log2(N) + 0.2 dB.', 'The worst case uses minimum launch power; the overload check uses maximum launch power.'],
    limits: ['Chromatic and modal dispersion, polarization effects and optical noise are not modelled, and they limit high-rate links before loss does.', 'Connector and splice losses are single values; real values vary from joint to joint.', 'Aging, bends and temperature are covered only by the design margin you enter.']
  }
};
export var LAB_PRINC = {
  das: [{
    h: 'Cable loss',
    eq: ['L_{cable} = α(f) · length / 100', 'α(f) = α_{900} · √(f / 900)'],
    txt: 'Coax attenuation is quoted in dB per 100 m. It rises with the square root of frequency because skin-effect loss dominates.'
  }, {
    h: 'Splitters',
    eq: ['L_{split} = 10 log_{10}(N) + L_{excess}'],
    txt: 'Dividing the power N ways costs 10 log10 N dB. A 1:2 splitter costs about 3 dB, a 1:4 about 6, a 1:8 about 9.'
  }, {
    h: 'Power at the antenna port (distribution path)',
    eq: ['P_{ant} = P_{src} − L_{head} − L_{riser} − L_{split,floor} − L_{split,ant} − L_{horiz} − n · L_{conn}', 'EIRP = P_{ant} + G_{ant}'],
    txt: 'Passive branch. In an active system P_ant is the unit output minus the short jumper.'
  }, {
    h: 'Optical budget (active and hybrid)',
    eq: ['L_{opt} = α_{f} · L_{km} + n · L_{conn,opt}', 'Margin = Budget − L_{opt}'],
    txt: 'The optical budget is a property of the chosen DAS vendor and equipment. The 10 dB used here is a placeholder, not a product value.'
  }, {
    h: 'Indoor path loss (coverage prediction)',
    eq: ['PL(d) = 20 log_{10}(f_{MHz}) − 27.55 + 10 n log_{10}(d) + N_{walls} · L_{wall}'],
    txt: 'The first two terms are the free-space loss at 1 m. The exponent n is about 2 in open space and 3 or more in an obstructed office.'
  }, {
    h: 'From carrier power to RSRP',
    eq: ['RSRP = P_{carrier} − 10 log_{10}(12 · N_{RB})'],
    txt: 'A 10 MHz LTE carrier has 50 resource blocks, so RSRP is 27.8 dB below the carrier power at the same point.'
  }],
  mw: [{
    h: 'Free-space path loss',
    eq: ['FSPL = 92.45 + 20 log_{10}(f_{GHz}) + 20 log_{10}(d_{km})'],
    txt: 'Doubling the distance or the frequency adds 6 dB.'
  }, {
    h: 'Parabolic antenna gain',
    eq: ['G = 10 log_{10}(η · (π D f / c)^{2})'],
    txt: 'D is the diameter, f the frequency, η the efficiency (0.6 here). Doubling D adds 6 dB per end.'
  }, {
    h: 'Link budget and fade margin',
    eq: ['RSL = P_{tx} − L_{feed} + G_{tx} − FSPL − L_{gas} − L_{diff} + G_{rx} − L_{feed}', 'S_{rx} = −174 + 10 log_{10}(B) + NF + SNR_{req}', 'FM = RSL − S_{rx}'],
    txt: 'Distances in km, frequency in GHz, bandwidth B in Hz.'
  }, {
    h: 'First Fresnel radius and earth bulge',
    eq: ['F_{1} = 17.314 · √(d_{1} d_{2} / (f · d))', 'h_{b} = d_{1} d_{2} / (12.742 · k)'],
    txt: 'F1 in metres with d in km and f in GHz. With k = 4/3 the effective earth radius is 4/3 of the real one.'
  }, {
    h: 'Clearance and diffraction',
    eq: ['ν = −√2 · c / F_{1}', 'J(ν) = 6.9 + 20 log_{10}(√((ν − 0.1)^{2} + 1) + ν − 0.1)   (ν > −0.78)'],
    txt: 'c is the clearance above the terrain (negative when blocked). At c = 0.6 F1 the loss is zero, which is why 0.6 F1 is a common criterion.'
  }, {
    h: 'Rain attenuation (ITU-R P.838-3, P.530-18)',
    eq: ['γ_{R} = k · R^{α}', 'r = 1 / (0.477 d^{0.633} R_{0.01}^{0.073 α} f^{0.123} − 10.579 (1 − e^{−0.024 d}))', 'A_{0.01} = γ_{R} · d · r', 'A_{p} = A_{0.01} · C_{1} p^{−(C_{2} + C_{3} log_{10} p)}'],
    txt: 'R in mm/h exceeded 0.01 % of the year. C1-C3 depend on frequency. p is a percentage between 0.001 and 1.'
  }, {
    h: 'Multipath and availability',
    eq: ['U_{mp} = 6×10^{−7} · A · B · f · d^{3} · 10^{−FM/10}', 'Availability = 100 · (1 − U_{rain} − U_{mp})'],
    txt: 'A: terrain roughness (4 smooth, 1 average, 0.25 mountainous). B: climate (0.5 hot humid, 0.25 average, 0.125 dry).'
  }],
  dt: [{
    h: 'Path loss (3GPP TR 36.942 macro)',
    eq: ['PL = 40(1 − 4×10^{−3} Δh_{b}) log_{10}(R) − 18 log_{10}(Δh_{b}) + 21 log_{10}(f) + 80'],
    txt: 'R in km, f in MHz, Δh_b in metres above rooftops. At 2 GHz and 15 m this gives 128.1 + 37.6 log10(R).'
  }, {
    h: 'RSRP',
    eq: ['P_{RE} = P_{tx} − 10 log_{10}(12 · N_{RB})', 'RSRP = P_{RE} + G_{ant} − L_{cable} − PL − X_{σ} − L_{shadow zone}'],
    txt: 'X_σ is log-normal shadow fading with the chosen standard deviation.'
  }, {
    h: 'SINR',
    eq: ['SINR = RSRP_{s} / (Σ RSRP_{n} · load_{n} + N)', 'N = −174 + 10 log_{10}(15 kHz) + NF  (dBm per subcarrier)'],
    txt: 'Neighbour cells interfere in proportion to how many of their resource elements are in use.'
  }, {
    h: 'RSRQ',
    eq: ['RSRQ = N_{RB} · RSRP / RSSI'],
    txt: 'RSSI includes the serving cell, all neighbours and noise. An empty cell gives about −3 dB; a fully loaded one about −10.8 dB.'
  }, {
    h: 'Handover event A3',
    eq: ['RSRP_{n} > RSRP_{s} + Off,  true for TTT'],
    txt: 'Raising the offset or the time-to-trigger reduces ping-pong but delays the handover; at speed the delay can end in radio link failure.'
  }, {
    h: 'Throughput estimate',
    eq: ['T ≈ BW · 0.75 · min(5.55, log_{2}(1 + SINR))'],
    txt: 'A rough indication, not the result of a scheduler.'
  }],
  fo: [{
    h: 'Power in dBm',
    eq: ['P (dBm) = 10 log_{10}(P / 1 mW)'],
    txt: 'A 3 dB loss halves the power; a 10 dB loss leaves a tenth.'
  }, {
    h: 'Loss budget',
    eq: ['L = α · L_{km} + n_{c} · L_{c} + n_{s} · L_{s} + L_{split} + L_{other}', 'P_{rx} = P_{tx} − L'],
    txt: 'Add up every loss on the path.'
  }, {
    h: 'Margin',
    eq: ['Margin = P_{rx} − S_{rx}', 'Spare = Margin − M_{design}'],
    txt: 'Spare must be zero or positive for the link to meet the design rule.'
  }, {
    h: 'Maximum reach',
    eq: ['L_{max} = (P_{tx} − S_{rx} − M − L_{fixed}) / α'],
    txt: 'The span is limited by the fiber term only; connectors and splices are fixed.'
  }, {
    h: 'Receiver overload',
    eq: ['P_{rx,max} = P_{tx,max} − L  ≤  P_{ovl}'],
    txt: 'Use the maximum launch power for this check and the minimum for the sensitivity check.'
  }, {
    h: 'Splitter loss',
    eq: ['L_{split} ≈ 10 log_{10}(N) + 0.35 log_{2}(N) + 0.2'],
    txt: 'Typical planar splitter values: about 3.6 dB for 1:2, 7 dB for 1:4, 10.3 dB for 1:8.'
  }]
};
export var LAB_PRAC = {
  das: ['Collect floor plans and the requirements (operators, bands, capacity) before choosing a DAS type.', 'Decide antenna positions from the plans and a short survey, then size every branch with a link budget like the one shown here.', 'Balance branches. In a passive system the short branches are padded (tappers) so that antenna powers are close.', 'Check EIRP against local rules and the antenna rating, and keep clear of other equipment on the ceiling.', 'Commissioning: sweep the cables for return loss and distance-to-fault, then walk test each floor measuring RSRP, SINR and throughput, and compare with the design.', 'Tune handover at entrances, lifts and stairwells so that calls move cleanly between the indoor and outdoor cells.'],
  mw: ['Check line of sight on terrain data, then confirm obstacles on a site visit.', 'Choose frequency and polarization with the regulator\'s licensing process, and check interference.', 'Choose dish sizes from the budget: a larger dish gains 6 dB per doubling of diameter at each end.', 'Select the modulation for the capacity needed and keep the fade margin that the availability target requires.', 'Add diversity or protection where multipath dominates, and a lower modulation mode where rain dominates.', 'At commissioning, align the antennas for maximum received level and compare the result with the design RSL.'],
  dt: ['Plan the route across the cluster and the roads that matter, and agree the thresholds with the customer.', 'Log with a phone and a scanner, with a GPS fix, and check the logging settings before starting.', 'Map RSRP, SINR and events. List the worst segments with their serving and dominant cells.', 'Classify: weak coverage (RSRP low), interference or pilot pollution (RSRP fine, SINR low), missing neighbour (sudden drops at cell borders), handover too late or too early.', 'Choose one change: tilt, azimuth, power, neighbour list or handover parameter. Document it and drive again.', 'Report the results in a table: coverage %, SINR %, handover count and failures, and the list of fixes.'],
  fo: ['Calculate the budget before ordering optics, using the worst-case Tx and the maximum loss values from the datasheets.', 'Install, clean and inspect connectors, and keep the bend radius.', 'Test with a light source and power meter (end-to-end loss) and an OTDR (location of events). Compare with the budget.', 'Record the measured loss per link as the baseline for future troubleshooting.', 'If the link is too short for the receiver, add an attenuator rather than reducing the transmitter below its range.', 'Allow design margin for repairs: each future splice adds loss.']
};
export var LAB_KEY = 'comms-lab-v1';
export function labLoad() {
  var key = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : LAB_KEY;
  try {
    var j = JSON.parse(localStorage.getItem(key));
    return _objectSpread({
      recent: [],
      solved: {}
    }, j && _typeof(j) === 'object' ? j : {});
  } catch (e) {
    return {
      recent: [],
      solved: {}
    };
  }
}
export function labSave(s) {
  var key = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : LAB_KEY;
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch (e) {}
}
export function labPoke(key) {
  try {
    window.dispatchEvent(new CustomEvent('labstore', {
      detail: key
    }));
  } catch (e) {}
}
export function useLabStore() {
  var key = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : LAB_KEY;
  var _useState169 = useState(function () {
      return labLoad(key);
    }),
    _useState170 = _slicedToArray(_useState169, 2),
    s = _useState170[0],
    setS = _useState170[1];
  var up = useCallback(function (f) {
    return setS(function (p) {
      var n = f(p);
      labSave(n, key);
      return n;
    });
  }, [key]);
  useEffect(function () {
    var f = function f(e) {
      if (e.detail === key) setS(labLoad(key));
    };
    window.addEventListener('labstore', f);
    return function () {
      return window.removeEventListener('labstore', f);
    };
  }, [key]);
  return [s, up];
}
export var PackCtx = React.createContext(null);
export var usePack = function usePack() {
  return React.useContext(PackCtx);
};
