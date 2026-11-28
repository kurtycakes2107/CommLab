// Specialty simulator list, learning text and practice
// Recovered from CommsLab v34 (main script lines 31188-31816).
import { SP } from './models.js';
import { _objectSpread } from '../core/helpers.js';

export var SPEC_SIMS = [{
  id: 'sat',
  n: 1,
  name: 'Satellite Link Designer',
  ind: 'satellite',
  icon: 'SatelliteDish',
  live: true,
  sum: 'Pick an orbit and a band, size the dishes and see uplink, downlink, delay and rain fade decide whether the link closes.',
  skills: 'Slant range, FSPL, G/T, C/N0, Es/N0, rain fade, delay'
}, {
  id: 'tel',
  n: 2,
  name: 'Telephony Traffic Calculator',
  ind: 'telephony',
  icon: 'Phone',
  live: true,
  sum: 'Size trunk groups and call centres with Erlang B and Erlang C: offered traffic, blocking, waiting and the circuits you need.',
  skills: 'Erlangs, blocking, grade of service, service level'
}, {
  id: 'rad',
  n: 3,
  name: 'Radar Range Explorer',
  ind: 'radar',
  icon: 'Radar',
  live: true,
  sum: 'Build a pulse radar and find how far it sees a target, what the PRF does to range and speed ambiguity, and when the horizon wins.',
  skills: 'Radar equation, Pd/Pfa, PRF, Doppler, radar horizon'
}, {
  id: 'wl',
  n: 4,
  name: 'Wi-Fi and IoT Link Planner',
  ind: 'wireless',
  icon: 'Wifi',
  live: true,
  sum: 'Compare Wi-Fi, Bluetooth, Zigbee and LoRa links: sensitivity ladders, range through walls, LoRa airtime and battery life.',
  skills: 'Sensitivity, MCS and SF ladders, path loss, airtime, duty cycle'
}, {
  id: 'mimo',
  n: 5,
  name: 'Array and MIMO Lab',
  ind: 'mimo',
  icon: 'RadioTower',
  live: true,
  sum: 'Steer a phased array and read its beamwidth, sidelobes and grating lobes, then compare the capacity of MIMO channels.',
  skills: 'Array factor, beamwidth, grating lobes, MIMO capacity'
}, {
  id: 'ip',
  n: 6,
  name: 'OSPF Path Explorer',
  ind: 'routing',
  icon: 'Route',
  live: true,
  sum: 'Change the OSPF reference bandwidth, fail links and watch the shortest-path tree choose, split and reroute traffic.',
  skills: 'OSPF cost, shortest path, ECMP, failover'
}, {
  id: 'opt',
  n: 7,
  name: 'PON and DWDM Planner',
  ind: 'optical',
  icon: 'Cable',
  live: true,
  sum: 'Check a GPON budget for a split ratio and distance, or find how many amplified spans a DWDM line can run before OSNR fails.',
  skills: 'ODN loss, split ratio, OSNR, spans, capacity'
}, {
  id: 'hf',
  n: 8,
  name: 'HF Skywave Planner',
  ind: 'hf',
  icon: 'Waves',
  live: true,
  sum: 'Choose a frequency for a skywave path and see the MUF, the skip zone and the ray path from the ionosphere.',
  skills: 'MUF, secant law, skip distance, hops'
}, {
  id: 'vhf',
  n: 9,
  name: 'VHF/UHF Coverage Planner',
  ind: 'vhf',
  icon: 'Ship',
  live: true,
  sum: 'Find out whether marine, airband and land-mobile coverage is limited by power or by the radio horizon.',
  skills: 'Radio horizon, plane-earth loss, link budget'
}, {
  id: 'emc',
  n: 10,
  name: 'RF Exposure and EMC Checker',
  ind: 'emc',
  icon: 'ShieldAlert',
  live: true,
  sum: 'Compare power density with exposure limits and find the compliance distance, or test whether an interferer spoils a receiver.',
  skills: 'Power density, ICNIRP levels, I/N, separation distance'
}, {
  id: 'sec',
  n: 11,
  name: 'Crypto Strength Lab',
  ind: 'security',
  icon: 'Lock',
  live: true,
  sum: 'See how key length and guess rate set brute-force time, and run a Diffie-Hellman exchange with toy numbers.',
  skills: 'Key space, entropy, brute force, Diffie-Hellman'
}];
export var SPEC_PATHS = [{
  id: 'space',
  name: 'Space and sensing',
  sub: 'Links to orbit and echoes from targets',
  steps: [['ind', 'satellite', 'Read the satellite brief'], ['sim', 'sat', 'Close a satellite link'], ['ind', 'radar', 'Read the radar brief'], ['sim', 'rad', 'Find a radar\'s range']]
}, {
  id: 'wire',
  name: 'Wireless access engineer',
  sub: 'From a sensor to an antenna array',
  steps: [['ind', 'wireless', 'Read the Wi-Fi and IoT brief'], ['sim', 'wl', 'Plan a link'], ['sim', 'mimo', 'Steer a beam, measure MIMO'], ['sim', 'emc', 'Check exposure and interference']]
}, {
  id: 'core',
  name: 'Network and transport engineer',
  sub: 'Routing, fiber access and long haul',
  steps: [['ind', 'routing', 'Read the routing brief'], ['sim', 'ip', 'Route around a failure'], ['sim', 'opt', 'Budget a PON and a DWDM line'], ['ind', 'security', 'Secure the traffic']]
}, {
  id: 'voice',
  name: 'Voice and radio services',
  sub: 'Circuits, skywaves and line-of-sight radio',
  steps: [['ind', 'telephony', 'Read the telephony brief'], ['sim', 'tel', 'Size a trunk group'], ['sim', 'hf', 'Plan an HF path'], ['sim', 'vhf', 'Plan VHF coverage']]
}];
export var SPEC_IND = [{
  id: 'satellite',
  name: 'Satellite Communications',
  icon: 'SatelliteDish',
  tag: 'Orbits, link budgets and rain fade',
  sims: ['sat'],
  blurb: 'Radio links that climb 500 to 36 000 km and still have to close with a few watts.',
  chain: [['Ground terminal', 'A dish, a high-power amplifier (HPA) and a modem. Its EIRP is dish gain plus transmit power and sets the uplink.'], ['Uplink', 'Earth to satellite on the higher frequency of the pair (for example 14 GHz in Ku band). It crosses the whole atmosphere and the rain.'], ['Satellite transponder', 'Receives the weak uplink with a low-noise amplifier, shifts it to the downlink frequency, amplifies it and sends it to the ground. Its figures are G/T on the way in and EIRP on the way out.'], ['Downlink', 'Satellite to earth on the lower frequency. The terminal has to pull a very weak signal out of its own noise.'], ['Receiving terminal', 'Dish, low-noise block (LNB) and demodulator. Its G/T, antenna gain over system noise temperature, is the key figure.'], ['Gateway and network', 'Connects the satellite service to the internet or broadcast centre and manages capacity and adaptive coding.']],
  how: ['A communications satellite is a radio relay placed very high so that a large part of the earth can see it. A ground station transmits up on one frequency, the satellite amplifies the signal and shifts it to another frequency (so that its strong output does not swamp its sensitive input), and the signal comes back down. Because both halves are separate radio links, the link budget has an uplink, a downlink and a way to combine them.', 'The orbit decides the geometry. A geostationary satellite (GEO) is 35 786 km over the equator, appears fixed in the sky and covers about a third of the globe, but the signal takes about a quarter of a second to go up and down. Low-orbit satellites (LEO, a few hundred to 1 200 km) give delays of a few milliseconds and strong signals, but they cross the sky in minutes, so a constellation, tracking antennas and handover between satellites are required.', 'Satellite engineers work with carrier-to-noise-density ratio C/N0 rather than SNR, because the bandwidth is chosen later by the modulation. Free-space loss is about 200 dB, so everything depends on the gains at both ends and on how little noise the receivers add. Above about 10 GHz rain absorbs the signal and also adds noise to the receiver, so Ku and Ka band links keep a rain margin or switch to a more robust code (adaptive coding and modulation).'],
  principles: [{
    h: 'Slant range and free-space loss',
    eq: ['d = √((R_{e} + h)^{2} − (R_{e} cos E)^{2}) − R_{e} sin E', 'FSPL = 92.45 + 20 log_{10}(f_{GHz}) + 20 log_{10}(d_{km})'],
    txt: 'E is the elevation angle at the station, h the altitude, R_e = 6371 km. The slant range is always longer than the altitude unless the satellite is overhead.'
  }, {
    h: 'Link equation in C/N0',
    eq: ['C/N_{0} = EIRP − L_{fs} − L_{other} + G/T − k', 'k = −228.6 dBW/K/Hz', 'G/T = G_{rx} − 10 log_{10}(T_{sys})'],
    txt: 'All terms in dB. G/T (in dB/K) is the receiving figure of merit: antenna gain over total system noise temperature.'
  }, {
    h: 'Combining uplink and downlink',
    eq: ['1/(C/N_{0})_{total} = 1/(C/N_{0})_{up} + 1/(C/N_{0})_{down}'],
    txt: 'Add the reciprocals in linear units. The total is always worse than the worse link, and the weaker link dominates.'
  }, {
    h: 'From C/N0 to the modem',
    eq: ['E_{s}/N_{0} = C/N_{0} − 10 log_{10}(R_{s})', 'R_{s} = B / (1 + α)', 'Margin = E_{s}/N_{0} − E_{s}/N_{0,req}'],
    txt: 'R_s is the symbol rate and α the roll-off. The required Es/N0 depends on the modulation and code (QPSK 3/4 needs about 4 dB; 16APSK 8/9 about 13 dB in DVB-S2).'
  }, {
    h: 'Rain fade and sky noise',
    eq: ['γ_{R} = k R^{α}  (dB/km)', 'A_{p} = A_{0.01} (p / 0.01)^{−(0.655 + 0.033 ln p − 0.045 ln A_{0.01} − β(1−p) sin E)}', 'T_{rain} = 275 (1 − 10^{−A/10})'],
    txt: 'The slant-path method of ITU-R P.618 turns a rain rate into attenuation for any availability. The same rain also raises the receiving noise temperature, which lowers G/T.'
  }],
  practice: ['Choose the orbit and band from the service: GEO for broadcast and fixed links, LEO for low delay, C band where heavy rain must be survived, Ku and Ka for small dishes and high capacity.', 'Calculate the budget at the worst elevation the service must work at, and for the availability target, not in clear sky.', 'Check the uplink power against the transponder\'s saturation flux density and use uplink power control to counter rain.', 'Choose the modulation and code with the margin left after rain; adaptive coding keeps the link up by lowering the data rate in rain.', 'Check the pointing: a 1.2 m dish at Ku band has a beam of about 1.5 degrees, so a small error costs several dB.', 'Verify with a test carrier and a spectrum analyzer during commissioning, and record the received level as a baseline.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.sat(11)), {}, {
      id: 'ind-sat'
    });
  }
}, {
  id: 'telephony',
  name: 'Telephony and Traffic Engineering',
  icon: 'Phone',
  tag: 'Circuits, Erlangs and grade of service',
  sims: ['tel'],
  blurb: 'How many circuits does a call centre, an exchange or a cell site really need?',
  chain: [['Subscriber terminal', 'A phone, PBX extension or mobile device. Its behaviour (how often it calls and for how long) is what traffic engineering measures.'], ['Access', 'The line, the radio channel or the SIP registration that connects the terminal to the network.'], ['Switch / softswitch', 'Chooses a route for every call. In IP networks this is a softswitch or IMS core; in older networks a circuit switch.'], ['Trunk group', 'A bundle of identical circuits (or voice channels or media-gateway ports) between two switches. Calls compete for them.'], ['Signalling', 'SS7 or SIP messages that set up and tear down calls and carry caller identity. Signalling links have to be sized as well.'], ['Destination network', 'Another operator, the public network or a call-centre queue.']],
  how: ['A voice network is built for the busiest hour, not the average one. Traffic is measured in Erlangs: one Erlang is one circuit busy for the whole hour, so a group of users making 600 calls an hour of 120 seconds each offers A = 600 x 120 / 3600 = 20 Erlangs. Calls arrive at random, so even if the group has 20 circuits some calls will find them all busy.', 'What happens to such a call defines the model. In Erlang B the call is cleared and the user hears busy: it applies to telephone trunks and to the channels of a mobile cell. In Erlang C the caller waits in a queue until a server is free: it applies to call centres. The planner picks a grade of service, typically 1 or 2 per cent blocking, or 80 per cent of calls answered within 20 seconds, and finds the smallest group that meets it.', 'Large groups are more efficient than small ones. A group of 10 circuits can carry only about 4.5 Erlangs at 1 per cent blocking (45 per cent use), while 100 circuits carry about 84 Erlangs (84 per cent use). That is why operators pool traffic into large trunk groups, and why a call centre with more agents has a disproportionately better service level.'],
  principles: [{
    h: 'Offered traffic',
    eq: ['A = λ · h / 3600   (Erlangs)'],
    txt: 'λ is the number of call attempts in the busy hour and h the mean holding time in seconds.'
  }, {
    h: 'Erlang B (blocked calls cleared)',
    eq: ['B(0, A) = 1', 'B(N, A) = A · B(N−1, A) / (N + A · B(N−1, A))', 'Carried traffic = A (1 − B)'],
    txt: 'The recursion avoids the large factorials of the textbook formula. B is the probability that an arriving call finds all N circuits busy.'
  }, {
    h: 'Erlang C (queued calls)',
    eq: ['C(N, A) = N · B / (N − A (1 − B)),   A < N', 'ASA = C · h / (N − A)', 'Service level = 1 − C · e^{−(N − A) t / h}'],
    txt: 'C is the probability that a call has to wait. ASA is the average speed of answer over all calls. The formulas hold only when A is less than N.'
  }, {
    h: 'Economies of scale',
    eq: ['Utilization = A (1 − B) / N'],
    txt: 'At 1 % blocking, 10 circuits run at about 45 % and 100 circuits at about 84 %. Large pooled groups are cheaper per Erlang.'
  }],
  practice: ['Measure the busy-hour traffic of each route over several weeks (ITU-T E.500 describes busy-hour measurement principles), then add a growth allowance.', 'Choose a grade of service for each service: lower blocking for emergency and business lines than for residential.', 'Dimension each trunk group with Erlang B, and queue-based resources (agents, voicemail ports, media gateways) with Erlang C.', 'Check that signalling links, SIP trunk licences and media gateways are sized for the same busy hour.', 'After an event or an outage, expect retries to raise the offered traffic sharply; that is when the network is tested.', 'Review monthly: blocking above target on a group is the trigger to add circuits.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.tel(4)), {}, {
      id: 'ind-tel'
    });
  }
}, {
  id: 'radar',
  name: 'Radar and Navigation',
  icon: 'Radar',
  tag: 'Echoes, Doppler and satellite positioning',
  sims: ['rad'],
  blurb: 'Finding range and speed from echoes, and finding your position from satellite signals.',
  chain: [['Transmitter', 'Generates a short, high-power pulse at the radar frequency. Peak power and pulse width set the energy on the target.'], ['Antenna and duplexer', 'One antenna transmits and receives. The duplexer protects the receiver from the transmitter. Antenna gain narrows the beam and appears twice in the range equation.'], ['Target', 'Reflects a part of the power back. Its radar cross-section (RCS) depends on size, shape, material and aspect.'], ['Receiver', 'Low-noise amplifier and matched filter. The bandwidth is about 1 / pulse width, which sets the noise power.'], ['Signal processor', 'Detects against a threshold, measures Doppler, integrates pulses and forms tracks.'], ['Display and tracker', 'Shows detections to the operator and hands tracks to air-traffic, marine or defence systems.']],
  how: ['A pulse radar transmits a short burst of microwave power and listens. The time to the echo gives the range, R = c t / 2, because the pulse travels out and back. The echo is extremely weak: the power spreads on the way out and again on the way back, so the received power falls with the fourth power of range. Doubling the range costs 12 dB.', 'Detection is a statistical decision. Receiver noise has random peaks, so a threshold is set to give an acceptable false-alarm rate, and the target is detected only if the signal pulls above it. A higher required detection probability, a lower false-alarm rate or a smaller target all raise the SNR needed; integrating several pulses lowers the SNR needed per pulse.', 'The pulse repetition frequency (PRF) forces a trade. The next pulse is sent after 1 / PRF, so an echo that arrives later than that is mistaken for a close target (range ambiguity). Doppler measurement, on the other hand, needs a high PRF, or fast targets alias. In navigation the roles are reversed: GNSS satellites broadcast their position and time, and a receiver measures four pseudoranges to solve for its own position and clock error. The geometry of the satellites (dilution of precision) multiplies the ranging error.'],
  principles: [{
    h: 'Radar range equation',
    eq: ['P_{r} = P_{t} G^{2} λ^{2} σ / ((4π)^{3} R^{4} L)', 'R_{max} = [P_{t} G^{2} λ^{2} σ / ((4π)^{3} L · kT_{0}BF · SNR_{min})]^{1/4}'],
    txt: 'G is the antenna gain, σ the cross-section, L the system loss. B is about 1 / pulse width. In dB, doubling R changes the echo by −12 dB.'
  }, {
    h: 'Range, resolution and ambiguity',
    eq: ['R = c t / 2', 'ΔR = c τ / 2', 'R_{u} = c / (2 · PRF)'],
    txt: 'τ is the pulse width: 1 microsecond gives 150 m resolution. An echo from beyond R_u is displayed at R mod R_u.'
  }, {
    h: 'Doppler',
    eq: ['f_{d} = 2 v / λ', 'v_{u} = ± λ · PRF / 4'],
    txt: 'v is the radial speed. A target faster than v_u is aliased, as a wheel appears to spin backward in a film.'
  }, {
    h: 'Detection (Albersheim)',
    eq: ['A = ln(0.62 / P_{fa}),   B = ln(P_{d} / (1 − P_{d}))', 'SNR_{1} = −5 log_{10}(n) + [6.2 + 4.54 / √(n + 0.44)] · log_{10}(A + 0.12 AB + 1.7 B)'],
    txt: 'Required SNR per pulse (dB) for n pulses noncoherently integrated. A practical fit, stated valid for 0.1 ≤ Pd ≤ 0.9.'
  }, {
    h: 'Radar horizon and GNSS positioning',
    eq: ['d_{h} = 4.12 (√h_{1} + √h_{2})  km', 'ρ_{i} = √((x − x_{i})^{2} + (y − y_{i})^{2} + (z − z_{i})^{2}) + c δt', 'σ_{pos} ≈ DOP × σ_{UERE}'],
    txt: 'Heights in metres. A GNSS receiver solves x, y, z and the clock error δt from four or more pseudoranges, so it needs at least four satellites in view.'
  }],
  practice: ['Choose the band: lower frequencies (L, S band) for long range and weather immunity; X band for finer resolution from a small antenna.', 'Pick the PRF from the longest unambiguous range and the highest speed to be measured; use staggered or multiple PRFs to resolve both.', 'Check the radar horizon for the lowest target altitude. A high power cannot see below the horizon.', 'Account for real losses: waveguide, beam shape, processing, atmospheric absorption and CFAR (constant false-alarm rate) loss.', 'For navigation, check the geometry: satellites spread across the sky give a low DOP, while satellites bunched together or blocked by buildings give a poor fix.', 'Calibrate against a known target or reflector and log the measured sensitivity over time.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.rad(5)), {}, {
      id: 'ind-rad'
    });
  }
}, {
  id: 'wireless',
  name: 'Short-Range Wireless and IoT',
  icon: 'Wifi',
  tag: 'Wi-Fi, Bluetooth, Zigbee and LoRa',
  sims: ['wl'],
  blurb: 'Trading data rate against range and battery in the unlicensed bands.',
  chain: [['Device / sensor', 'Often battery powered. Its job is to sense, wake up, transmit briefly and sleep again.'], ['Radio (PHY)', 'Modulation and coding. A more efficient modulation gives a higher data rate but needs more SNR, so its sensitivity is worse.'], ['Link layer (MAC)', 'Rules for sharing the channel: CSMA/CA in Wi-Fi, scheduled events in Bluetooth, ALOHA-type access with duty-cycle limits in LoRa.'], ['Access point or gateway', 'Collects traffic from many devices, often with several receivers and better antennas than the device.'], ['Network server / cloud', 'Authenticates devices, removes duplicates and passes the data to applications.'], ['Application', 'Dashboards, alarms, control loops. Its latency and reporting interval set what the radio must provide.']],
  how: ['Short-range radios share unlicensed bands: 2.4 GHz and 5 GHz for Wi-Fi, Bluetooth and Zigbee, and sub-GHz bands (868 MHz in Europe, 915 MHz in the Americas) for LoRa. Every one of them works with a link budget: transmit power plus antenna gains minus path loss must exceed the receiver sensitivity, with a fade margin on top for body shadowing, people moving and multipath.', 'The same budget produces very different results. Wi-Fi uses wide channels and high-order modulation, so it needs a strong signal for its top rate and steps down through the MCS ladder (BPSK 1/2 to 64-QAM 5/6) as the signal weakens. LoRa goes the other way: a chirp spread-spectrum signal at a low data rate can be decoded far below the noise, and each step up in spreading factor adds about 2.5 dB of sensitivity but doubles the time on air.', 'For battery devices the time on air matters as much as the range. A transmitter that draws 40 mA for a 60 ms packet every 10 minutes uses a few microamps on average, so sleep current and the receive windows dominate the battery life. Regulation adds limits: in Europe the 868 MHz sub-bands have duty-cycle limits (1 per cent in many of them) that cap how many packets a device can send per day.'],
  principles: [{
    h: 'Log-distance path loss',
    eq: ['PL(d) = 20 log_{10}(f_{MHz}) − 27.55 + 10 n log_{10}(d_{m}) + N_{w} L_{w}'],
    txt: 'The first two terms are the free-space loss at 1 m. The exponent n is 2 in free space, about 3 indoors and 3.5 or more in cities; each wall adds its own loss.'
  }, {
    h: 'Receiver sensitivity',
    eq: ['S = −174 + 10 log_{10}(B) + NF + SNR_{req}   (dBm)'],
    txt: 'B in Hz. Thermal noise plus the noise figure sets the floor; the required SNR comes from the modulation and code.'
  }, {
    h: 'Range from the link budget',
    eq: ['PL_{max} = P_{tx} + G_{tx} + G_{rx} − L − S − M_{fade}', 'd = 10^{(PL_{max} − PL(1 m)) / (10 n)}'],
    txt: 'Solve the path-loss equation for distance. Each 10 dB of budget multiplies the range by 10^{1/n}, about 2.2 for n = 3.'
  }, {
    h: 'LoRa timing and rate',
    eq: ['T_{sym} = 2^{SF} / BW', 'R_{b} = SF · (BW / 2^{SF}) · 4/(4 + CR)', 'T_{air} = (n_{preamble} + 4.25 + n_{payload}) T_{sym}'],
    txt: 'SNR_req falls from −7.5 dB at SF7 to −20 dB at SF12 (125 kHz). Higher SF means longer range and lower rate.'
  }, {
    h: 'Duty cycle and battery',
    eq: ['T_{min} = T_{air} / duty − T_{air}', 'I_{avg} = I_{tx} T_{air} / T_{report} + I_{sleep} + I_{other}', 'Life = C_{batt} / I_{avg}'],
    txt: 'A 1 % duty cycle limits a 1 s packet to one per 100 s. Battery life must be derated for self-discharge and the sensor\'s own loads.'
  }],
  practice: ['Start from the application: payload, reporting interval, latency, number of devices, indoor or outdoor.', 'Survey the site and place access points or gateways high and central; walls and metal change the path-loss exponent more than anything else.', 'Plan for the worst device, not the typical one: the one behind two walls, in a basement or on a metal enclosure.', 'For Wi-Fi, design cell sizes from the minimum rate you can accept at the cell edge and keep neighbouring channels apart.', 'For LoRa, use the lowest spreading factor that works (adaptive data rate) to save airtime and battery, and respect duty-cycle limits.', 'Test with the real devices at the real mounting positions and log RSSI and packet loss before committing.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.wl(3)), {}, {
      id: 'ind-wl'
    });
  }
}, {
  id: 'mimo',
  name: 'MIMO and Beamforming',
  icon: 'RadioTower',
  tag: 'Arrays, beams and spatial multiplexing',
  sims: ['mimo'],
  blurb: 'Two ways to use many antennas: focus the energy, or send parallel streams.',
  chain: [['Antenna elements', 'Individual radiators, usually spaced about half a wavelength apart. More elements give a narrower beam and more gain.'], ['Phase shifters or digital weights', 'Set the amplitude and phase on each element. A progressive phase step steers the beam.'], ['Radio chains', 'One transmit/receive chain per element or per group. Their count is the main cost.'], ['Channel', 'Reflections create several paths between the arrays. If the paths are different enough the channel has several usable spatial modes.'], ['Baseband processing', 'Precoding, equalisation and decoding (zero forcing, MMSE, maximum likelihood) work on all streams jointly.'], ['Scheduler', 'Decides which users get which streams. Multi-user MIMO serves several users at the same time on the same frequency.']],
  how: ['A single antenna radiates in a broad pattern. An array of N elements combines their signals so that they add in phase in one direction and cancel in others. Changing the phase across the array moves the beam without moving the antenna, which is beamforming. An ideal array of isotropic elements gains 10 log N dB, narrows the beam in proportion to 1 / N and, with half-wavelength spacing, has sidelobes 13 dB below the peak that a taper can reduce at the cost of a wider beam.', 'MIMO uses the other property of arrays. If the radio channel between a transmit array and a receive array has several independent paths, then different data streams can share the same frequency and time, and the capacity grows in proportion to the smaller of the two antenna counts rather than logarithmically. This works best in rich scattering. Antennas that are too close together, or an environment with one dominant path, make the paths correlated and take the gain away.', 'Modern systems combine both. Massive MIMO base stations form many narrow beams to serve several users at once, and the user device uses a few antennas for diversity and for two to four streams. Beams are narrow, so the system has to track users and measure the channel continually.'],
  principles: [{
    h: 'Array factor of a uniform linear array',
    eq: ['AF(θ) = Σ_{n=0}^{N−1} w_{n} e^{j n ψ},   ψ = 2π (d/λ)(sin θ − sin θ_{0})', '|AF|_{max} = Σ w_{n}'],
    txt: 'θ0 is the steering angle from broadside, w_n the weights. Uniform weights give the narrowest beam and the highest sidelobes.'
  }, {
    h: 'Gain and beamwidth',
    eq: ['G ≈ 10 log_{10}(N)  dB over one element', 'HPBW ≈ 0.886 λ / (N d cos θ_{0})  rad', 'SLL = −13.3 dB (uniform)'],
    txt: 'The beam broadens as 1 / cos θ0 when steered away from broadside, and element patterns add further scan loss.'
  }, {
    h: 'Grating lobes',
    eq: ['d / λ < 1 / (1 + |sin θ_{0}|)'],
    txt: 'With larger spacing a second full-strength beam appears in the visible region. Half-wavelength spacing is safe for all scan angles.'
  }, {
    h: 'MIMO capacity',
    eq: ['C = log_{2} det(I + (ρ / N_{t}) H H^{H})   b/s/Hz', 'C ≈ min(N_{t}, N_{r}) log_{2}(1 + ρ) at high SNR for an ideal channel'],
    txt: 'ρ is the SNR at each receive antenna, H the channel matrix. Rayleigh fading with uncorrelated antennas gives a little less than the ideal figure.'
  }, {
    h: 'Correlation',
    eq: ['R_{ij} = r^{|i−j|}'],
    txt: 'Exponential correlation between neighbouring antennas. As r approaches 1 the channel loses rank and the capacity falls toward that of a single stream.'
  }],
  practice: ['Choose the number of elements from the gain and beamwidth required and the physical space available (half a wavelength of spacing at 3.5 GHz is 4.3 cm).', 'Use a taper (for example Hamming or Taylor) when sidelobes must stay low, accepting a wider main beam.', 'Limit the scan range (60 degrees is a common limit) because of scan loss and broadening, or use several panels.', 'For MIMO, separate antennas by at least half a wavelength and use different polarisations to reduce correlation.', 'Measure the channel: the achievable number of streams depends on the real environment, not on the antenna count.', 'Validate the pattern in an anechoic chamber or by drive testing, including the effect of mutual coupling.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.mimo(2)), {}, {
      id: 'ind-mimo'
    });
  }
}, {
  id: 'routing',
  name: 'IP Core and Routing',
  icon: 'Route',
  tag: 'OSPF, BGP, MPLS and software-defined networks',
  sims: ['ip'],
  blurb: 'How routers learn the map of a network and choose the way a packet travels.',
  chain: [['Host', 'A computer or phone with an IP address and a default gateway. It does not know the network topology.'], ['Access switch', 'Layer-2 devices connect hosts to the first router. They forward by MAC address.'], ['Router (IGP)', 'Runs OSPF or IS-IS inside the operator\'s network: each router learns the whole topology and computes shortest paths.'], ['Core and MPLS', 'Label switching carries traffic over engineered paths. It can carry VPNs and traffic-engineered tunnels.'], ['Border router (BGP)', 'Exchanges routes with other networks using policy: who to trust, who to prefer, what to announce.'], ['Controller / NFV', 'In software-defined networks a controller programs the forwarding tables, and functions such as firewalls run as software.']],
  how: ['A router forwards each packet by finding the longest prefix in its routing table that matches the destination address. Where the table comes from is the job of routing protocols. Inside one organisation an interior gateway protocol such as OSPF is used: every router floods information about its links to all the others, so all routers hold the same map and each runs Dijkstra\'s shortest-path algorithm on it. Between organisations, BGP exchanges reachability along with the path of networks it crosses, and decisions follow policy rather than distance.', 'OSPF counts a cost for every link, the reference bandwidth divided by the interface bandwidth, and sends traffic along the lowest total. The default reference bandwidth of 100 Mb/s, set when Fast Ethernet was fast, gives every link of 100 Mb/s or more a cost of 1, so on a modern network OSPF treats a 10 Gb/s link and a 100 Mb/s link as equal and counts hops. Raising the reference bandwidth on every router is the standard fix; if routers disagree, they compute different maps and can create routing loops.', 'When a link fails, the neighbours detect it by missing hello packets (10 s hello and 40 s dead interval by default on most links, far faster with BFD or tuned timers), flood the change, and every router recomputes. MPLS adds label-based forwarding for traffic engineering and VPNs, and software-defined networking and network function virtualisation move control and functions from boxes to software.'],
  principles: [{
    h: 'OSPF link cost',
    eq: ['cost = max(1, ⌊ BW_{ref} / BW_{link} ⌋)', 'cost_{path} = Σ cost_{link}'],
    txt: 'With a reference of 100 Mb/s, links of 100 Mb/s, 1 Gb/s and 10 Gb/s all cost 1. With 100 Gb/s they cost 1000, 100 and 10.'
  }, {
    h: 'Dijkstra shortest-path first',
    eq: ['d(v) = min over u of [ d(u) + cost(u, v) ]'],
    txt: 'Start at the source with distance 0, repeatedly settle the unsettled node with the smallest distance and relax its neighbours. Equal distances give equal-cost multipath (ECMP).'
  }, {
    h: 'Longest-prefix match',
    eq: ['10.1.2.0/24  beats  10.1.0.0/16  beats  0.0.0.0/0'],
    txt: 'The most specific matching prefix wins, which allows a default route to coexist with specific ones.'
  }, {
    h: 'BGP path selection (outline)',
    eq: ['highest local preference → shortest AS path → lowest origin type → lowest MED → …'],
    txt: 'The first rules are policy; shorter AS path is the main tie-breaker between equal policies. BGP is built for scale and control, not for speed.'
  }, {
    h: 'Convergence time',
    eq: ['T_{conv} ≈ T_{detect} + T_{flood} + T_{SPF} + T_{FIB}'],
    txt: 'Detection (hello or BFD) usually dominates. Tuning it trades faster failover against false failures.'
  }],
  practice: ['Set the same OSPF reference bandwidth on every router, higher than your fastest link, before the network grows.', 'Check the result of the SPF: look at the route table for each important destination and confirm the next hop is the path you expect.', 'Design for ECMP deliberately; make sure the equal-cost paths have the capacity to carry the share they will receive.', 'Use BFD for fast failure detection on important links, and area design to keep the topology database small.', 'Filter and authenticate BGP sessions, and only announce your own prefixes.', 'Document every failure case: what traffic moves where when each link fails, and whether the surviving path has the capacity.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.ip(2)), {}, {
      id: 'ind-ip'
    });
  }
}, {
  id: 'optical',
  name: 'Optical Access and Transport',
  icon: 'Cable',
  tag: 'GPON, DWDM and cable access',
  sims: ['opt'],
  blurb: 'Sharing a fiber among homes, and many wavelengths on one fiber across a country.',
  chain: [['OLT / transponder', 'The optical line terminal at the exchange for GPON, or the coherent transponder in a DWDM system. It launches the light.'], ['Feeder fiber', 'The main cable from the exchange to the first splitter. Its length and loss set the reach.'], ['Splitter or multiplexer', 'A passive splitter divides power among customers in a PON; a multiplexer combines wavelengths in DWDM.'], ['Distribution and drop', 'Fiber to the street cabinet and the home. Connectors and splices add loss.'], ['Amplifier / ONT', 'Erbium-doped fiber amplifiers (EDFA) restore power in a DWDM line. In a PON the ONT is the customer terminal.'], ['Network management', 'Ranging, power levelling and fault location (OTDR) keep the system working.']],
  how: ['A passive optical network (PON) shares one fiber from the exchange among many homes with no powered equipment in the field: a splitter divides the downstream light, and in the other direction the customers transmit in turn, scheduled by the OLT. GPON (ITU-T G.984) runs at 2.488 Gb/s downstream and 1.244 Gb/s upstream, shared by up to 64 or 128 users; the optical distribution network is allowed a maximum loss, 28 dB for class B+ and 32 dB for class C+. The splitter takes most of it: a 1:32 splitter is about 17 dB.', 'Long-distance transport goes the other way. Dense wavelength-division multiplexing (DWDM) puts dozens of wavelengths on a 100 or 50 GHz grid into one fiber, and erbium-doped amplifiers every 60 to 100 km restore the power. Each amplifier adds noise, so the optical signal-to-noise ratio falls as spans are added. Coherent transponders extend the reach by correcting the distortion in digital signal processing; higher-order modulation carries more bits per symbol but needs a higher OSNR.', 'Cable networks (hybrid fibre-coaxial, HFC) take fiber to a node and use coaxial cable to the home, with DOCSIS modems sharing the channels of one node among its homes. As the demand grows, operators split nodes, so fewer homes share the same capacity, moving fiber deeper into the network.'],
  principles: [{
    h: 'ODN loss (GPON)',
    eq: ['L_{ODN} = α L_{km} + n_{c} L_{c} + n_{s} L_{s} + L_{split}', 'Margin = L_{class} − L_{ODN} − M_{design}'],
    txt: 'Worst case at 1310 nm upstream (about 0.35 dB/km). The class minimum matters too: if the loss is too low the ONU receiver may overload.'
  }, {
    h: 'Splitter loss',
    eq: ['L_{split} ≈ 10 log_{10}(N) + 0.35 log_{2}(N) + 0.2   dB'],
    txt: '1:2 is about 3.7 dB, 1:8 about 10.3 dB, 1:32 about 17 dB and 1:64 about 20 dB. Two-stage splitting adds the two losses.'
  }, {
    h: 'Capacity per customer',
    eq: ['R_{user} ≈ R_{line} / N'],
    txt: 'Average share when all customers are active. Statistical multiplexing gives most customers far more at quiet times.'
  }, {
    h: 'OSNR of an amplified line',
    eq: ['OSNR_{0.1nm} = 58 + P_{ch} − L_{span} − NF − 10 log_{10}(M)', 'P_{ch} = P_{tot} − 10 log_{10}(N_{ch})'],
    txt: 'The 58 dB comes from the thermal-equivalent noise in a 0.1 nm (12.5 GHz) bandwidth at 1550 nm. M is the number of identical spans.'
  }, {
    h: 'Reach and capacity',
    eq: ['M_{max} = ⌊10^{(58 + P_{ch} − L_{span} − NF − OSNR_{req}) / 10}⌋', 'Capacity = N_{ch} × R_{ch}'],
    txt: 'Required OSNR rises with the modulation order: about 12 dB for 100G DP-QPSK and 19 dB or more for 200G DP-16QAM (typical figures).'
  }],
  practice: ['Plan a PON from the homes passed, the split ratio and the cable route; keep the longest line inside the loss budget with margin for repairs.', 'Measure after installation: optical power at the ONT and an OTDR trace for the whole route; compare with the plan.', 'Choose class B+ or C+ optics from the worst-case ODN loss, and add an attenuator on very short lines.', 'For DWDM, set the per-channel power and amplifier gain so the spans are level, and check the OSNR at the receiver with an optical spectrum analyzer.', 'Select the transponder rate from the required capacity and the OSNR the route gives; use a lower rate on the longest paths.', 'Account for the effects not in the simple formula: nonlinearity, dispersion, ROADM filtering, polarization effects and ageing.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.opt(6)), {}, {
      id: 'ind-opt'
    });
  }
}, {
  id: 'hf',
  name: 'HF Radio and the Ionosphere',
  icon: 'Waves',
  tag: 'Skywave propagation, MUF and skip',
  sims: ['hf'],
  blurb: 'Bouncing radio off the sky to reach beyond the horizon.',
  chain: [['HF transmitter', 'Power from tens of watts to kilowatts between 3 and 30 MHz. The antenna decides the take-off angle.'], ['Antenna', 'A dipole, a long wire or a log-periodic. A low take-off angle gives longer hops.'], ['Ionosphere', 'Layers of ionised gas: D (absorbs by day), E, F1 and F2. The F2 layer, 250 to 400 km high, gives the longest hops.'], ['Ground reflection', 'For multi-hop paths the wave returns to earth and reflects again, losing power each time.'], ['Receiving antenna', 'Picks up the returning wave, along with atmospheric and man-made noise.'], ['Modem or operator', 'Voice, or digital modes (ALE, PACTOR, FT8) that work at very low SNR.']],
  how: ['The ionosphere is a region of electrons and ions, produced by sunlight, between about 60 and 400 km. A radio wave entering it is bent away from the vertical because the refractive index falls as the electron density rises. If the frequency is low enough the wave is bent back to earth, and from the ground it looks as if it has been reflected. A higher frequency penetrates farther and, if above the critical frequency of the layer at vertical incidence, escapes to space. At a slant angle the wave can be returned at a higher frequency, by the secant law, so the maximum usable frequency (MUF) is larger for long hops than for short ones.', 'Because the MUF grows with distance, a given frequency is reflected only beyond a minimum distance, the skip distance. Inside it there is a skip zone where nothing is heard from the skywave, which is why a station can be silent at 100 km and loud at 1 000 km. The ionosphere changes with the time of day, the season and the sunspot cycle: foF2 may be 10 MHz or more at noon near solar maximum and 3 MHz on a winter night, so operators change frequency during the day. The D layer absorbs low frequencies in daylight, so there is also a lowest usable frequency, and the best choice is a little below the MUF.', 'HF is still used where there is no infrastructure: aircraft on ocean routes, ships, remote communities, disaster response, amateur radio and international broadcasting. Digital modes and automatic link establishment test frequencies and pick the one that works.'],
  principles: [{
    h: 'Critical frequency',
    eq: ['f_{c} = 9 √N_{max}   (f in Hz, N in electrons/m^{3})'],
    txt: 'A wave sent vertically is returned only if its frequency is below the critical frequency of the layer, set by the peak electron density.'
  }, {
    h: 'Secant law and MUF',
    eq: ['MUF = f_{c} / cos θ_{i}', 'tan θ_{i} = D / (2 h′)   (flat earth)'],
    txt: 'θ_i is the angle of incidence at the layer, D the hop length and h′ the layer height. Flat-earth geometry is accurate for short hops; for long ones the earth\'s curvature matters.'
  }, {
    h: 'Skip distance',
    eq: ['D_{skip} = 2 h′ √((f / f_{c})^{2} − 1)   (flat earth)'],
    txt: 'The shortest ground range at which a frequency f above f_c is returned. Closer than this is the skip zone.'
  }, {
    h: 'Take-off angle on a spherical earth',
    eq: ['tan β = (cos(ψ/2) − R_{e}/(R_{e} + h′)) / sin(ψ/2)', 'sin θ_{i} = R_{e} cos β / (R_{e} + h′)'],
    txt: 'ψ = D / R_e is the hop angle at the earth\'s centre. The longest single hop for the F2 layer is about 3 800 km (β = 0).'
  }, {
    h: 'Optimum frequency',
    eq: ['FOT ≈ 0.85 MUF'],
    txt: 'The frequency of optimum traffic is a margin below the MUF so that variations do not lose the path, and well above the lowest usable frequency.'
  }],
  practice: ['Check a prediction (such as VOACAP-based tools) or live ionosonde data for the foF2 and MUF of the path before choosing frequencies.', 'Use higher frequencies by day and lower by night, and keep a schedule of three or four frequencies for a service.', 'Design antennas with the take-off angle needed: a low angle for long distance, a high angle (near-vertical, NVIS) for coverage within a few hundred kilometres.', 'Remember the skip zone: for short distances use a lower frequency or NVIS; do not just raise the power.', 'Use digital modes or ALE when the path is marginal; they work with SNR far below what voice needs.', 'Expect noise and fading; plan for diversity or frequency changes, and log the results.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.hf(4)), {}, {
      id: 'ind-hf'
    });
  }
}, {
  id: 'vhf',
  name: 'Land Mobile, Marine and Aviation Radio',
  icon: 'Ship',
  tag: 'VHF/UHF coverage and the radio horizon',
  sims: ['vhf'],
  blurb: 'Voice and data radio for taxis, ships, aircraft and emergency services.',
  chain: [['Dispatcher / control', 'Operator console or the network that controls base stations and records calls.'], ['Base station', 'Transmitter, receiver, filters and a high antenna. Height is the cheapest source of coverage.'], ['Feeder and antenna', 'Coax or fiber to a mast-mounted antenna. Feeder loss subtracts directly from the budget.'], ['Radio path', 'Line-of-sight over the earth\'s surface, shortened by the curvature, hills and buildings.'], ['Mobile or handheld', 'Lower power, low antenna and a body. The reverse (talk-back) path is the weaker one.'], ['Repeater or trunk system', 'Extends coverage or shares a pool of channels among many users (TETRA, P25).']],
  how: ['Above about 30 MHz radio waves do not follow the earth or reflect from the ionosphere; they travel essentially in straight lines. Coverage is therefore set by line of sight and by power. The radio horizon, about 4.12 times the sum of the square roots of the two antenna heights in metres (kilometres), is the first thing to calculate: a 30 m mast and a handheld at 1.5 m see each other for about 28 km over flat ground. Beyond that the signal drops quickly.', 'Within the horizon, the link budget decides. Near the transmitter the loss follows the free-space law. Farther out the direct and ground-reflected waves cancel and the loss follows the plane-earth law, 40 log d, regardless of frequency, so the antenna heights matter. Buildings, vegetation and terrain add more loss, so a clutter allowance is added in cities. A system is rarely limited by the base station: the handheld radio, with its small power, is the weak side, so a good design balances the two directions, often by receiver diversity at the base station.', 'Services follow standards. Marine VHF uses channels between 156 and 162 MHz, with channel 16 (156.8 MHz) for distress and calling. Aeronautical voice uses amplitude modulation between 118 and 137 MHz. The AIS ship-tracking system sends short data bursts on two channels around 162 MHz. Land-mobile radio ranges from simple analog FM to digital trunked systems such as TETRA (used widely outside North America) and P25 (North America), which add group calls, priority and encryption for public safety.'],
  principles: [{
    h: 'Radio horizon',
    eq: ['d_{h} = 3.57 (√(k h_{1}) + √(k h_{2}))  km', 'k = 4/3 → d_{h} = 4.12 (√h_{1} + √h_{2})'],
    txt: 'Heights in metres. k = 4/3 accounts for the normal bending of the radio ray in the atmosphere.'
  }, {
    h: 'Free-space and plane-earth loss',
    eq: ['L_{fs} = 20 log_{10}(f_{MHz}) + 20 log_{10}(d_{km}) + 32.44', 'L_{pe} = 40 log_{10}(d_{m}) − 20 log_{10}(h_{1}) − 20 log_{10}(h_{2})'],
    txt: 'The loss is the larger of the two. They cross at d = 4π h1 h2 / λ.'
  }, {
    h: 'Link budget and range',
    eq: ['L_{max} = EIRP + G_{rx} − S_{rx} − M − L_{clutter}', 'EIRP = P_{tx} + G_{tx} − L_{feeder}'],
    txt: 'The link range is where the path loss equals L_max. The service range is the smaller of that and the horizon.'
  }, {
    h: 'Balance of the two directions',
    eq: ['P_{tx,mobile} + G_{mobile} ≈ P_{tx,base} + G_{base} − (S_{base} − S_{mobile})'],
    txt: 'A balanced system has equal path loss budget in both directions; otherwise the weaker one sets the coverage.'
  }],
  practice: ['Calculate the radio horizon for the real antenna heights first; if the horizon is the limit, raise the antenna rather than the power.', 'Use terrain data and a propagation tool for the real design; add a clutter allowance for urban and in-building use.', 'Balance uplink and downlink with receive-side diversity or tower-mounted amplifiers at the base station.', 'Check licensing: channel, power, antenna height and the coordination with neighbouring users.', 'Test coverage by driving or flying the area and logging signal strength and voice quality, then compare it with the prediction.', 'Provide for resilience: backup power and a second site for services that must work in emergencies.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.vhf(2)), {}, {
      id: 'ind-vhf'
    });
  }
}, {
  id: 'emc',
  name: 'EMC, RF Exposure and Spectrum Regulation',
  icon: 'ShieldAlert',
  tag: 'Interference, human exposure and who may use which band',
  sims: ['emc'],
  blurb: 'Making radio systems safe for people and polite to each other.',
  chain: [['Emitter', 'Any transmitter or electronic device: a base station, a Wi-Fi router, a switching power supply.'], ['Coupling path', 'How the energy gets from one place to another: radiated, conducted along cables or by near-field coupling.'], ['Victim or person', 'A receiver that can be desensitised, or a person whose tissue absorbs RF energy.'], ['Limits and standards', 'ICNIRP guidelines for exposure; CISPR/IEC standards for emissions and immunity; ITU recommendations for coordination.'], ['Regulator', 'Allocates frequency bands and licenses stations. In the Philippines that is the National Telecommunications Commission.'], ['Measurement', 'Field-strength meters, EMI receivers, spectrum analyzers and site surveys prove compliance.']],
  how: ['Electromagnetic compatibility (EMC) has two halves: a device must not emit more than the limit, and it must keep working when others emit. When one radio interferes with another, the question is how large the unwanted signal is compared with the victim\'s noise. A common protection criterion is an interference-to-noise ratio (I/N) of about −6 dB, which raises the noise floor by about 1 dB. Solutions are distance, filtering (the receiver\'s selectivity and the transmitter\'s out-of-band emissions), antenna patterns and frequency separation.', 'RF exposure is judged against reference levels. The ICNIRP guidelines give limits on the power density of the incident field that depend on frequency: for the general public 2 W/m² from 10 to 400 MHz, f/200 W/m² (f in MHz) from 400 to 2000 MHz and 10 W/m² from 2 to 300 GHz; occupational levels are higher. Operators calculate the compliance distance around each antenna from its EIRP, and mark or restrict the areas closer than that. The calculation is conservative by design.', 'Spectrum is a shared, finite resource. The ITU Radio Regulations divide it into bands allocated to services (broadcasting, mobile, fixed, satellite, and so on) as primary or secondary, in three regions of the world; the Philippines is in Region 3. A national regulator then assigns frequencies and sets technical conditions, so that radio services can operate without harming one another.'],
  principles: [{
    h: 'Power density in the far field',
    eq: ['S = EIRP / (4π d^{2})   W/m^{2}', 'E = √(377 · S)   V/m'],
    txt: 'Valid beyond the far-field distance. A ground-reflection factor of up to 2.56 (1.6^2) is sometimes applied for a conservative estimate.'
  }, {
    h: 'Compliance distance',
    eq: ['d_{c} = √(EIRP / (4π S_{limit}))', 'Σ S_{i} / S_{limit,i} ≤ 1'],
    txt: 'The distance beyond which the power density is below the limit. With several transmitters the fractions of their limits add up to no more than 1.'
  }, {
    h: 'Far-field boundary',
    eq: ['R_{ff} = 2 D^{2} / λ'],
    txt: 'D is the largest antenna dimension. Inside this distance the field is not a simple spherical wave and the far-field formula only roughly applies.'
  }, {
    h: 'Interference to noise',
    eq: ['N = −174 + 10 log_{10}(B) + NF   (dBm)', 'I = EIRP + G_{v} − L_{path} − FDR', 'I/N = I − N'],
    txt: 'FDR is the frequency-dependent rejection (filtering and frequency offset). Noise rise = 10 log10(1 + I/N).'
  }, {
    h: 'Separation distance',
    eq: ['L_{path,req} = EIRP + G_{v} − FDR − N − (I/N)_{crit}', 'd = (λ / 4π) · 10^{L_{path,req}/20}'],
    txt: 'The smallest distance for which I/N meets the criterion under free-space loss; an upper bound, since terrain adds loss.'
  }],
  practice: ['Calculate the exposure around every new antenna, with all co-located systems added together, and mark the restricted zones.', 'Measure after installation with a calibrated broadband probe and a spectrum analyzer, and record the results.', 'Use the licence conditions: power, antenna height, band edges and coordination zones are there to protect other users.', 'In EMC design, shield, filter and ground early; fixing emissions at the end of a project is the most expensive way.', 'Coordinate frequencies before installing a new transmitter near an existing receiver; check both directions.', 'Keep records of measurements and complaints; regulators ask for them.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.emc(3)), {}, {
      id: 'ind-emc'
    });
  }
}, {
  id: 'security',
  name: 'Network Security and Cryptography',
  icon: 'Lock',
  tag: 'Keys, key exchange and the strength of encryption',
  sims: ['sec'],
  blurb: 'Keeping communications private, authentic and available.',
  chain: [['User or device', 'Holds a secret (password, key or certificate) that proves identity.'], ['Authentication', 'Checks the identity, with passwords, certificates, tokens or SIM credentials.'], ['Key exchange', 'Creates a shared secret over an open channel (Diffie-Hellman, elliptic-curve variants).'], ['Encrypted channel', 'TLS, IPsec, WPA3 or the mobile network\'s own ciphering protect the traffic with fast symmetric ciphers such as AES.'], ['Network and server', 'Firewalls, intrusion detection and patching defend the endpoints.'], ['Monitoring', 'Logs, alerts and incident response detect what prevention missed.']],
  how: ['Security is usually described by three goals: confidentiality (only the intended party can read the message), integrity (it has not been changed) and availability (the service keeps working). Cryptography supplies the first two. A symmetric cipher such as AES encrypts quickly with a key both sides share. An asymmetric method solves the problem of sharing that key: in Diffie-Hellman each side combines its own secret with the other\'s public value and both reach the same shared key, although an eavesdropper who sees only the public values cannot.', 'The strength of a key is measured in bits. An n-bit key has 2^n possibilities and an attacker needs, on average, half of them. Each additional bit doubles the work, which is why 56-bit DES can be broken within a day by specialised hardware while 128-bit AES is out of reach for any foreseeable computer. Public-key systems do not fall to such a search: RSA falls to factoring, and Diffie-Hellman to the discrete logarithm, which is faster than brute force, so their keys must be much longer (RSA-2048 is about as strong as a 112-bit symmetric key).', 'In practice most failures are not from breaking the maths but from weak passwords, reused keys, missing patches, poor implementation and social engineering. Engineers use standard protocols and well-tested libraries, protect keys carefully, and keep software updated; they do not invent their own ciphers.'],
  principles: [{
    h: 'Key space and brute force',
    eq: ['Key space = 2^{k}', 'T_{avg} = 2^{k−1} / R_{guess}'],
    txt: 'k is the key length in bits and R_guess the number of keys tested per second. At 10^12 guesses per second a 56-bit key takes hours and a 128-bit key about 10^18 years.'
  }, {
    h: 'Password entropy',
    eq: ['H = L · log_{2}(C)'],
    txt: 'L is the length and C the size of the character set, for passwords chosen at random. Human-chosen passwords have far less entropy than this figure.'
  }, {
    h: 'Hash collisions (birthday bound)',
    eq: ['N_{coll} ≈ 2^{n/2}'],
    txt: 'An n-bit hash can be made to collide after about 2^{n/2} attempts, so SHA-256 gives about 128-bit collision resistance.'
  }, {
    h: 'Diffie-Hellman key exchange',
    eq: ['A = g^{a} mod p,   B = g^{b} mod p', 'K = B^{a} mod p = A^{b} mod p = g^{ab} mod p'],
    txt: 'a and b are the private values. The security rests on the difficulty of finding a from g, p and A (the discrete logarithm problem).'
  }, {
    h: 'Comparable strengths (NIST SP 800-57)',
    eq: ['112 bits ≈ RSA-2048 ≈ ECC 224', '128 bits ≈ RSA-3072 ≈ ECC 256', '192 bits ≈ RSA-7680 ≈ ECC 384', '256 bits ≈ RSA-15360 ≈ ECC 512'],
    txt: 'Elliptic-curve keys are shorter for the same strength. Large quantum computers, if built, would break RSA and Diffie-Hellman, so post-quantum algorithms are being standardised.'
  }],
  practice: ['Use TLS 1.2 or 1.3 and current ciphers; disable obsolete protocols and weak keys.', 'Store passwords as salted, slow hashes (for example Argon2 or bcrypt), never as plain text or fast hashes.', 'Protect and rotate keys; keep private keys in hardware modules or secure elements where possible.', 'Segment networks, authenticate devices (802.1X, WPA3-Enterprise) and monitor for unusual behaviour.', 'Keep systems patched and run regular reviews and penetration tests.', 'Plan for crypto-agility: be able to replace algorithms and key sizes without rebuilding the system.'],
  challenge: function challenge() {
    return _objectSpread(_objectSpread({}, SP.chal.sec(5)), {}, {
      id: 'ind-sec'
    });
  }
}];
export var SPEC_LEARN = {
  sat: {
    how: ['Choose the orbit and the elevation angle at which the dish sees the satellite. The geometry gives the slant range, the free-space loss, the signal delay and the size of the footprint. Then choose the band, the dish and the power on the ground, and the figures of the satellite transponder. The simulator computes the uplink and downlink C/N0, combines them, and compares the resulting Es/N0 with what the chosen modulation and code need.', 'The result is given twice: in clear sky and with rain at the availability you choose. Rain reduces both links and raises the receiving noise, so a link that closes in clear sky can fail in a storm. The chart shows how the margin changes with elevation: low elevations mean a longer path, more atmosphere and more rain on the path.', 'For orbits below geostationary the satellite moves: the numbers are valid for one instant, and the pass time tells you how long the satellite stays above that elevation.'],
    princ: 'sat',
    practice: 'sat',
    assump: ['Clear-sky budget: free-space loss plus a single "other losses" figure that you enter for gases, pointing and polarization mismatch.', 'Rain: slant-path method of ITU-R P.618 (section 2.2.1.1) with specific attenuation from ITU-R P.838-3; the rain rate exceeded 0.01 % of the year and the rain height are your inputs, not site data.', 'The rain adds sky noise to the downlink (mean temperature 275 K) but not to the uplink.', 'Thresholds are the ideal Es/N0 for DVB-S2 normal frames in AWGN (ETSI EN 302 307); you add an implementation loss.', 'Transponder is linear and operated at the EIRP you enter: no intermodulation, no back-off, no co-channel or adjacent-satellite interference.', 'The earth is a sphere of 6371 km.'],
    limits: ['No Doppler, no tracking, no handover and no constellation geometry for non-geostationary orbits.', 'No scintillation, cloud and fog attenuation, or depolarization.', 'No uplink power control or adaptive coding in time; the model compares fixed modes.', 'Frequency coordination and regulatory limits on EIRP are not checked.']
  },
  tel: {
    how: ['Enter the busy-hour call attempts and the mean call length; the simulator turns them into offered traffic in Erlangs. Choose Erlang B for circuits that block calls, or Erlang C for a queue (call centre). Then set the number of circuits or agents and see the blocking probability or the waiting time, along with the number needed to meet your target.', 'The chart shows the metric against the number of circuits for your traffic. It falls steeply once the group is larger than the traffic and flattens after that, which is why the last circuits are the most expensive. The grid of squares is a picture of the trunk group: each square is a circuit and the filled ones show the average load.'],
    princ: 'tel',
    practice: 'tel',
    assump: ['Calls arrive at random (Poisson) and hold times are exponential; this is the textbook model and fits large populations of independent users.', 'Erlang B: blocked calls are cleared and do not retry. Erlang C: callers wait indefinitely and are served in order.', 'The offered traffic is constant over the busy hour (a stationary model).', 'Service level uses the Erlang C waiting-time distribution for exponentially distributed holding times.'],
    limits: ['Retry behaviour, abandoned calls and overflow to other groups are not modelled.', 'A small population of users (Engset model) is not covered; the model assumes many sources.', 'Non-voice traffic (data, video) with variable bit rates needs different methods.']
  },
  rad: {
    how: ['Set the radar frequency, peak power, antenna size, pulse width and PRF. The simulator computes the antenna gain and receiver noise, the radar equation for the target you choose, the maximum range, and the timing and Doppler limits that follow from the PRF.', 'The chart shows the signal-to-noise ratio per pulse against range, and the level at which the target can be detected for your Pd, Pfa and number of integrated pulses. The range profile below it shows the echo and the detection threshold on the display, including where an echo from beyond the unambiguous range is shown by mistake.'],
    princ: 'rad',
    practice: 'rad',
    assump: ['Monostatic radar, non-fluctuating target (Swerling 0), pulses integrated noncoherently.', 'Required SNR from Albersheim\'s approximation, valid for 0.1 ≤ Pd ≤ 0.9 and 10^-7 ≤ Pfa ≤ 10^-3.', 'Receiver bandwidth is 1 / pulse width; the noise is thermal at 290 K plus the noise figure.', 'Radar horizon with k = 4/3 for the antenna and target heights you enter.', 'All other losses (atmosphere, beam shape, processing) are one number that you enter.'],
    limits: ['No clutter, jamming, multipath or weather. Rain and ground clutter often limit a radar before noise does.', 'Target fluctuation, pulse compression and coherent integration are not modelled.', 'Beam shape and scanning are not modelled: the target is assumed to be on the beam axis.', 'Doppler shows only the ideal aliasing; blind speeds and filter shapes are not included.']
  },
  wl: {
    how: ['Choose a technology. Its receiver has one or more modes, each with its own sensitivity: Wi-Fi has eight modulation rates, LoRa six spreading factors. The simulator uses a log-distance path loss with walls and a fade margin to find the range of each mode and the signal at your chosen distance.', 'The chart plots the received signal against distance with a line for each mode\'s sensitivity: where the signal curve crosses a line is the range of that mode. For LoRa the packet takes time on air that grows with the spreading factor, and the simulator shows the duty-cycle limit and the battery life that follow.'],
    princ: 'wl',
    practice: 'wl',
    assump: ['Path loss: 20 log f − 27.55 + 10 n log d + walls. The exponent n is your choice; indoor values of 2.5 to 3.5 are typical.', 'Sensitivities for Wi-Fi are the minimum receiver sensitivities of IEEE 802.11n at 20 MHz; the Bluetooth LE and Zigbee values are typical datasheet figures and a real chipset can be better or worse.', 'LoRa sensitivity is calculated: −174 + 10 log BW + NF + SNR required (Semtech figures); time on air from the Semtech formula with explicit header, CRC and coding rate 4/5.', 'Battery life uses the average of transmit, sleep and other currents; a constant capacity.'],
    limits: ['No interference between devices, collisions, retransmissions or channel sharing: real capacity is lower.', 'No fading statistics beyond the fixed margin and no frequency-selective effects.', 'Receiver sensitivity is shown for a single bandwidth; wider Wi-Fi channels and newer standards differ.', 'Battery self-discharge, temperature and the sensor\'s own load are not included.']
  },
  mimo: {
    how: ['The array tab shows the radiation pattern of a uniform linear array of isotropic elements over the front half-plane. Change the number of elements, the spacing and the steering angle and read the gain, the half-power beamwidth and the highest sidelobe. Increase the spacing beyond what the steering angle allows and a grating lobe appears.', 'The MIMO tab estimates the average capacity of a Rayleigh-fading channel between transmit and receive arrays of your choice, by averaging many random channels with a fixed random seed. Raise the correlation between antennas and watch the capacity move toward the single-antenna result.'],
    princ: 'mimo',
    practice: 'mimo',
    assump: ['Array: uniform linear array of isotropic, identical elements, no mutual coupling, ideal phase shifters. Directivity is calculated over the whole sphere.', 'Capacity: i.i.d. Rayleigh fading with exponential correlation at both ends, equal power on all transmit antennas, perfect channel knowledge at the receiver only, 120 to 200 channel draws.', 'SNR is the average per receive antenna, measured from one transmit antenna, so the total transmit power is split equally.'],
    limits: ['Real elements have their own pattern, and the gain of an array falls when steering far from broadside.', 'No channel estimation error, interference between users, or precoding with channel knowledge at the transmitter.', 'Only a linear array is shown; planar arrays form beams in two angles.', 'Capacity is an ideal bound, not the throughput of a real modulation and coding scheme.']
  },
  ip: {
    how: ['The diagram is a small OSPF network. Every link has a bandwidth, and OSPF turns it into a cost with the reference bandwidth you choose. The simulator runs Dijkstra\'s algorithm from the source router and highlights the lowest-cost path to the destination, listing every destination in a routing table.', 'Change the reference bandwidth and see the route change. Fail a link and watch OSPF reroute, or find that the network is cut in two. When two paths tie, the simulator shows the equal-cost multipath and warns when the path with a slow bottleneck link is chosen over a faster one.'],
    princ: 'ip',
    practice: 'ip',
    assump: ['Single OSPF area, point-to-point links, interface cost = max(1, floor(reference bandwidth / bandwidth)).', 'All routers use the same reference bandwidth.', 'Link failures are instantaneous; the time for detection and convergence is not simulated.', 'ECMP splits traffic across all equal-cost paths.'],
    limits: ['No BGP, MPLS, areas, route redistribution or policy.', 'No link utilisation: a path with the lowest cost may be congested.', 'Delay and loss are not part of the cost.']
  },
  opt: {
    how: ['In the PON mode, choose the optical class, the split ratio (one or two stages), the feeder length, and the connectors and splices. The simulator adds the losses on the worst wavelength, compares them with the class limits, and reports the margin, the longest feeder and the largest split ratio that fits.', 'In the DWDM mode, set the number of channels, the total launch power, the span length and the number of amplified spans. The simulator calculates the power per channel, the OSNR at the end, and the OSNR needed by the transponder you pick. The chart shows how the OSNR falls as spans are added.'],
    princ: 'opt',
    practice: 'opt',
    assump: ['PON: GPON classes B+ (13 to 28 dB) and C+ (17 to 32 dB) as in ITU-T G.984.2; the 1310 nm upstream attenuation of 0.35 dB/km is the worst case; connector 0.5 dB and splice 0.1 dB are typical values you can change.', 'Splitter loss uses 10 log N + 0.35 log2 N + 0.2 dB.', 'DWDM: ASE-limited OSNR in 0.1 nm using the 58 dB rule; every span has identical loss and every amplifier the same noise figure.', 'Required OSNR values are typical vendor-neutral figures (11 dB for 10G, 12 dB for 100G DP-QPSK, 19 dB for 200G DP-16QAM, 23 dB for 400G DP-16QAM) plus your margin.'],
    limits: ['No fibre nonlinearity, chromatic or polarization-mode dispersion, ROADM filtering or amplifier gain ripple. Real long-haul systems are limited by these before OSNR alone.', 'PON upstream burst-mode effects and ONT ranging are not modelled.', 'DOCSIS and HFC are covered in the brief only.']
  },
  hf: {
    how: ['Pick the ionospheric layer (or type its critical frequency and height), the ground distance of the path and your operating frequency. The simulator uses the secant law on a spherical earth to find the take-off angle and the MUF for one hop, splits long paths into equal hops, and shows the skip distance for your frequency.', 'The diagram draws the ray path reflected by the layer (the heights are exaggerated). The chart shows the MUF against distance: your frequency works wherever its line lies below the curve, and the shaded region where it lies above is the skip zone.'],
    princ: 'hf',
    practice: 'hf',
    assump: ['A single thin reflecting layer at height h′ with the critical frequency you enter, mirror-like reflection and a spherical earth of 6371 km.', 'Equal hops for paths longer than the single-hop limit; each hop has the same geometry.', 'FOT = 0.85 MUF.', 'The ionosphere is assumed to be the same at both reflection points.'],
    limits: ['No D-layer absorption, so no lowest usable frequency, no signal level and no noise.', 'No ionospheric tilts, sporadic E, ordinary and extraordinary rays, or geomagnetic storms.', 'The layer height and critical frequency are inputs; real values change with time, season and the solar cycle (use predictions or ionosonde data).']
  },
  vhf: {
    how: ['Enter the frequency, the transmit power, antenna gains and heights, the receiver sensitivity and the margin. The simulator adds a clutter allowance for built-up areas and finds the largest path loss the link can stand. It then solves for the distance at which the path loss reaches that value, and compares it with the radio horizon.', 'The service range is the smaller of the two. If the horizon is smaller, a higher antenna helps and more power does not. If the link range is smaller, more power, gain or sensitivity does. The chart shows the signal against distance, with the free-space and plane-earth curves, the sensitivity, and the horizon.'],
    princ: 'vhf',
    practice: 'vhf',
    assump: ['Path loss is the larger of the free-space loss and the plane-earth loss, plus the clutter allowance.', 'Radio horizon with an earth radius factor k = 4/3 (adjustable).', 'Sensitivity values are typical for 12 dB SINAD analog FM or for digital radios; check the equipment.', 'The feeder and the other losses are lumped into a single figure.'],
    limits: ['No terrain profile, diffraction over hills, vegetation or building entry loss; the clutter allowance is a rough substitute.', 'No interference, co-channel reuse or noise from the environment.', 'Beyond the radio horizon the model does not give a usable prediction.']
  },
  emc: {
    how: ['The exposure tab takes the transmit power, antenna gain, number of identical antennas and the frequency. It calculates the EIRP, the power density at a distance, the exposure limit for the chosen group, and the distance at which the limit is reached.', 'The interference tab models one transmitter and one victim receiver. It finds the noise floor of the receiver, the interference after path loss and filtering, the interference-to-noise ratio, and the separation distance that meets the criterion.'],
    princ: 'emc',
    practice: 'emc',
    assump: ['Exposure: far-field power density S = EIRP / (4π d²), optionally multiplied by 2.56 for ground reflection; identical antennas pointing the same way (a conservative sum).', 'Limits: ICNIRP 1998 reference levels for incident power density (general public and occupational). ICNIRP revised its guidelines in 2020 (averaging and local-exposure rules differ), and national rules may differ, so check the standard that applies to your site.', 'Interference: free-space loss, a flat frequency-dependent rejection that you enter, and the criterion I/N = your value (−6 dB by default).', 'Noise: −174 dBm/Hz plus the bandwidth and noise figure.'],
    limits: ['Time averaging, spatial averaging, near-field and specific absorption rate (SAR) assessments for devices held near the body are not modelled.', 'Antenna patterns and downtilt are not included: the formula applies in the main beam.', 'Terrain, buildings and the radio horizon are ignored in the interference model, so the separations are upper bounds.']
  },
  sec: {
    how: ['In the key-strength mode choose an algorithm (or type a key length, or describe a password) and a guess rate. The simulator reports the key space, the average time for a search, the equivalent strengths of RSA and elliptic-curve keys, and plots the search time against key length.', 'In the Diffie-Hellman mode you pick a prime, a generator and two private values. The simulator shows the public values, the shared key computed by both sides and the number of trials an eavesdropper would need. The numbers are tiny so that you can follow the arithmetic; a poor generator shows how the search space can collapse.'],
    princ: 'sec',
    practice: 'sec',
    assump: ['Brute force searches half the key space on average at a constant guess rate.', 'Password entropy assumes characters chosen uniformly at random from the set, which real users do not do.', 'Comparable strengths from NIST SP 800-57 part 1.', 'Diffie-Hellman uses a prime up to 999 983 so that every operation can be done exactly in double-precision arithmetic.'],
    limits: ['The guess rate is your assumption; real attacks depend on the algorithm, the hardware and any slow hashing.', 'Side-channel, implementation and social-engineering attacks, and quantum computers, are not modelled.', 'The toy Diffie-Hellman has no authentication, so it is also open to a man-in-the-middle attack.']
  }
};
export var SPEC_PRINC = {},
  SPEC_PRAC = {};
SPEC_IND.forEach(function (i) {
  i.sims.forEach(function (sid) {
    SPEC_PRINC[sid] = i.principles;
  });
});
SPEC_PRAC.sat = ['Start from the footprint: choose the orbit and the minimum elevation from where the terminals are.', 'Set the band and dish size, then raise the power until the clear-sky margin is comfortable.', 'Raise the availability and see whether the rain margin remains. Where it does not, add margin, pick a lower modulation or use power control.', 'Compare the delay with the application: voice and interactive services struggle on GEO.', 'Check the elevation sweep: the worst terminal is the one at the lowest elevation.'];
SPEC_PRAC.tel = ['Estimate the busy-hour calls and the mean hold time from measurements.', 'Select Erlang B for circuits or Erlang C for queues, and enter the grade of service.', 'Read the number of circuits needed, then add a growth allowance of 10 to 20 per cent.', 'Check the utilisation: very low values mean the group is oversized, very high ones leave no room for peaks.', 'Try a larger pooled group and see how much the same service costs in circuits.'];
SPEC_PRAC.rad = ['Choose the frequency and antenna to give the beamwidth you need.', 'Set the pulse width from the range resolution and the PRF from the longest range you must see without ambiguity.', 'Enter the smallest target of interest, at the altitude where it flies, and read the maximum range and the horizon.', 'Raise the number of integrated pulses to see what they buy in range; check the Doppler limit for the fastest target.', 'If the horizon is the limit, the answer is a higher antenna, not more power.'];
SPEC_PRAC.wl = ['Select the technology for the data rate and range needed.', 'Set the exponent and the walls for the building; start with a pessimistic fade margin.', 'Read the range of the mode you need at the cell edge, not the best mode.', 'For LoRa choose the lowest spreading factor that reaches the gateway and check the airtime, duty-cycle limit and battery life.', 'Move the distance slider to see which mode the receiver would select at each point.'];
SPEC_PRAC.mimo = ['Set the number of elements and the spacing for the gain and beamwidth you need.', 'Steer the beam and watch the beamwidth and the grating-lobe warning.', 'Apply a taper when sidelobes matter and note what it costs in beamwidth.', 'Switch to MIMO, set the antennas at both ends and the SNR you expect, and compare with the single-antenna capacity.', 'Raise the correlation to see how a poor antenna layout wastes the extra radios.'];
SPEC_PRAC.ip = ['Choose a source and destination and note the route at the default reference bandwidth.', 'Raise the reference bandwidth to match the fastest link and see how the route moves to the fast links.', 'Fail each link in turn and check that the new path exists and has enough capacity.', 'Watch for equal-cost ties that put traffic on a slow link.', 'Check the table for all destinations, not only the pair you chose.'];
SPEC_PRAC.opt = ['PON: set the split ratio and feeder length for the homes to be served, then check the margin for class B+ and C+.', 'Use the maximum split ratio and the longest feeder readouts to see what room is left.', 'DWDM: set the channels, power and span length, and choose the transponder rate.', 'Read the maximum number of spans and compare it with the route; add a regenerator or lower the rate if it falls short.', 'Remember the effects not modelled (nonlinearity, dispersion, filtering) and keep extra margin.'];
SPEC_PRAC.hf = ['Enter the layer parameters expected at the time of day, from a prediction or ionosonde data.', 'Set the path length and read the MUF; choose a frequency about 85 per cent of it.', 'Check whether the receiver is in the skip zone and lower the frequency if it is.', 'Try the night scenario: the MUF falls and the daytime frequency stops working.', 'For short paths, compare with a lower frequency or a near-vertical antenna.'];
SPEC_PRAC.vhf = ['Enter the real antenna heights and see the radio horizon first.', 'Set the radio\'s power and sensitivity and read the link range.', 'Raise a height or the power and see which of them changes the service range.', 'Add a clutter allowance for the city and see the range shrink.', 'Check both directions: repeat the calculation with the mobile as the transmitter.'];
SPEC_PRAC.emc = ['Enter the real EIRP and add all antennas on the site.', 'Choose the general public limit and read the compliance distance; compare it with the distance to the nearest accessible place.', 'Switch to occupational to see how much closer workers may go.', 'In the interference mode, enter the victim receiver\'s bandwidth and noise figure, and test different rejection values.', 'Read the separation distance and see how filtering reduces it.'];
SPEC_PRAC.sec = ['Pick the algorithm, or enter a password length and character set.', 'Set a realistic guess rate for the threat (a laptop, a GPU cluster, a nation state).', 'Read the time and compare it with how long the data must stay secret.', 'Switch to Diffie-Hellman and verify that both sides get the same key.', 'Choose a generator with a small order and see how the attacker\'s search collapses.'];
Object.keys(SPEC_PRAC).forEach(function (k) {
  SPEC_LEARN[k].practice = k;
});
export var f1 = function f1(x) {
  var d = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
  return Number.isFinite(x) ? (+x).toFixed(d) : 'n/a';
};
export var nfmt = function nfmt(v) {
  if (!Number.isFinite(v)) return 'n/a';
  var a = Math.abs(v);
  if (a !== 0 && (a >= 1e5 || a < 1e-2)) return (+v).toExponential(1).replace('e+', 'e').replace('.0e', 'e');
  return String(+v.toPrecision(4));
};
export var niceRange = function niceRange(lo, hi) {
  var n = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 5;
  if (!(hi > lo)) hi = lo + 1;
  var raw = (hi - lo) / n,
    mag = Math.pow(10, Math.floor(Math.log10(raw))),
    f = raw / mag,
    st = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
  return [Math.floor(lo / st + 1e-9) * st, Math.ceil(hi / st - 1e-9) * st];
};
