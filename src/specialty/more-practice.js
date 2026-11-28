// Extra practice for the simulators: true/false, misconception and design items
// Recovered from CommsLab v34 (main script lines 36455-38100).
import * as React from 'react';
import { rvClip, rvHash, rvLog } from '../review/review-store.js';
import { Pill, Seg } from '../labs/lab-ui.js';
import { usePack } from '../labs/lab-content.js';
import '../bench/bench-data.js'; // load order: bench/bench-data.js must be evaluated first
import { DesignRun, dGet, dSeed, dSet } from '../practice/practice-ui.js';
import { DEP } from '../practice/problem-data.js';
import { Rx } from '../reference/formulas.js';
import { Icon } from '../ui/primitives.js';
import { useEffect, useMemo, useRef, useState } from '../core/react-hooks.js';
import { _createForOfIteratorHelper, _defineProperty, _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export var MP = {};
MP.tf = {
  das: [{
    s: 'Splitting a signal four ways costs about 6 dB, before the excess loss of the splitter is counted.',
    t: true,
    e: 'A split into N equal outputs costs 10 log10(N) dB, which is 6 dB for N = 4. A 1:2 costs about 3 dB and a 1:8 about 9 dB.'
  }, {
    s: 'The loss of a coaxial cable in dB per 100 m falls as the frequency rises.',
    t: false,
    e: 'It rises, roughly with the square root of the frequency, because skin-effect loss dominates. A cable that loses 2.9 dB per 100 m at 900 MHz loses more at 2100 MHz.'
  }, {
    s: 'The EIRP at a DAS antenna is the power at the antenna port plus the antenna gain.',
    t: true,
    e: 'EIRP = P(ant) + G(ant), with the power in dBm and the gain in dBi, so it states the power an ideal isotropic antenna would have to radiate to give the same field.'
  }, {
    s: 'In a passive DAS, the power reaching an antenna does not depend on how many splitters the signal passes through.',
    t: false,
    e: 'Every splitter divides the power. Each one costs 10 log10(N) dB plus its excess loss, so more splitting lowers the power at the antenna port.'
  }, {
    s: 'In free space, doubling the distance from an indoor antenna lowers the received power by about 6 dB.',
    t: true,
    e: 'Free-space loss grows as 20 log10(d), and 20 log10(2) = 6 dB. In an obstructed office with a path-loss exponent of 3, doubling the distance would cost about 9 dB instead.'
  }],
  mw: [{
    s: 'Doubling the dish diameter at one end adds about 6 dB to the antenna gain at that end.',
    t: true,
    e: 'Gain is proportional to the square of the diameter, so doubling D adds 20 log10(2) = 6 dB at that end, and 12 dB if both ends are doubled.'
  }, {
    s: 'Free-space path loss over the same distance is the same at 6 GHz and 38 GHz.',
    t: false,
    e: 'FSPL contains 20 log10(f). Going from 6 GHz to 38 GHz adds 20 log10(38/6), about 16 dB.'
  }, {
    s: 'Keeping the path clear of an obstacle by 0.6 of the first Fresnel radius gives practically no diffraction loss.',
    t: true,
    e: 'At a clearance of 0.6 F1 the diffraction loss in the model is zero, which is why 0.6 F1 is a common clearance criterion.'
  }, {
    s: 'The fade margin is the difference between the received signal level and the receiver threshold.',
    t: true,
    e: 'FM = RSL - S(rx). It is the amount by which the signal can fade before the link drops below the receiver sensitivity.'
  }, {
    s: 'Raising the fade margin of a hop raises its multipath outage probability.',
    t: false,
    e: 'The outage probability is proportional to 10 to the power of -FM/10, so every extra 10 dB of margin divides the multipath outage by 10.'
  }, {
    s: 'Rain attenuation per kilometre is larger at 38 GHz than at 6 GHz for the same rain rate.',
    t: true,
    e: 'The specific attenuation is gamma = k R to the power of alpha, and the coefficient k grows strongly with frequency (ITU-R P.838-3), which is why high-band hops are kept short.'
  }, {
    s: 'The earth bulge at the middle of a path is the same for k = 1 and k = 4/3.',
    t: false,
    e: 'The bulge is d1 x d2 / (12.742 k). With k = 4/3 the ray bends toward the ground, the earth seems flatter and the bulge is 25 % smaller than with k = 1.'
  }],
  dt: [{
    s: 'RSRP is the total power of the carrier, so a wider carrier at the same transmit power gives a higher RSRP.',
    t: false,
    e: 'RSRP is the power of one resource element (one 15 kHz subcarrier). A wider carrier spreads the same power over more resource elements, so RSRP is lower by 10 log10(12 N(RB)) than the carrier power.'
  }, {
    s: 'A strong RSRP together with a poor SINR points to interference rather than weak coverage.',
    t: true,
    e: 'With plenty of serving signal but a low SINR, something else must be adding to the denominator: another cell is overpowering the serving cell. The fix targets the interferer (tilt, power, neighbour plan).'
  }, {
    s: 'Raising the A3 offset or the time-to-trigger reduces ping-pong handovers but delays the handover.',
    t: true,
    e: 'A stricter condition filters out brief fluctuations, but a real handover has to wait longer. At high speed the delay can end in a radio link failure.'
  }, {
    s: 'In the SINR model, a neighbour cell interferes in proportion to how many of its resource elements are in use.',
    t: true,
    e: 'An idle neighbour sends almost nothing on its data resource elements, so it adds little interference. A fully loaded neighbour adds its full RSRP.'
  }, {
    s: 'The A3 handover starts as soon as the neighbour cell is better than the serving cell by the offset in a single measurement.',
    t: false,
    e: 'The condition must stay true for the whole time-to-trigger. A short spike resets the timer, which is how a false alarm is filtered out.'
  }],
  fo: [{
    s: 'A 3 dB loss roughly halves the optical power.',
    t: true,
    e: '10 log10(1/2) = -3.01 dB, so each 3 dB of loss leaves half the power.'
  }, {
    s: 'A 10 dB loss leaves one tenth of the optical power.',
    t: true,
    e: '10 to the power of -10/10 = 0.1. Decibels add along a path, so 10 dB is the same as a factor of ten in power.'
  }, {
    s: 'The maximum reach of a link is set by the connector and splice losses, which grow with distance.',
    t: false,
    e: 'Connectors and splices are fixed losses that do not grow with length. The reach is set by the fibre term, the attenuation in dB per kilometre times the length.'
  }, {
    s: 'The receiver overload check uses the maximum launch power of the transmitter.',
    t: true,
    e: 'Overload happens when too much power arrives, so the worst case is the strongest transmitter with the least loss. The sensitivity check uses the minimum launch power.'
  }, {
    s: 'A 1:8 splitter adds only about 3 dB of loss.',
    t: false,
    e: 'A 1:8 splitter divides the power eight ways, 10 log10(8) = 9 dB, and real planar splitters add excess loss, so about 10 dB in total. A 1:2 splitter is the one that costs about 3 dB.'
  }],
  tna: [{
    s: 'Light in an optical fibre takes about 5 microseconds to travel one kilometre.',
    t: true,
    e: 'Light in glass travels at about two thirds of its vacuum speed, so 200 km of route costs about 1 ms one way.'
  }, {
    s: 'The data rate a user gets is set by the average of the capacities of all hops on the path.',
    t: false,
    e: 'The smallest rate per user over all the hops limits the user, so the slowest shared hop, the bottleneck, decides. Improving any other hop changes nothing.'
  }, {
    s: 'A wider subcarrier spacing in 5G NR gives shorter slots and therefore a lower radio delay.',
    t: true,
    e: 'The slot length is 1 ms divided by (SCS / 15 kHz), so 120 kHz spacing gives 0.125 ms slots. The average wait for a slot and the transmission time both shrink.'
  }, {
    s: 'On a symmetric path, the round-trip time is twice the one-way delay plus the time the server takes to respond.',
    t: true,
    e: 'RTT = 2 t(one-way) + t(server). The two directions are assumed equal, and the server time is added once.'
  }, {
    s: 'The 1 ms requirement for ultra-reliable low-latency communication applies to the whole path to a distant server.',
    t: false,
    e: 'The IMT-2020 targets (ITU-R M.2410) are requirements on the radio network in an unloaded state. 200 km of fibre alone already costs 1 ms one way, so the end-to-end path needs the content to be close.'
  }],
  bh: [{
    s: 'A ring must be sized for its worst single failure, not just for the healthy state.',
    t: true,
    e: 'After a failure the traffic takes the surviving way round, and the link next to the core can end up carrying all of it. N-1 dimensioning sizes for the busiest link in the worst failure.'
  }, {
    s: 'Two independent parallel paths that each have an outage probability U have a combined outage of about 2U.',
    t: false,
    e: 'Both paths must be down at once, so the probabilities multiply: U1 x U2. For U = 10 to the power of -6 the pair is about 10 to the power of -12.'
  }, {
    s: 'The outage probabilities of hops in series add up.',
    t: true,
    e: 'A series path fails if any hop fails, so U(series) is about the sum of the hop outages when each is small.'
  }, {
    s: 'Doubling the length of a microwave hop multiplies its multipath outage by about 8, everything else equal.',
    t: true,
    e: 'The Vigants-Barnett outage is proportional to the cube of the distance, and 2 to the power of 3 is 8. It is also proportional to the frequency.'
  }, {
    s: 'Ring protection also protects a site that is connected to the ring by a single tail link.',
    t: false,
    e: 'Protection switching helps the traffic that rides on the ring. A site behind one tail link has no second path, so that link is a single point of failure.'
  }],
  dc: [{
    s: 'An oversubscription ratio of 3:1 on a leaf means its server bandwidth is three times its uplink bandwidth.',
    t: true,
    e: 'Ratio = (servers x server speed) / (uplinks x uplink speed). At 3:1 the servers could offer three times what the uplinks can carry.'
  }, {
    s: 'A failed spine switch leaves the oversubscription ratio of every leaf unchanged.',
    t: false,
    e: 'Each leaf loses one uplink, so N(up) falls for every leaf and the ratio rises. With 8 uplinks, a failed spine takes the ratio up by a factor of 8/7.'
  }, {
    s: 'A two-tier leaf-spine network made from switches with k ports can connect k squared over two servers at 1:1.',
    t: true,
    e: 'Each leaf has k/2 server ports and k/2 uplinks, and each spine has k ports, one per leaf, giving k leaves of k/2 servers, which is k squared over 2.'
  }, {
    s: 'With ECMP hashing, four flows sent over four equal uplinks will almost never collide.',
    t: false,
    e: 'The chance that all four land on different uplinks is 4!/4 to the power of 4 = 9 %, so a collision happens with probability 91 %. Hash collisions are a normal cost of ECMP.'
  }, {
    s: 'The best choice of optical module is the longest-reach type available, to be safe.',
    t: false,
    e: 'Choose the shortest-reach module whose reach is at least the link length. Longer-reach modules cost more and use more power, and a very strong signal on a short link can need an attenuator.'
  }],
  tv: [{
    s: 'In a single-frequency network, transmitters can be about the guard interval times the speed of light apart.',
    t: true,
    e: 'd(max) is about c x T(g). A guard interval of 28 microseconds allows about 8.4 km, and 224 microseconds about 67 km.'
  }, {
    s: 'A longer guard interval raises the useful bit rate.',
    t: false,
    e: 'The symbol lasts Tu x (1 + GI), so a longer guard interval means fewer symbols per second and a lower rate. It buys larger transmitter spacing and more echo tolerance.'
  }, {
    s: 'A higher-order modulation with a higher code rate needs a lower C/N.',
    t: false,
    e: 'More bits per carrier means the points are closer together, so a higher C/N is needed: C/N is about 10 log10(2 to the power of eta - 1) plus an implementation gap, with eta = m x CR.'
  }, {
    s: 'EIRP is 2.15 dB higher than ERP for the same transmitter and antenna.',
    t: true,
    e: 'ERP is referenced to a half-wave dipole and EIRP to an isotropic radiator. A half-wave dipole has 2.15 dBi of gain, so EIRP = ERP + 2.15 dB.'
  }, {
    s: 'The field strength needed to cover 95 % of locations is higher than the one needed to cover 70 % of locations.',
    t: true,
    e: 'The location-correction factor is 1.64 for 95 % and 0.52 for 70 %. The factor is multiplied by the location variation sigma and added to the median requirement.'
  }],
  sa: [{
    s: 'Making the resolution bandwidth ten times narrower lowers the displayed noise level by 10 dB.',
    t: true,
    e: 'The displayed average noise level contains 10 log10 of the filter noise bandwidth, so it falls 10 dB per decade of RBW.'
  }, {
    s: 'Making the resolution bandwidth ten times narrower makes the minimum sweep time about ten times longer.',
    t: false,
    e: 'The minimum sweep time is proportional to the span divided by RBW times VBW, and VBW cannot exceed RBW, so it grows about 100 times. Sweeping faster than that gives the UNCAL warning.'
  }, {
    s: 'Adding input attenuation raises the displayed noise level by 1 dB per dB.',
    t: true,
    e: 'The attenuator lies in front of the first mixer, so the analyser noise, referred to the input, rises dB for dB.'
  }, {
    s: 'Internal third-order distortion products fall by 1 dB for every 1 dB of added attenuation.',
    t: false,
    e: 'Third-order products fall 2 dB per dB, relative to the tones (dBc = -2 x (TOI - Pmix)). Second harmonics fall 1 dB per dB. Real signals do not change at all, which is how to tell them apart.'
  }, {
    s: 'A modulated signal wider than the resolution bandwidth reads lower on the screen than its true channel power.',
    t: true,
    e: 'The filter only passes the power inside its noise bandwidth, so the reading is lower by 10 log10(BW / ENBW). Use channel power, integrated over the channel, for the total.'
  }],
  sat: [{
    s: 'The slant range to a satellite is never shorter than its altitude.',
    t: true,
    e: 'The slant range equals the altitude only when the satellite is directly overhead. At any lower elevation the ray is longer, and for a GEO satellite at 15 degrees it is about 40 000 km against an altitude of 35 786 km.'
  }, {
    s: 'G/T is the receive antenna gain divided by the total system noise temperature.',
    t: true,
    e: 'In decibels, G/T = G(rx) - 10 log10(T(sys)), in dB/K. It is the receiver figure of merit: a bigger antenna or a lower noise temperature helps equally.'
  }, {
    s: 'In a transparent satellite link, the total C/N0 is better than the C/N0 of either hop alone.',
    t: false,
    e: 'The reciprocals add: 1/(C/N0) total = 1/up + 1/down. The total is always worse than the worse hop, and the weaker hop dominates.'
  }, {
    s: 'Heavy rain on a downlink raises both the attenuation and the receiver noise temperature.',
    t: true,
    e: 'Rain absorbs the signal and also radiates thermal noise, T(rain) = 275 (1 - 10 to the power of -A/10), so G/T falls as well as the signal.'
  }, {
    s: 'Free-space path loss rises by 6 dB when the frequency doubles and the distance stays the same.',
    t: true,
    e: 'FSPL contains 20 log10(f). A fixed-size dish also gains 6 dB at twice the frequency, which is why higher bands can work with small dishes.'
  }, {
    s: 'A satellite seen at a low elevation angle is closer to the station than the same satellite seen directly overhead.',
    t: false,
    e: 'The slant range is shortest overhead, equal to the altitude, and grows as the elevation falls. Low elevations also cross more atmosphere and rain.'
  }],
  tel: [{
    s: 'The Erlang B formula gives the probability that a call arrives when all circuits are busy and is then lost.',
    t: true,
    e: 'Erlang B models blocked calls cleared: a call that finds every circuit busy is dropped and does not queue.'
  }, {
    s: 'Offered traffic in erlangs is the number of call attempts in the busy hour times the mean holding time in seconds, divided by 3600.',
    t: true,
    e: 'A = lambda x h / 3600. For example, 120 calls of 180 seconds in the busy hour offer 6 erlangs.'
  }, {
    s: 'One group of 100 circuits at 1 % blocking is no more efficient than ten separate groups of 10 circuits.',
    t: false,
    e: 'Large pooled groups run at much higher utilisation: at 1 % blocking, a group of 10 circuits is about 45 % utilised and a group of 100 circuits about 84 %.'
  }, {
    s: 'The Erlang C formula can be used when the offered traffic is larger than the number of agents.',
    t: false,
    e: 'The formulas only hold when A is less than N. If the offered traffic is larger, the queue grows without limit and no steady state exists.'
  }, {
    s: 'Carried traffic equals the offered traffic times one minus the blocking probability.',
    t: true,
    e: 'Carried = A (1 - B). The rest of the offered traffic, A x B, is the traffic that is blocked and lost.'
  }],
  rad: [{
    s: 'Doubling the distance to a target lowers the echo power by 12 dB.',
    t: true,
    e: 'The echo power in the radar equation is proportional to 1/R to the power of 4, and 40 log10(2) = 12 dB.'
  }, {
    s: 'A higher pulse repetition frequency extends the maximum unambiguous range.',
    t: false,
    e: 'R(u) = c / (2 PRF), so a higher PRF shortens it. Echoes from beyond R(u) are drawn at R mod R(u), on the wrong range.'
  }, {
    s: 'A pulse of 1 microsecond gives a range resolution of 150 m.',
    t: true,
    e: 'Delta R = c x tau / 2 = 3 x 10 to the power of 8 x 1 x 10 to the power of -6 / 2 = 150 m. Two targets closer than that merge into one echo.'
  }, {
    s: 'A target that moves faster than lambda x PRF / 4 is still shown with its true speed.',
    t: false,
    e: 'It exceeds the unambiguous Doppler speed and is aliased to a lower speed, like a wheel that seems to turn backwards in a film.'
  }, {
    s: 'A satellite navigation receiver can compute its position from three satellites.',
    t: false,
    e: 'It solves four unknowns: x, y, z and its own clock error. That needs at least four pseudoranges, so at least four satellites in view.'
  }],
  wl: [{
    s: 'Each extra 10 dB of link budget multiplies the range by about 2.2 in an environment where the path-loss exponent is 3.',
    t: true,
    e: 'The distance scales as 10 to the power of (budget / (10 n)), so 10 dB gives 10 to the power of 1/n. For n = 3 that is 2.15.'
  }, {
    s: 'A higher LoRa spreading factor gives a longer range and a lower data rate.',
    t: true,
    e: 'The symbol time is 2 to the power of SF over BW, so each step up doubles it. The required SNR falls (from -7.5 dB at SF7 to -20 dB at SF12), which extends the range.'
  }, {
    s: 'A 1 % duty-cycle limit allows a 1 s packet to be sent about once every 100 s.',
    t: true,
    e: 'The transmitter must stay silent for T(air)/duty - T(air) = 99 s after each 1 s packet, so one packet per 100 s.'
  }, {
    s: 'The receiver sensitivity improves when the receive bandwidth is made wider.',
    t: false,
    e: 'The thermal noise grows by 10 log10(B), so the sensitivity gets worse (less negative) as the bandwidth widens.'
  }, {
    s: 'The path-loss exponent is 2 in free space and larger in obstructed surroundings.',
    t: true,
    e: 'It is about 3 indoors and 3.5 or more in cities. Each wall adds its own loss on top of the distance term.'
  }, {
    s: 'Raising the spreading factor shortens the time a packet spends on the air.',
    t: false,
    e: 'The symbol time is 2 to the power of SF over BW, so each step up doubles it and the same payload takes about twice as long. That is why a higher spreading factor trades rate for range.'
  }],
  mimo: [{
    s: 'With a spacing of half a wavelength, an array does not produce grating lobes at any scan angle.',
    t: true,
    e: 'The condition d/lambda < 1/(1 + |sin theta0|) is met for every steering angle when d/lambda is 0.5.'
  }, {
    s: 'Equal (uniform) weights on all elements give the lowest sidelobes of any weighting.',
    t: false,
    e: 'Uniform weights give the narrowest beam but the highest sidelobes, -13.3 dB. Tapering lowers the sidelobes at the price of a wider beam and less gain.'
  }, {
    s: 'A uniform array of N elements has a gain of about 10 log10(N) dB over a single element.',
    t: true,
    e: 'N elements combine N times the power in the beam direction. For 8 elements that is 9 dB.'
  }, {
    s: 'At high SNR, the capacity of an ideal MIMO channel grows with the smaller of the transmit and receive antenna counts.',
    t: true,
    e: 'C is about min(Nt, Nr) x log2(1 + rho): each independent stream adds its own capacity, so a 4 x 4 system gives about four times a single link.'
  }, {
    s: 'As the correlation between antennas approaches 1, the capacity of a MIMO channel rises.',
    t: false,
    e: 'The channel loses rank, so the streams are no longer independent and the capacity falls toward that of a single stream.'
  }, {
    s: 'Steering a beam away from broadside makes it narrower.',
    t: false,
    e: 'The half-power beamwidth grows as 1/cos(theta0). A beam steered 60 degrees off broadside is twice as wide as the broadside beam.'
  }],
  ip: [{
    s: 'When several routes match a destination, the route with the most specific prefix wins.',
    t: true,
    e: 'Longest-prefix match: 10.1.2.0/24 beats 10.1.0.0/16, which beats 0.0.0.0/0. This is what lets a default route coexist with specific ones.'
  }, {
    s: 'With a reference bandwidth of 100 Mb/s, an OSPF link of 100 Mb/s and one of 10 Gb/s have the same cost.',
    t: true,
    e: 'cost = max(1, floor(100 Mb/s / link bandwidth)) gives 1 for both. A low reference makes OSPF count hops instead of speed.'
  }, {
    s: 'BGP prefers the shortest AS path before it looks at the local preference.',
    t: false,
    e: 'Local preference is compared first. The shortest AS path is the next rule, and it is the main tie-breaker between routes of equal policy.'
  }, {
    s: 'After a link failure, the time to detect the failure usually dominates the convergence time.',
    t: true,
    e: 'T(conv) = T(detect) + T(flood) + T(SPF) + T(FIB). Detection by hello timers is the slow term; BFD shortens it, at the risk of false failures.'
  }, {
    s: 'Dijkstra shortest-path first still gives correct routes when some link costs are negative.',
    t: false,
    e: 'The algorithm settles the closest unsettled node and never revisits it, which is only valid when all costs are non-negative. OSPF costs are positive integers.'
  }],
  opt: [{
    s: 'A 1:32 splitter in a passive optical network has a loss of about 17 dB.',
    t: true,
    e: 'L(split) is about 10 log10(N) + 0.35 log2(N) + 0.2, which is 15.05 + 1.75 + 0.2 = 17 dB.'
  }, {
    s: 'A PON link can have too little loss: the ONU receiver can overload.',
    t: true,
    e: 'Each class has a minimum as well as a maximum loss. A very short, lightly split link delivers more power than the receiver tolerates.'
  }, {
    s: 'In an amplified line with identical spans, the OSNR improves as more spans are added.',
    t: false,
    e: 'Noise accumulates span after span, so OSNR falls by 10 log10(M) for M spans. That is what limits the reach.'
  }, {
    s: 'A higher-order modulation format needs a higher OSNR.',
    t: true,
    e: 'Typical figures are about 12 dB for 100G DP-QPSK and 19 dB or more for 200G DP-16QAM, so the faster format reaches fewer spans.'
  }, {
    s: 'Dividing the line rate by the number of customers gives the rate each is guaranteed.',
    t: false,
    e: 'R/N is only the average share when all customers are active at the same time. With statistical multiplexing most customers get far more at quiet times.'
  }],
  hf: [{
    s: 'A wave sent straight up is returned by the ionosphere only if its frequency is below the critical frequency of the layer.',
    t: true,
    e: 'f(c) = 9 sqrt(N(max)) is set by the peak electron density. Above it a vertical wave passes through into space.'
  }, {
    s: 'The maximum usable frequency of a path is lower than the critical frequency.',
    t: false,
    e: 'MUF = f(c) / cos(theta i), and cos is less than 1 for any oblique path, so the MUF is higher than the critical frequency.'
  }, {
    s: 'The frequency of optimum traffic is chosen at about 85 % of the MUF.',
    t: true,
    e: 'FOT is about 0.85 MUF: a margin below the MUF, so that day-to-day changes do not lose the path, while staying well above the lowest usable frequency.'
  }, {
    s: 'The skip zone is the region around the transmitter in which a frequency above the critical frequency is not returned.',
    t: true,
    e: 'The skip distance is the shortest ground range at which that frequency comes back. Closer than that, there is no sky-wave coverage.'
  }, {
    s: 'A longer single hop needs a higher take-off angle.',
    t: false,
    e: 'A longer hop needs a lower take-off angle. The longest single hop for the F2 layer, about 3 800 km, is reached at a take-off angle of zero.'
  }],
  vhf: [{
    s: 'With k = 4/3, the radio horizon in km is 4.12 times the sum of the square roots of the two antenna heights in metres.',
    t: true,
    e: 'd(h) = 3.57 (sqrt(k h1) + sqrt(k h2)). The factor k = 4/3 allows for the normal downward bending of the ray in the atmosphere.'
  }, {
    s: 'The radio horizon is shorter than the optical horizon for the same antenna heights.',
    t: false,
    e: 'The atmosphere bends the ray toward the ground, so the radio horizon is longer: 4.12 against 3.57 in the same units.'
  }, {
    s: 'At long range the plane-earth loss grows as 40 log10 of the distance, faster than the free-space loss.',
    t: true,
    e: 'L(pe) = 40 log10(d) - 20 log10(h1) - 20 log10(h2). The model uses the larger of the free-space and plane-earth losses, and they cross at 4 pi h1 h2 / lambda.'
  }, {
    s: 'The service range of a VHF system is the larger of the link-budget range and the radio horizon.',
    t: false,
    e: 'It is the smaller of the two. Even a strong link cannot reach beyond the horizon, and a long horizon does not help if the budget runs out first.'
  }, {
    s: 'If the mobile can hear the base station farther than the base station can hear the mobile, the coverage is set by the weaker direction.',
    t: true,
    e: 'A balanced system has equal path-loss budgets in both directions. The direction with less budget limits where two-way service works.'
  }],
  emc: [{
    s: 'In the far field, doubling the distance from an antenna cuts the power density to a quarter.',
    t: true,
    e: 'S = EIRP / (4 pi d squared), so it falls as the inverse square of the distance.'
  }, {
    s: 'With several transmitters, compliance requires that the fractions of their limits add up to no more than 1.',
    t: true,
    e: 'The sum of S(i) / S(limit,i) must be 1 or less. Each source can use only part of the allowance.'
  }, {
    s: 'The far-field formula for power density can be used right up against the antenna.',
    t: false,
    e: 'It holds beyond the far-field boundary, 2 D squared over lambda. Inside it the field is not a simple spherical wave and the formula is only a rough guide.'
  }, {
    s: 'A ground-reflection factor of up to 2.56 can be applied to give a conservative estimate of power density.',
    t: true,
    e: 'Ground reflection can add to the direct wave. A conservative estimate multiplies the field by 1.6, so the power density by 1.6 squared = 2.56, and the compliance distance grows by 1.6 times.'
  }, {
    s: 'When the interference power equals the noise power (I/N = 0 dB), the noise floor rises by about 3 dB.',
    t: true,
    e: 'Noise rise = 10 log10(1 + I/N) = 10 log10(2) = 3 dB.'
  }, {
    s: 'Doubling the EIRP of a transmitter doubles its compliance distance.',
    t: false,
    e: 'The distance is the square root of EIRP / (4 pi S(limit)), so doubling the EIRP raises it by only 1.41 times. The EIRP must be quadrupled to double the distance.'
  }],
  sec: [{
    s: 'Adding one bit to a key doubles the time needed to search all keys.',
    t: true,
    e: 'The key space is 2 to the power of k, so each extra bit doubles it. A 128-bit key is not twice as strong as a 64-bit key; it is 2 to the power of 64 times as strong.'
  }, {
    s: 'An n-bit hash can be made to collide after about 2 to the power of n/2 attempts, so a 256-bit hash gives about 128 bits of collision resistance.',
    t: true,
    e: 'This is the birthday bound. Finding a collision is much easier than finding an input for a given hash value.'
  }, {
    s: 'In Diffie-Hellman, an eavesdropper who sees A and B can compute the shared key by multiplying them together.',
    t: false,
    e: 'The key is g to the power of ab mod p. Multiplying A and B gives g to the power of (a + b), not ab. Finding a from A is the discrete logarithm problem, which is hard.'
  }, {
    s: 'The entropy formula L x log2(C) also applies to passwords that people choose themselves.',
    t: false,
    e: 'It holds for passwords drawn at random from the character set. Human-chosen passwords follow patterns and have far less entropy than this figure.'
  }, {
    s: 'For the same security strength, elliptic-curve keys are shorter than RSA keys.',
    t: true,
    e: 'NIST SP 800-57: a 128-bit strength needs RSA-3072 or ECC with 256-bit keys. Large quantum computers, if built, would break both, which is why post-quantum algorithms are being standardised.'
  }]
};
MP.design = function () {
  var lg = Math.log10,
    dB = function dB(x) {
      return 10 * lg(x);
    },
    undb = function undb(x) {
      return Math.pow(10, x / 10);
    },
    S = DEP.step,
    YEAR = 31557600,
    erlB = function erlB(n, a) {
      var b = 1;
      for (var i = 1; i <= n; i++) b = a * b / (i + a * b);
      return b;
    };
  return [{
    id: 'LD1',
    sim: 'das',
    title: 'Antenna-port power in an in-building system',
    intro: 'A passive in-building system feeds one floor from a base-station source through a riser cable and two stages of splitting. Work out the power at one antenna and how far it reaches before a phone loses the signal.',
    gen: function gen(R, P) {
      var W = DEP.W,
        ps = P([33, 36, 40, 43]),
        f = P([850, 1800, 2100, 2600]),
        rl = P([60, 80, 100, 120]),
        n1 = P([2, 3, 4]),
        n2 = P([2, 4, 6]),
        ga = P([2, 3, 5]),
        th = P([-80, -85, -90]);
      var a = 2.9 * Math.sqrt(f / 900),
        rise = a * rl / 100,
        s1 = dB(n1) + .5,
        s2 = dB(n2) + .5,
        sp = s1 + s2,
        pa = ps - rise - sp,
        eirp = pa + ga,
        d = Math.pow(10, (eirp - th - 20 * lg(f) - 32.45) / 20) * 1000;
      return {
        given: [['Source power P_{src}', ps, 'dBm'], ['Frequency f', f, 'MHz'], ['Riser cable length', rl, 'm'], ['Cable loss at 900 MHz', '2.9 dB per 100 m', ''], ['Floor splitter / antenna splitter', n1 + ' ways / ' + n2 + ' ways, 0.5 dB excess each', ''], ['Antenna gain G_{ant}', ga, 'dBi'], ['Phone threshold', th, 'dBm']],
        steps: [S('Cable loss per 100 m at this frequency', 'dB', a, "\u03B1 = 2.9 \xD7 \u221A(f/900) = 2.9 \xD7 \u221A(".concat(W(f), "/900) = ").concat(W(a), " dB per 100 m")), S('Riser loss', 'dB', rise, "".concat(W(a), " dB/100 m \xD7 ").concat(W(rl), " m / 100 = ").concat(W(rise), " dB")), S('Total splitter loss, both stages', 'dB', sp, ["Floor: 10 log(".concat(n1, ") + 0.5 = ").concat(W(s1), " dB"), "Antenna: 10 log(".concat(n2, ") + 0.5 = ").concat(W(s2), " dB"), "Total = ".concat(W(sp), " dB")]), S('Power at the antenna port', 'dBm', pa, "P_{ant} = P_{src} \u2212 riser \u2212 splitters = ".concat(W(ps), " \u2212 ").concat(W(rise), " \u2212 ").concat(W(sp), " = ").concat(W(pa), " dBm (horizontal cable and connectors ignored)")), S('EIRP', 'dBm', eirp, "EIRP = P_{ant} + G_{ant} = ".concat(W(pa), " + ").concat(W(ga), " = ").concat(W(eirp), " dBm")), S('Free-space distance at which the signal falls to the threshold', 'm', d, ["Allowed path loss = ".concat(W(eirp), " \u2212 (").concat(W(th), ") = ").concat(W(eirp - th), " dB"), "20 log(d_{km}) = ".concat(W(eirp - th), " \u2212 20 log(").concat(W(f), ") \u2212 32.45 = ").concat(W(eirp - th - 20 * lg(f) - 32.45)), "d = ".concat(W(d), " m. Walls and furniture make the real distance shorter.")])]
      };
    }
  }, {
    id: 'LD2',
    sim: 'mw',
    title: 'Choosing a dish for a microwave hop',
    intro: 'A hop between two sites needs a stated fade margin. Find the path loss, the gain each dish must have, the dish size that gives that gain, and the multipath outage you can expect.',
    gen: function gen(R, P) {
      var W = DEP.W;
      var f, d, pt, lf, s, fm, fs, g, lam, D;
      for (var t = 0; t < 60; t++) {
        f = P([11, 18, 23, 38]);
        d = P([5, 8, 10, 12, 15]);
        pt = P([20, 24, 27, 30]);
        lf = P([0.5, 1, 1.5]);
        s = P([-80, -85, -90]);
        fm = P([30, 35, 40]);
        fs = 92.45 + 20 * lg(f) + 20 * lg(d);
        g = (fm + s - pt + 2 * lf + fs) / 2;
        lam = .299792458 / f;
        D = lam / Math.PI * Math.sqrt(undb(g) / .6);
        if (D >= .2 && D <= 1.8) break;
      }
      var u = 6e-7 * 1 * .5 * f * d * d * d * undb(-fm) * YEAR;
      return {
        given: [['Frequency f', f, 'GHz'], ['Path length d', d, 'km'], ['Transmit power P_{tx}', pt, 'dBm'], ['Feeder loss at each end', lf, 'dB'], ['Receiver threshold S_{rx}', s, 'dBm'], ['Fade margin wanted', fm, 'dB'], ['Two identical dishes, efficiency', '0.6', ''], ['Terrain / climate factors A, B', '1 (average) / 0.5 (hot, humid)', '']],
        steps: [S('Free-space path loss', 'dB', fs, "FSPL = 92.45 + 20 log(".concat(W(f), ") + 20 log(").concat(W(d), ") = ").concat(W(fs), " dB")), S('Gain each dish must have', 'dBi', g, ["RSL = P_{tx} \u2212 2L_{f} + 2G \u2212 FSPL, and FM = RSL \u2212 S_{rx}", "G = (FM + S_{rx} \u2212 P_{tx} + 2L_{f} + FSPL)/2 = (".concat(W(fm), " + (").concat(W(s), ") \u2212 ").concat(W(pt), " + ").concat(W(2 * lf), " + ").concat(W(fs), ")/2 = ").concat(W(g), " dBi")]), S('Dish diameter that gives this gain', 'm', D, ["\u03BB = c/f = 0.2998/".concat(W(f), " = ").concat(W(lam), " m"), "G = 10 log(0.6 (\u03C0D/\u03BB)\xB2), so D = (\u03BB/\u03C0) \u221A(10^{G/10}/0.6) = (".concat(W(lam), "/\u03C0) \xD7 \u221A(").concat(W(undb(g)), "/0.6) = ").concat(W(D), " m"), 'Round up to the next standard dish size in practice.']), S('Multipath outage with that margin', 's/year', u, ["U = 6\xD710^{\u22127} \xB7 A \xB7 B \xB7 f \xB7 d\xB3 \xB7 10^{\u2212FM/10} = 6\xD710^{\u22127} \xD7 1 \xD7 0.5 \xD7 ".concat(W(f), " \xD7 ").concat(W(d), "\xB3 \xD7 10^{\u2212").concat(W(fm), "/10} = ").concat(W(6e-7 * .5 * f * d * d * d * undb(-fm))), "Seconds per year = U \xD7 31 557 600 = ".concat(W(u), " s")])]
      };
    }
  }, {
    id: 'LD3',
    sim: 'dt',
    title: 'Cell radius from an RSRP target',
    intro: 'A planner needs the reference signal received power at the edge of a cell to stay above a target. Work from the transmit power per resource element to the largest cell radius, then see how strong the signal is half way out.',
    gen: function gen(R, P) {
      var W = DEP.W,
        pt = P([40, 43, 46]),
        nrb = P([25, 50, 75, 100]),
        ga = P([15, 17, 18]),
        lc = P([1, 2, 3]),
        m = P([6, 8, 10]),
        ed = P([-100, -105, -110]);
      var pre = pt - dB(12 * nrb),
        pl = pre + ga - lc - ed - m,
        r = Math.pow(10, (pl - 128.1) / 37.6),
        half = pre + ga - lc - (128.1 + 37.6 * lg(r / 2));
      return {
        given: [['Carrier power', pt, 'dBm'], ['Resource blocks N_{RB}', nrb, ''], ['Antenna gain', ga, 'dBi'], ['Cable loss', lc, 'dB'], ['Shadow-fading margin', m, 'dB'], ['RSRP wanted at the cell edge', ed, 'dBm'], ['Path loss model (2 GHz, 15 m above roofs)', '128.1 + 37.6 log(R), R in km', '']],
        steps: [S('Power per resource element', 'dBm', pre, "P_{RE} = P \u2212 10 log(12 N_{RB}) = ".concat(W(pt), " \u2212 10 log(").concat(W(12 * nrb), ") = ").concat(W(pre), " dBm")), S('Largest path loss that still meets the target', 'dB', pl, "PL_{max} = P_{RE} + G \u2212 L_{cable} \u2212 RSRP_{edge} \u2212 margin = ".concat(W(pre), " + ").concat(W(ga), " \u2212 ").concat(W(lc), " \u2212 (").concat(W(ed), ") \u2212 ").concat(W(m), " = ").concat(W(pl), " dB")), S('Cell radius', 'km', r, "37.6 log(R) = ".concat(W(pl), " \u2212 128.1, so R = 10^{(").concat(W(pl), " \u2212 128.1)/37.6} = ").concat(W(r), " km")), S('Median RSRP half way to the edge', 'dBm', half, ["PL(R/2) = 128.1 + 37.6 log(".concat(W(r / 2), ") = ").concat(W(128.1 + 37.6 * lg(r / 2)), " dB"), "RSRP = ".concat(W(pre), " + ").concat(W(ga), " \u2212 ").concat(W(lc), " \u2212 ").concat(W(128.1 + 37.6 * lg(r / 2)), " = ").concat(W(half), " dBm (no shadow fading)")])]
      };
    }
  }, {
    id: 'LD4',
    sim: 'fo',
    title: 'How far can the fibre run?',
    intro: 'A link has fixed losses at its connectors and splices and a loss that grows with length. Find the longest span, then see how much shorter it gets when a splitter is added.',
    gen: function gen(R, P) {
      var W = DEP.W,
        pt = P([0, 3, 5]),
        s = P([-24, -28, -30]),
        al = P([0.35, 0.22]),
        nc = P([2, 4]),
        ns = P([2, 4, 6]),
        m = 3,
        n = P([4, 8, 16]);
      var fx = nc * .5 + ns * .1,
        av = pt - s - m - fx,
        L1 = av / al,
        sp = dB(n) + .35 * Math.log2(n) + .2,
        L2 = (av - sp) / al;
      return {
        given: [['Transmit power', pt, 'dBm'], ['Receiver sensitivity', s, 'dBm'], ['Fibre attenuation', al, 'dB/km'], ['Connectors', nc + ' at 0.5 dB', ''], ['Splices', ns + ' at 0.1 dB', ''], ['Design margin', m, 'dB'], ['Splitter to be added', '1:' + n, '']],
        steps: [S('Fixed losses (connectors and splices)', 'dB', fx, "".concat(nc, " \xD7 0.5 + ").concat(ns, " \xD7 0.1 = ").concat(W(fx), " dB")), S('Loss the fibre itself may have', 'dB', av, "P_{tx} \u2212 S_{rx} \u2212 margin \u2212 fixed = ".concat(W(pt), " \u2212 (").concat(W(s), ") \u2212 ").concat(W(m), " \u2212 ").concat(W(fx), " = ").concat(W(av), " dB")), S('Longest span without the splitter', 'km', L1, "L = ".concat(W(av), " / ").concat(W(al), " = ").concat(W(L1), " km")), S('Loss of the 1:' + n + ' splitter', 'dB', sp, "10 log(".concat(n, ") + 0.35 log\u2082(").concat(n, ") + 0.2 = ").concat(W(sp), " dB")), S('Longest span with the splitter', 'km', L2, "L = (".concat(W(av), " \u2212 ").concat(W(sp), ") / ").concat(W(al), " = ").concat(W(L2), " km"))]
      };
    }
  }, {
    id: 'LD5',
    sim: 'tna',
    title: 'A latency budget for a 5G service',
    intro: 'A service must meet a round-trip time to its server. Work out the radio delay for the chosen numerology, how much of the one-way budget it uses, and how long the fibre route may be.',
    gen: function gen(R, P) {
      var W = DEP.W,
        scs = P([15, 30, 60, 120]),
        pr = P([1, 1.5]),
        bl = P([0, 0.1]),
        fx = P([1, 1.5, 2]),
        sv = P([0.5, 1]),
        tg = P([20, 25, 30]);
      var slot = 1 / (scs / 15),
        air = 1.5 * slot + pr + bl * 8 * slot,
        one = (tg - sv) / 2,
        L = (one - air - fx) / .005,
        sh = air / one * 100;
      return {
        given: [['Subcarrier spacing', scs, 'kHz'], ['Processing time', pr, 'ms'], ['Block error rate', bl, ''], ['Fixed delays (RAN, core, gateways)', fx, 'ms'], ['Server response time', sv, 'ms'], ['Round-trip time allowed', tg, 'ms'], ['Fibre', '5 µs per km', '']],
        steps: [S('Slot length', 'ms', slot, "T_{slot} = 1 ms / (".concat(W(scs), "/15) = ").concat(W(slot), " ms")), S('Radio interface delay, one way', 'ms', air, "t_{air} = 1.5 T_{slot} + t_{proc} + BLER \xD7 8 T_{slot} = 1.5 \xD7 ".concat(W(slot), " + ").concat(W(pr), " + ").concat(W(bl), " \xD7 8 \xD7 ").concat(W(slot), " = ").concat(W(air), " ms")), S('One-way delay allowed', 'ms', one, "(RTT \u2212 t_{server}) / 2 = (".concat(W(tg), " \u2212 ").concat(W(sv), ") / 2 = ").concat(W(one), " ms")), S('Share of the one-way budget used by the radio', '%', sh, "".concat(W(air), " / ").concat(W(one), " \xD7 100 = ").concat(W(sh), " %")), S('Longest fibre route', 'km', L, ["Fibre delay allowed = ".concat(W(one), " \u2212 ").concat(W(air), " \u2212 ").concat(W(fx), " = ").concat(W(one - air - fx), " ms"), "Route = ".concat(W(one - air - fx), " ms / 0.005 ms per km = ").concat(W(L), " km")])]
      };
    }
  }, {
    id: 'LD6',
    sim: 'bh',
    title: 'Sizing a microwave ring',
    intro: 'Four sites hang on a ring of five links that closes on the core. Size the ring for its worst single failure and check what the hop outage does to a chain of unprotected hops.',
    gen: function gen(R, P) {
      var W = DEP.W,
        d = [P([20, 40, 60, 80]), P([20, 40, 60, 80]), P([20, 40, 60, 80]), P([20, 40, 60, 80])],
        cap = P([200, 250, 300]),
        f = P([15, 18, 23]),
        dk = P([5, 8, 10]),
        fm = P([28, 32, 36]);
      var tot = d[0] + d[1] + d[2] + d[3],
        busy = Math.max(d[0] + d[1], d[2] + d[3]),
        ut = tot / cap * 100,
        u = 6e-7 * 1 * .5 * f * dk * dk * dk * undb(-fm),
        us = u * YEAR;
      return {
        given: [['Site demands S1, S2, S3, S4', d.join(', '), 'Mbit/s'], ['Ring', 'core, S1, S2, S3, S4, core (5 links)', ''], ['Healthy routing', 'S1, S2 via the link next to S1; S3, S4 via the link next to S4', ''], ['Capacity of every ring link', cap, 'Mbit/s'], ['Hop frequency / length / fade margin', f + ' GHz / ' + dk + ' km / ' + fm + ' dB', ''], ['Terrain / climate factors A, B', '1 / 0.5', '']],
        steps: [S('Total demand', 'Mbit/s', tot, "".concat(d.join(' + '), " = ").concat(W(tot), " Mbit/s"), {
          x: 1
        }), S('Load on the busiest link when the ring is healthy', 'Mbit/s', busy, "Link next to S1 carries S1 + S2 = ".concat(W(d[0] + d[1]), "; link next to S4 carries S3 + S4 = ").concat(W(d[2] + d[3]), ". The larger is ").concat(W(busy), " Mbit/s"), {
          x: 1
        }), S('Load on the link next to the core after its neighbour fails', 'Mbit/s', tot, 'When the link on one side of the core is cut, the link on the other side must carry all of the traffic: the total.', {
          x: 1
        }), S('Utilisation of that link, with the capacity given', '%', ut, "".concat(W(tot), " / ").concat(W(cap), " \xD7 100 = ").concat(W(ut), " %. Above 100 % the link drops traffic, so the ring is too small for this failure.")), S('Multipath outage of one hop', 's/year', us, ["U = 6\xD710^{\u22127} \xB7 A \xB7 B \xB7 f \xB7 d\xB3 \xB7 10^{\u2212FM/10} = ".concat(W(u)), "\xD7 31 557 600 s per year = ".concat(W(us), " s")]), S('Outage of three such hops in series', 's/year', 3 * us, "Hops in series add: 3 \xD7 ".concat(W(us), " = ").concat(W(3 * us), " s per year"))]
      };
    }
  }, {
    id: 'LD7',
    sim: 'dc',
    title: 'Sizing a leaf-spine fabric',
    intro: 'A data hall uses identical leaf switches, each with server ports and uplinks to a set of spines. Count the servers, find the oversubscription and bisection bandwidth, and see how many uplinks a stricter target needs.',
    gen: function gen(R, P) {
      var W = DEP.W,
        nl = P([8, 12, 16, 24]),
        ns = P([24, 32, 40, 48]),
        rs = P([10, 25]),
        nu = P([4, 6, 8]),
        tg = P([2, 3, 4]);
      var sv = nl * ns,
        ov = ns * rs / (nu * 100),
        bis = nl / 2 * Math.min(ns * rs, nu * 100) / 1000,
        need = Math.ceil(ns * rs / (tg * 100));
      return {
        given: [['Leaf switches', nl, ''], ['Server ports per leaf', ns + ' at ' + rs + ' Gbit/s', ''], ['Uplinks per leaf', nu + ' at 100 Gbit/s', ''], ['Target oversubscription', 'at most ' + tg + ' : 1', '']],
        steps: [S('Servers in the fabric', '', sv, "".concat(W(nl), " \xD7 ").concat(W(ns), " = ").concat(W(sv)), {
          x: 1
        }), S('Oversubscription ratio of a leaf (to 1)', '', ov, "(".concat(W(ns), " \xD7 ").concat(W(rs), ") / (").concat(W(nu), " \xD7 100) = ").concat(W(ns * rs), " / ").concat(W(nu * 100), " = ").concat(W(ov), " : 1")), S('Bisection bandwidth', 'Tbit/s', bis, "(N_{leaf}/2) \xD7 min(server bandwidth, uplink bandwidth) = ".concat(W(nl / 2), " \xD7 ").concat(W(Math.min(ns * rs, nu * 100)), " Gbit/s = ").concat(W(bis), " Tbit/s")), S('Uplinks per leaf needed for the target', '', need, "".concat(W(ns * rs), " Gbit/s / (").concat(W(tg), " \xD7 100 Gbit/s) = ").concat(W(ns * rs / (tg * 100)), ", rounded up to ").concat(W(need)), {
          x: 1
        }), S('Ports used on each spine', '', nl, 'Each spine has one link to every leaf, so it uses one port per leaf.', {
          x: 1
        })]
      };
    }
  }, {
    id: 'LD8',
    sim: 'tv',
    title: 'Timing of a digital TV network',
    intro: 'A broadcaster chooses a channel width, FFT size and guard interval for a single-frequency network. Work from the sample period to the carrier spacing and the largest distance between transmitters.',
    gen: function gen(R, P) {
      var W = DEP.W,
        b = P([6, 7, 8]),
        fft = P([['8K', 8192], ['16K', 16384], ['32K', 32768]]),
        gi = P([['1/32', 1 / 32], ['1/16', 1 / 16], ['1/8', 1 / 8], ['1/4', 1 / 4]]);
      var T = 7 / (8 * b),
        tu = fft[1] * T,
        df = 1e6 / tu,
        tg = tu * gi[1],
        dm = tg * .299792,
        ts = tu + tg;
      return {
        given: [['Channel width B', b, 'MHz'], ['FFT size', fft[0] + ' (' + fft[1] + ' points)', ''], ['Guard interval', gi[0] + ' of the useful symbol', ''], ['Speed of light', '0.299792 km per µs', '']],
        steps: [S('Elementary period T', 'µs', T, "T = 7 / (8B) = 7 / (8 \xD7 ".concat(W(b), ") = ").concat(W(T), " \xB5s")), S('Useful symbol duration T_{u}', 'µs', tu, "T_{u} = N_{FFT} \xD7 T = ".concat(W(fft[1]), " \xD7 ").concat(W(T), " = ").concat(W(tu), " \xB5s")), S('Carrier spacing', 'Hz', df, "\u0394f = 1 / T_{u} = 10^{6} / ".concat(W(tu), " = ").concat(W(df), " Hz")), S('Guard interval', 'µs', tg, "T_{g} = T_{u} \xD7 ".concat(gi[0], " = ").concat(W(tu), " \xD7 ").concat(W(gi[1]), " = ").concat(W(tg), " \xB5s")), S('Largest spacing between transmitters in the network', 'km', dm, "d \u2248 c \xD7 T_{g} = 0.299792 \xD7 ".concat(W(tg), " = ").concat(W(dm), " km")), S('Total symbol duration', 'µs', ts, "T_{s} = T_{u} + T_{g} = ".concat(W(tu), " + ").concat(W(tg), " = ").concat(W(ts), " \xB5s"))]
      };
    }
  }, {
    id: 'LD9',
    sim: 'sa',
    title: 'Seeing a weak signal on a spectrum analyser',
    intro: 'A weak signal sits close to the displayed noise floor. Find the floor at the starting setting, the widest resolution bandwidth that shows the signal 10 dB clear, how slowly the sweep must then run, and what lowering the attenuation buys.',
    gen: function gen(R, P) {
      var W = DEP.W,
        nf = P([20, 24, 28]),
        at = P([10, 20, 30]),
        r0 = P([10000, 30000]),
        rs = P([300, 1000, 3000]),
        sp = P([200e3, 500e3, 1e6]);
      var base = -174 + nf + at - 2.51,
        dn = function dn(r) {
          return base + dB(1.0645 * r);
        },
        ps = Math.round(dn(rs) + 10),
        d0 = dn(r0),
        s0 = ps - d0,
        rmax = undb(ps - 10 - base) / 1.0645,
        t = 2.5 * sp / (rmax * rmax),
        r2 = rmax * 10,
        t2 = 2.5 * sp / (r2 * r2);
      return {
        given: [['Noise figure of the analyser', nf, 'dB'], ['Input attenuation', at, 'dB'], ['Starting RBW', r0, 'Hz'], ['Signal level', ps, 'dBm'], ['Span', sp, 'Hz'], ['Display needs', 'signal 10 dB above the noise floor', ''], ['Sweep time', 't = 2.5 × span / (RBW × VBW), VBW = RBW', '']],
        steps: [S('Displayed noise level at the starting RBW', 'dBm', d0, "DANL = \u2212174 + 10 log(1.0645 \xD7 ".concat(W(r0), ") + ").concat(W(nf), " + ").concat(W(at), " \u2212 2.51 = ").concat(W(d0), " dBm")), S('Signal above the noise floor at the starting RBW', 'dB', s0, "".concat(W(ps), " \u2212 (").concat(W(d0), ") = ").concat(W(s0), " dB. Not enough: the display needs 10 dB.")), S('Widest RBW that gives 10 dB', 'Hz', rmax, ["The floor must be at most ".concat(W(ps - 10), " dBm"), "10 log(1.0645 \xD7 RBW) = ".concat(W(ps - 10), " \u2212 (").concat(W(base), ") = ").concat(W(ps - 10 - base)), "RBW = 10^{".concat(W(ps - 10 - base), "/10} / 1.0645 = ").concat(W(rmax), " Hz")]), S('Shortest sweep time at that RBW', 's', t, "t = 2.5 \xD7 ".concat(W(sp), " / (").concat(W(rmax), ")\xB2 = ").concat(W(t), " s")), S('Sweep time after lowering the attenuation by 10 dB and widening the RBW ten times', 's', t2, ["The floor falls 10 dB, so the RBW can be ten times wider: ".concat(W(r2), " Hz"), "t = 2.5 \xD7 ".concat(W(sp), " / (").concat(W(r2), ")\xB2 = ").concat(W(t2), " s, a hundred times shorter."), 'The price: the signal reaches the mixer 10 dB stronger, so internal distortion rises. Check it as in the distortion challenge.'])]
      };
    }
  }, {
    id: 'SD1',
    sim: 'sat',
    title: 'Downlink margin from a geostationary satellite',
    intro: 'A ground terminal receives a carrier from a geostationary satellite. Work from the geometry to the loss, the carrier-to-noise-density ratio and the margin over what the modem needs.',
    gen: function gen(R, P) {
      var W = DEP.W,
        f = P([12, 20, 30]),
        e = P([15, 25, 35, 45]),
        eirp = P([45, 50, 55]),
        gt = P([15, 20, 25]),
        lo = P([0.5, 1, 1.5]),
        rs = P([5, 10, 20, 36]),
        rq = P([4, 13]);
      var Re = 6371,
        h = 35786,
        er = e * Math.PI / 180,
        d = Math.sqrt(Math.pow(Re + h, 2) - Math.pow(Re * Math.cos(er), 2)) - Re * Math.sin(er),
        fs = 92.45 + 20 * lg(f) + 20 * lg(d),
        cn = eirp - fs - lo + gt + 228.6,
        es = cn - dB(rs * 1e6),
        mg = es - rq;
      return {
        given: [['Frequency f', f, 'GHz'], ['Elevation angle E', e, '°'], ['Satellite EIRP', eirp, 'dBW'], ['Terminal G/T', gt, 'dB/K'], ['Other losses', lo, 'dB'], ['Symbol rate R_{s}', rs, 'Msymbol/s'], ['Modem needs E_{s}/N_{0}', rq, 'dB'], ['Constants', 'R_{e} = 6371 km, h = 35 786 km, k = −228.6 dBW/K/Hz', '']],
        steps: [S('Slant range', 'km', d, "d = \u221A((R_{e} + h)\xB2 \u2212 (R_{e} cos E)\xB2) \u2212 R_{e} sin E = \u221A(".concat(W(Re + h), "\xB2 \u2212 (").concat(W(Re * Math.cos(er)), ")\xB2) \u2212 ").concat(W(Re * Math.sin(er)), " = ").concat(W(d), " km")), S('Free-space path loss', 'dB', fs, "FSPL = 92.45 + 20 log(".concat(W(f), ") + 20 log(").concat(W(d), ") = ").concat(W(fs), " dB")), S('Carrier to noise density, C/N_{0}', 'dB-Hz', cn, "C/N_{0} = EIRP \u2212 FSPL \u2212 losses + G/T \u2212 k = ".concat(W(eirp), " \u2212 ").concat(W(fs), " \u2212 ").concat(W(lo), " + ").concat(W(gt), " + 228.6 = ").concat(W(cn), " dB-Hz")), S('Energy per symbol to noise density, E_{s}/N_{0}', 'dB', es, "E_{s}/N_{0} = C/N_{0} \u2212 10 log(R_{s}) = ".concat(W(cn), " \u2212 10 log(").concat(W(rs * 1e6), ") = ").concat(W(es), " dB")), S('Margin over the modem requirement', 'dB', mg, "".concat(W(es), " \u2212 ").concat(W(rq), " = ").concat(W(mg), " dB").concat(mg < 0 ? '. Negative: the link does not close in clear sky.' : ''))]
      };
    }
  }, {
    id: 'SD2',
    sim: 'tel',
    title: 'Dimensioning a trunk group',
    intro: 'A switch carries calls on a group of circuits and may lose a small share of them. Find the offered traffic, the smallest group that meets the blocking target, and how well the circuits are used.',
    gen: function gen(R, P) {
      var W = DEP.W,
        la = P([300, 450, 600, 900, 1200]),
        h = P([90, 120, 180]),
        gos = P([1, 2, 5]);
      var A = la * h / 3600;
      var N = 1;
      while (erlB(N, A) * 100 > gos && N < 400) N++;
      var B = erlB(N, A),
        B1 = erlB(N - 1, A),
        car = A * (1 - B),
        ut = car / N * 100;
      return {
        given: [['Call attempts in the busy hour', la, ''], ['Mean holding time', h, 's'], ['Blocking allowed', gos, '%'], ['Model', 'Erlang B, blocked calls cleared', '']],
        steps: [S('Offered traffic A', 'erlang', A, "A = \u03BB h / 3600 = ".concat(W(la), " \xD7 ").concat(W(h), " / 3600 = ").concat(W(A), " E")), S('Smallest number of circuits N', '', N, ["Increase N until B(N, A) \u2264 ".concat(gos, " %, using B(0) = 1 and B(n) = A B(n\u22121) / (n + A B(n\u22121))"), "B(".concat(N - 1, ") = ").concat(W(B1 * 100), " % is too high; B(").concat(N, ") = ").concat(W(B * 100), " % meets the target")], {
          x: 1
        }), S('Blocking with that many circuits', '%', B * 100, "B(".concat(N, ", ").concat(W(A), ") = ").concat(W(B * 100), " %")), S('Carried traffic', 'erlang', car, "A (1 \u2212 B) = ".concat(W(A), " \xD7 (1 \u2212 ").concat(W(B), ") = ").concat(W(car), " E")), S('Utilisation of each circuit', '%', ut, "".concat(W(car), " / ").concat(N, " \xD7 100 = ").concat(W(ut), " %. Larger groups reach higher utilisation at the same blocking."))]
      };
    }
  }, {
    id: 'SD3',
    sim: 'rad',
    title: 'Choosing the pulse rate of a radar',
    intro: 'A pulsed radar must cover a stated range without ambiguity. Find the highest pulse repetition frequency that allows it, the range resolution, and what that choice does to the speeds that can be measured.',
    gen: function gen(R, P) {
      var W = DEP.W,
        f = P([3, 5.6, 9.4]),
        rq = P([60, 90, 120, 150]),
        tau = P([0.5, 1, 2]),
        v = P([100, 200, 300]),
        c = 299792458;
      var prf = c / (2 * rq * 1000),
        dr = c * tau * 1e-6 / 2,
        lam = c / (f * 1e9),
        vu = lam * prf / 4,
        fd = 2 * v / lam;
      return {
        given: [['Frequency f', f, 'GHz'], ['Range to cover without ambiguity', rq, 'km'], ['Pulse width τ', tau, 'µs'], ['Target speed (radial)', v, 'm/s'], ['Speed of light', '299 792 458 m/s', '']],
        steps: [S('Highest PRF with no range ambiguity', 'Hz', prf, "R_{u} = c / (2 PRF), so PRF = c / (2 R_{u}) = 299 792 458 / (2 \xD7 ".concat(W(rq * 1000), ") = ").concat(W(prf), " Hz")), S('Range resolution', 'm', dr, "\u0394R = c \u03C4 / 2 = 299 792 458 \xD7 ".concat(W(tau), "\xD710^{\u22126} / 2 = ").concat(W(dr), " m")), S('Wavelength', 'm', lam, "\u03BB = c / f = 299 792 458 / (".concat(W(f), "\xD710^{9}) = ").concat(W(lam), " m")), S('Highest unambiguous speed at that PRF', 'm/s', vu, "v_{u} = \u03BB \xB7 PRF / 4 = ".concat(W(lam), " \xD7 ").concat(W(prf), " / 4 = ").concat(W(vu), " m/s")), S('Doppler shift of the target', 'Hz', fd, ["f_{d} = 2v/\u03BB = 2 \xD7 ".concat(W(v), " / ").concat(W(lam), " = ").concat(W(fd), " Hz"), fd > prf / 2 ? "This is more than half the PRF (".concat(W(prf / 2), " Hz), so the speed is aliased: the radar cannot measure it at this PRF.") : "This is within half the PRF, so the speed is measured correctly."])]
      };
    }
  }, {
    id: 'SD4',
    sim: 'wl',
    title: 'Range of a LoRa sensor',
    intro: 'A battery sensor sends to a gateway on the 868 MHz band. Choose the spreading factor, find the receiver sensitivity and the largest path loss, then turn that into a range and a data rate.',
    gen: function gen(R, P) {
      var W = DEP.W,
        sf = P([7, 8, 9, 10, 11, 12]),
        pt = P([10, 14]),
        gt = P([0, 2]),
        gr = P([0, 2]),
        l = P([0, 1]),
        m = P([6, 10]),
        n = P([2.7, 3, 3.5]);
      var snr = -7.5 - 2.5 * (sf - 7),
        sn = -174 + dB(125000) + 6 + snr,
        pl = pt + gt + gr - l - sn - m,
        p1 = 20 * lg(868) - 27.55,
        d = Math.pow(10, (pl - p1) / (10 * n)),
        ts = Math.pow(2, sf) / 125,
        rb = sf * 125000 / Math.pow(2, sf) * .8;
      return {
        given: [['Spreading factor', sf, ''], ['Bandwidth', '125 kHz', ''], ['Receiver noise figure', '6 dB', ''], ['Required SNR (SF7 −7.5 dB, 2.5 dB lower per step)', snr, 'dB'], ['Transmit power / gains', pt + ' dBm / ' + gt + ' dBi, ' + gr + ' dBi', ''], ['Cable loss / fade margin', l + ' dB / ' + m + ' dB', ''], ['Path-loss exponent n', n, ''], ['Frequency', '868 MHz', ''], ['Coding rate', '4/5', '']],
        steps: [S('Receiver sensitivity', 'dBm', sn, "S = \u2212174 + 10 log(125000) + 6 + (".concat(W(snr), ") = ").concat(W(sn), " dBm")), S('Largest path loss', 'dB', pl, "PL_{max} = P_{tx} + G_{tx} + G_{rx} \u2212 L \u2212 S \u2212 M = ".concat(W(pt), " + ").concat(W(gt), " + ").concat(W(gr), " \u2212 ").concat(W(l), " \u2212 (").concat(W(sn), ") \u2212 ").concat(W(m), " = ").concat(W(pl), " dB")), S('Range', 'm', d, ["PL(1 m) = 20 log(868) \u2212 27.55 = ".concat(W(p1), " dB"), "d = 10^{(PL_{max} \u2212 PL(1 m)) / (10 n)} = 10^{(".concat(W(pl), " \u2212 ").concat(W(p1), ") / ").concat(W(10 * n), "} = ").concat(W(d), " m")]), S('Symbol time', 'ms', ts, "T_{sym} = 2^{SF} / BW = 2^{".concat(sf, "} / 125 kHz = ").concat(W(ts), " ms")), S('Bit rate', 'b/s', rb, "R_{b} = SF \xD7 (BW / 2^{SF}) \xD7 4/5 = ".concat(sf, " \xD7 (125000 / ").concat(W(Math.pow(2, sf)), ") \xD7 0.8 = ").concat(W(rb), " b/s"))]
      };
    }
  }, {
    id: 'SD5',
    sim: 'mimo',
    title: 'Designing a linear antenna array',
    intro: 'A base station uses a line of equally spaced elements. Find the gain and beamwidth, the phase step needed to steer the beam, the first null, and the widest spacing that avoids grating lobes at that angle.',
    gen: function gen(R, P) {
      var W = DEP.W,
        n = P([4, 6, 8, 12, 16]),
        th = P([10, 20, 30, 40]),
        dl = .5,
        s = Math.sin(th * Math.PI / 180),
        g = dB(n),
        bw = .886 / (n * dl) * 180 / Math.PI,
        ph = 360 * dl * s,
        nl = Math.asin(1 / (n * dl)) * 180 / Math.PI,
        bws = bw / Math.cos(th * Math.PI / 180),
        dmax = 1 / (1 + s);
      return {
        given: [['Elements N', n, ''], ['Spacing d/λ', dl, ''], ['Steering angle from broadside', th, '°'], ['Weights', 'all equal', '']],
        steps: [S('Array gain over one element', 'dB', g, "G = 10 log(N) = 10 log(".concat(n, ") = ").concat(W(g), " dB")), S('Half-power beamwidth at broadside', '°', bw, "HPBW = 0.886 / (N d/\u03BB) rad = 0.886 / (".concat(n, " \xD7 ").concat(dl, ") = ").concat(W(.886 / (n * dl)), " rad = ").concat(W(bw), "\xB0")), S('Phase step between neighbouring elements', '°', ph, "\u03C8 = 360\xB0 \xD7 (d/\u03BB) \xD7 sin \u03B8\u2080 = 360 \xD7 ".concat(dl, " \xD7 sin(").concat(th, "\xB0) = ").concat(W(ph), "\xB0")), S('First null from broadside', '°', nl, "sin \u03B8 = 1 / (N d/\u03BB) = 1 / (".concat(n, " \xD7 ").concat(dl, ") = ").concat(W(1 / (n * dl)), ", so \u03B8 = ").concat(W(nl), "\xB0")), S('Half-power beamwidth when steered to this angle', '°', bws, "HPBW / cos \u03B8\u2080 = ".concat(W(bw), " / cos(").concat(th, "\xB0) = ").concat(W(bws), "\xB0")), S('Largest spacing without grating lobes at this angle', 'λ', dmax, "d/\u03BB < 1 / (1 + |sin \u03B8\u2080|) = 1 / (1 + ".concat(W(s), ") = ").concat(W(dmax), ". Half-wavelength spacing is always safe."))]
      };
    }
  }, {
    id: 'SD6',
    sim: 'ip',
    title: 'Link costs and failover time in an IP network',
    intro: 'A router pair is joined by two links in series. Work out the OSPF costs with a given reference bandwidth, then budget the time the network needs to recover from a failure and find the detection timer that meets a target.',
    gen: function gen(R, P) {
      var W = DEP.W,
        a = P([1000, 10000, 40000]),
        b = P([1000, 10000]),
        iv = P([50, 100, 300]),
        fl = P([10, 20, 40]),
        spf = P([50, 100, 200]),
        fib = P([50, 100, 200]),
        tg = P([600, 800, 1000]),
        mu = 3,
        ref = 100000;
      var ca = Math.max(1, Math.floor(ref / a)),
        cb = Math.max(1, Math.floor(ref / b)),
        det = iv * mu,
        tot = det + fl + spf + fib,
        sh = det / tot * 100,
        mx = (tg - fl - spf - fib) / mu;
      return {
        given: [['OSPF reference bandwidth', ref, 'Mb/s'], ['Link speeds, link 1 / link 2', a + ' / ' + b, 'Mb/s'], ['BFD interval / multiplier', iv + ' ms / ' + mu, ''], ['Flooding / SPF / FIB update', fl + ' / ' + spf + ' / ' + fib, 'ms'], ['Target convergence time', tg, 'ms']],
        steps: [S('Cost of link 1', '', ca, "cost = max(1, \u230A".concat(W(ref), " / ").concat(W(a), "\u230B) = ").concat(W(ca)), {
          x: 1
        }), S('Cost of the two links in series', '', ca + cb, "link 2: max(1, \u230A".concat(W(ref), " / ").concat(W(b), "\u230B) = ").concat(W(cb), ". Path cost = ").concat(W(ca), " + ").concat(W(cb), " = ").concat(W(ca + cb)), {
          x: 1
        }), S('Failure detection time', 'ms', det, "".concat(W(iv), " ms \xD7 ").concat(mu, " = ").concat(W(det), " ms")), S('Convergence time', 'ms', tot, "T_{conv} \u2248 T_{detect} + T_{flood} + T_{SPF} + T_{FIB} = ".concat(W(det), " + ").concat(W(fl), " + ").concat(W(spf), " + ").concat(W(fib), " = ").concat(W(tot), " ms")), S('Share of the convergence time taken by detection', '%', sh, "".concat(W(det), " / ").concat(W(tot), " \xD7 100 = ").concat(W(sh), " %")), S('Largest BFD interval that meets the target', 'ms', mx, "(".concat(W(tg), " \u2212 ").concat(W(fl), " \u2212 ").concat(W(spf), " \u2212 ").concat(W(fib), ") / ").concat(mu, " = ").concat(W(mx), " ms. A shorter interval is faster but risks false failures."))]
      };
    }
  }, {
    id: 'SD7',
    sim: 'opt',
    title: 'Loss budget of a passive optical network',
    intro: 'A PON serves a group of homes from one fibre. Find the splitter loss, the total loss of the distribution network, the margin against the class limit, the longest fibre that keeps the margin at zero, and the average share per customer.',
    gen: function gen(R, P) {
      var W = DEP.W,
        cl = P([['B+', 28], ['C+', 32]]),
        lk = P([5, 10, 15, 20]),
        ns = P([2, 4]),
        n = P([16, 32, 64]),
        m = 3,
        nc = 4;
      var sp = dB(n) + .35 * Math.log2(n) + .2,
        odn = .35 * lk + nc * .5 + ns * .1 + sp,
        mg = cl[1] - odn - m,
        fx = nc * .5 + ns * .1,
        lm = (cl[1] - m - fx - sp) / .35,
        us = 2488 / n;
      return {
        given: [['Class', cl[0] + ' (' + cl[1] + ' dB budget)', ''], ['Fibre length', lk, 'km'], ['Fibre attenuation (1310 nm, worst case)', '0.35 dB/km', ''], ['Connectors / splices', nc + ' at 0.5 dB, ' + ns + ' at 0.1 dB', ''], ['Splitter', '1:' + n, ''], ['Design margin', m, 'dB'], ['Line rate (downstream)', '2488 Mb/s', '']],
        steps: [S('Splitter loss', 'dB', sp, "10 log(".concat(n, ") + 0.35 log\u2082(").concat(n, ") + 0.2 = ").concat(W(sp), " dB")), S('Total loss of the distribution network', 'dB', odn, "0.35 \xD7 ".concat(W(lk), " + ").concat(nc, " \xD7 0.5 + ").concat(ns, " \xD7 0.1 + ").concat(W(sp), " = ").concat(W(odn), " dB")), S('Margin over the class budget', 'dB', mg, "".concat(W(cl[1]), " \u2212 ").concat(W(odn), " \u2212 ").concat(W(m), " = ").concat(W(mg), " dB").concat(mg < 0 ? '. Negative: the budget is exceeded.' : '')), S('Longest fibre that keeps the margin at zero', 'km', lm, "L = (".concat(W(cl[1]), " \u2212 ").concat(W(m), " \u2212 ").concat(W(fx), " \u2212 ").concat(W(sp), ") / 0.35 = ").concat(W(lm), " km")), S('Average rate per customer if all are active', 'Mb/s', us, "2488 / ".concat(n, " = ").concat(W(us), " Mb/s. Most customers get far more at quiet times."))]
      };
    }
  }, {
    id: 'SD8',
    sim: 'hf',
    title: 'Choosing an HF frequency',
    intro: 'An HF circuit must reach a given distance by one hop off the ionosphere. Work from the electron density to the critical frequency, then find the highest usable frequency, the working frequency and the skip distance at that frequency.',
    gen: function gen(R, P) {
      var W = DEP.W,
        nm = P([2e11, 3e11, 5e11, 8e11]),
        h = P([250, 300, 350]),
        D = P([800, 1200, 1600, 2000]);
      var fc = 9 * Math.sqrt(nm) / 1e6,
        th = Math.atan(D / (2 * h)),
        muf = fc / Math.cos(th),
        fot = .85 * muf,
        sk = 2 * h * Math.sqrt(Math.pow(fot / fc, 2) - 1);
      return {
        given: [['Peak electron density', nm, 'electrons/m³'], ['Layer height h′', h, 'km'], ['Ground distance D', D, 'km'], ['Geometry', 'flat earth, one hop (the simulator uses a spherical earth, so its figures differ a little on long hops)', '']],
        steps: [S('Critical frequency', 'MHz', fc, "f_{c} = 9 \u221AN_{max} = 9 \xD7 \u221A(".concat(W(nm), ") = ").concat(W(9 * Math.sqrt(nm)), " Hz = ").concat(W(fc), " MHz")), S('Angle of incidence at the layer', '°', th * 180 / Math.PI, "tan \u03B8_{i} = D / (2h\u2032) = ".concat(W(D), " / (2 \xD7 ").concat(W(h), ") = ").concat(W(D / (2 * h)), ", so \u03B8_{i} = ").concat(W(th * 180 / Math.PI), "\xB0")), S('Maximum usable frequency', 'MHz', muf, "MUF = f_{c} / cos \u03B8_{i} = ".concat(W(fc), " / cos(").concat(W(th * 180 / Math.PI), "\xB0) = ").concat(W(muf), " MHz")), S('Frequency of optimum traffic', 'MHz', fot, "FOT \u2248 0.85 \xD7 MUF = 0.85 \xD7 ".concat(W(muf), " = ").concat(W(fot), " MHz")), S('Skip distance at that frequency', 'km', sk, "D_{skip} = 2h\u2032 \u221A((f/f_{c})\xB2 \u2212 1) = 2 \xD7 ".concat(W(h), " \xD7 \u221A((").concat(W(fot), "/").concat(W(fc), ")\xB2 \u2212 1) = ").concat(W(sk), " km. The path of ").concat(W(D), " km is beyond it, so the signal arrives."))]
      };
    }
  }, {
    id: 'SD9',
    sim: 'vhf',
    title: 'Range of a VHF radio link',
    intro: 'A base station talks to a handheld radio. Work out the radiated power, the largest path loss the link can tolerate, the range that allows, the radio horizon, and which of the two limits the service.',
    gen: function gen(R, P) {
      var W = DEP.W,
        f = P([150, 450]),
        h1 = P([30, 50, 100]),
        h2 = 1.5,
        pt = P([27, 30, 33]),
        gtx = P([0, 3]),
        lf = P([0, 1, 2]),
        grx = P([6, 9]),
        s = P([-100, -105, -110]),
        m = 10,
        cl = P([15, 20, 25]);
      var eirp = pt + gtx - lf,
        lm = eirp + grx - s - m - cl,
        dfs = Math.pow(10, (lm - 20 * lg(f) - 32.44) / 20),
        dh = 4.12 * (Math.sqrt(h1) + Math.sqrt(h2)),
        sv = Math.min(dfs, dh);
      return {
        given: [['Frequency f', f, 'MHz'], ['Base antenna height h₁', h1, 'm'], ['Handheld antenna height h₂', h2, 'm'], ['Handheld transmit power / gain / feeder loss', pt + ' dBm / ' + gtx + ' dBi / ' + lf + ' dB', ''], ['Base antenna gain G_{rx}', grx, 'dBi'], ['Base receiver sensitivity', s, 'dBm'], ['Fade margin / clutter loss', m + ' dB / ' + cl + ' dB', '']],
        steps: [S('EIRP of the handheld', 'dBm', eirp, "EIRP = P_{tx} + G_{tx} \u2212 L_{feeder} = ".concat(W(pt), " + ").concat(W(gtx), " \u2212 ").concat(W(lf), " = ").concat(W(eirp), " dBm")), S('Largest path loss', 'dB', lm, "L_{max} = EIRP + G_{rx} \u2212 S_{rx} \u2212 M \u2212 L_{clutter} = ".concat(W(eirp), " + ").concat(W(grx), " \u2212 (").concat(W(s), ") \u2212 ").concat(W(m), " \u2212 ").concat(W(cl), " = ").concat(W(lm), " dB")), S('Range from the link budget (free space)', 'km', dfs, "20 log(d) = ".concat(W(lm), " \u2212 20 log(").concat(W(f), ") \u2212 32.44 = ").concat(W(lm - 20 * lg(f) - 32.44), ", so d = ").concat(W(dfs), " km")), S('Radio horizon', 'km', dh, "d_{h} = 4.12 (\u221Ah\u2081 + \u221Ah\u2082) = 4.12 \xD7 (\u221A".concat(W(h1), " + \u221A").concat(W(h2), ") = ").concat(W(dh), " km")), S('Service range', 'km', sv, "The smaller of ".concat(W(dfs), " and ").concat(W(dh), ": ").concat(W(sv), " km. ").concat(dfs < dh ? 'The link budget is the limit.' : 'The horizon is the limit.'))]
      };
    }
  }, {
    id: 'SD10',
    sim: 'emc',
    title: 'Compliance distance around an antenna',
    intro: 'A site must keep the public out of the zone where the power density exceeds a reference level. Find the distance, the field strength at that distance, the effect of a conservative ground-reflection allowance, and whether the far-field formula can be trusted there.',
    gen: function gen(R, P) {
      var W = DEP.W,
        fl = P([[900, 4.5], [1800, 9], [2100, 10]]),
        eirp = P([100, 250, 500, 1000, 2000]),
        D = P([1.3, 2, 2.6]);
      var f = fl[0],
        sl = fl[1],
        dc = Math.sqrt(eirp / (4 * Math.PI * sl)),
        e = Math.sqrt(377 * sl),
        dr = dc * 1.6,
        lam = 299.792458 / f,
        rff = 2 * D * D / lam;
      return {
        given: [['Frequency f', f, 'MHz'], ['EIRP', eirp, 'W'], ['Reference level S_{limit} (f/200 up to 2 GHz, 10 above)', sl, 'W/m²'], ['Largest antenna dimension D', D, 'm']],
        steps: [S('Compliance distance', 'm', dc, "d_{c} = \u221A(EIRP / (4\u03C0 S_{limit})) = \u221A(".concat(W(eirp), " / (4\u03C0 \xD7 ").concat(W(sl), ")) = ").concat(W(dc), " m")), S('Electric field strength at that distance', 'V/m', e, "E = \u221A(377 S) = \u221A(377 \xD7 ".concat(W(sl), ") = ").concat(W(e), " V/m")), S('Compliance distance with a ground-reflection factor of 2.56', 'm', dr, "Power density \xD7 2.56 means the distance grows by \u221A2.56 = 1.6: ".concat(W(dc), " \xD7 1.6 = ").concat(W(dr), " m")), S('Far-field boundary', 'm', rff, "\u03BB = 299.8 / ".concat(W(f), " = ").concat(W(lam), " m; R_{ff} = 2D\xB2/\u03BB = 2 \xD7 ").concat(W(D), "\xB2 / ").concat(W(lam), " = ").concat(W(rff), " m")), S('Compliance distance as a share of the far-field boundary', '%', dc / rff * 100, ["".concat(W(dc), " / ").concat(W(rff), " \xD7 100 = ").concat(W(dc / rff * 100), " %"), dc < rff ? 'Below 100 %: the compliance distance lies inside the far-field boundary, so the simple formula is only a rough guide. A measurement or a near-field calculation is needed to confirm it.' : 'Above 100 %: the compliance distance lies beyond the far-field boundary, so the formula applies.'])]
      };
    }
  }, {
    id: 'SD11',
    sim: 'sec',
    title: 'How long is long enough?',
    intro: 'A designer compares a secret key, a password and a hash for brute-force and collision attacks. Work out how long a search takes, the strength of the password, and how many bits to add to make an attack harder. Enter very large or very small answers in the form 3.2e9.',
    gen: function gen(R, P) {
      var W = DEP.W,
        k = P([56, 64, 72, 80]),
        rt = P([1e9, 1e12]),
        L = P([8, 10, 12, 16]),
        C = P([26, 36, 62, 94]),
        nh = P([160, 256, 384]),
        X = P([100, 1000, 1e6]);
      var t = Math.pow(2, k - 1) / rt / YEAR,
        H = L * Math.log2(C),
        tp = Math.pow(2, H - 1) / rt / YEAR,
        cr = nh / 2,
        ex = Math.ceil(Math.log2(X));
      return {
        given: [['Key length k', k, 'bits'], ['Guess rate R', rt, 'keys/s'], ['Password', 'random, ' + L + ' characters from ' + C, ''], ['Hash output n', nh, 'bits'], ['Extra work wanted', '× ' + X, ''], ['Year', '31 557 600 s', '']],
        steps: [S('Average time to search the key space', 'years', t, "T = 2^{k\u22121} / R = 2^{".concat(k - 1, "} / ").concat(W(rt), " = ").concat(W(Math.pow(2, k - 1) / rt), " s = ").concat(W(t), " years")), S('Entropy of the password', 'bits', H, "H = L log\u2082(C) = ".concat(L, " \xD7 log\u2082(").concat(C, ") = ").concat(W(H), " bits")), S('Average time to search the password space at the same rate', 'years', tp, "2^{H\u22121} / R = 2^{".concat(W(H - 1), "} / ").concat(W(rt), " s = ").concat(W(tp), " years")), S('Collision resistance of the hash', 'bits', cr, "Birthday bound: about 2^{n/2} attempts, so ".concat(nh, "/2 = ").concat(W(cr), " bits")), S('Extra key bits to make the key search ' + W(X) + ' times longer', 'bits', ex, "Each bit doubles the work. log\u2082(".concat(W(X), ") = ").concat(W(Math.log2(X)), ", rounded up to ").concat(ex, " bits"), {
          x: 1
        })]
      };
    }
  }];
}();
MP.makeDesign = function (id, seed) {
  var d = MP.design.find(function (x) {
    return x.id === id;
  });
  if (!d) return null;
  var R = DEP.rng(seed * 104729 + id.length * 977 + d.sim.length * 31 + d.sim.charCodeAt(0) * 17 >>> 0),
    P = function P(a) {
      return a[Math.floor(R() * a.length)];
    };
  var g = d.gen(R, P);
  return {
    id: id,
    sim: d.sim,
    title: d.title,
    intro: d.intro,
    seed: seed,
    given: g.given,
    steps: g.steps
  };
};
MP.designOf = function (sim) {
  return MP.design.find(function (d) {
    return d.sim === sim;
  }) || null;
};
MP.ev = function (txt) {
  var t = String(txt).trim().replace(/−/g, '-');
  if (!t) return null;
  var probe = t.replace(/\b(?:sqrt|log10|log2|floor|max|min|pi)\b/g, '').replace(/(?<=\d)e(?=-?\d)/gi, '').replace(/(?<=[\d)]\s)x(?=\s[\d(])/g, '');
  if (/[A-Za-z]/.test(probe)) return null;
  if (/\d\s+\d/.test(t)) return null;
  t = t.replace(/\bpi\b/g, 'Math.PI').replace(/\b(sqrt|log10|log2|floor|max|min)\(/g, 'Math.$1(');
  t = t.replace(/([\d)])\s+x\s+(?=[\d(M])/g, '$1*').replace(/([\d)])\s*(?=Math\.)/g, '$1*').replace(/\^/g, '**');
  try {
    var v = Function('"use strict";return (' + t + ')')();
    return typeof v === 'number' && isFinite(v) ? v : null;
  } catch (e) {
    return null;
  }
};
MP.lead = function (txt) {
  var t = String(txt).replace(/−/g, '-'),
    m = /^\s*(-?\d+(?:\.(\d+))?(?:e-?\d+)?)\s*(%?)/.exec(t);
  if (!m) return null;
  var rest = t.slice(m[0].length);
  if (/^\s*(?:[x*\/^+]|-\s*[\d(])/.test(rest)) return null;
  return {
    v: Number(m[1]),
    txt: m[1],
    pct: m[3] === '%',
    dec: m[2] ? m[2].length : 0,
    sci: /e/.test(m[1]),
    pre: /^\s*[kMGTmµu](?:Hz|s|W|m|bit|b\/s|B)\b/.test(rest)
  };
};
MP.tail = function (txt) {
  var t = String(txt).replace(/\u2212/g, '-'),
    m = /(?:\d+(?:\.\d+)?(?:e-?\d+)?|[()+\-*\/^x\s])+$/.exec(t);
  if (!m) return null;
  var lead = /^[\s)+\-*\/^x]*/.exec(m[0])[0],
    body = m[0].slice(lead.length),
    pre = t.slice(0, m.index + lead.length),
    expr = body.replace(/\s+$/, ''),
    post = body.slice(expr.length);
  if (!/^[\d(]/.test(expr) || !/[\d)]\s*[-+*\/^x]\s*[\d(]/.test(expr)) return null;
  if (!/\s$/.test(pre) || /[x*\/+\-^(=]\s*$/.test(pre) || /\b(?:sin|cos|tan|atan|mod|log|log10|log2|sqrt|exp|ln|floor|max|min)\s*$/.test(pre)) return null;
  return {
    pre: pre,
    expr: expr,
    post: post
  };
};
MP.checks = function (line) {
  var out = [];
  String(line).split(';').forEach(function (piece, pi) {
    var parts = piece.split('=');
    var _loop10 = function _loop10() {
      var expr = parts[j],
        pre = '',
        post = '',
        e = MP.ev(expr);
      if (e === null) {
        var t = MP.tail(parts[j]);
        if (t) {
          expr = t.expr;
          pre = t.pre;
          post = t.post;
          e = MP.ev(expr);
        }
      }
      var r = MP.lead(parts[j + 1]);
      if (e === null || !r) return 1;
      var nl = (expr.match(/\d+(?:\.\d+)?/g) || []).length,
        tol = function tol(v) {
          return r.sci ? Math.abs(v) * 0.006 : Math.max(Math.abs(v) * 0.006, Math.pow(10, -r.dec) * (0.5 + 0.5 * nl) * 1.01);
        },
        direct = Math.abs(e - r.v) <= tol(r.v),
        pct = r.pct && Math.abs(e * 100 - r.v) <= tol(r.v),
        scaled = r.pre && r.v !== 0 && e !== 0 && [1e3, 1e6, 1e-3, 1e-6].some(function (f) {
          return Math.abs(e * f - r.v) <= tol(r.v) || Math.abs(e / f - r.v) <= tol(r.v);
        });
      out.push({
        piece: pi,
        part: j,
        expr: expr,
        pre: pre,
        post: post,
        res: r,
        e: e,
        ok: direct || pct || scaled,
        scaled: scaled && !direct && !pct
      });
    };
    for (var j = 0; j + 1 < parts.length; j++) {
      if (_loop10()) continue;
    }
  });
  return out;
};
MP.like = function (orig, v) {
  var s = String(orig),
    m = /^-?(\d+)(?:\.(\d+))?(?:e(-?\d+))?$/.exec(s);
  if (!m) return String(+v.toPrecision(4));
  var sig = Math.max(2, (m[1] + (m[2] || '')).replace(/^0+/, '').length);
  if (m[3] !== undefined) return v.toExponential(sig - 1);
  var r = Number(v.toPrecision(sig));
  if (m[2]) {
    var mag = r === 0 ? 0 : Math.floor(Math.log10(Math.abs(r)));
    return r.toFixed(Math.max(0, Math.min(m[2].length, sig - 1 - mag)));
  }
  return String(r);
};
MP.KIND = {
  decade: 'a decimal-point slip: the result is out by a factor of ten',
  sign: 'a sign slip: the result has the wrong sign',
  offset: 'an arithmetic slip: the result is well away from what the numbers give',
  operand: 'a copying slip: one number in the formula is not the number that was given or found earlier',
  coef: 'the wrong coefficient in a logarithm: it is 10 log for a ratio of powers, but 20 log for a quantity that enters squared, such as distance, frequency or diameter'
};
MP.mistake = function (ch, seed) {
  var lines = ch && ch.steps;
  if (!lines || !lines.length) return null;
  var R = DEP.rng(seed * 7919 + 13 >>> 0);
  var cand = [];
  lines.forEach(function (ln, i) {
    var c = MP.checks(ln);
    if (c.length && c.every(function (x) {
      return x.ok && !x.scaled && x.res.dec <= 4;
    })) cand.push({
      i: i,
      c: c
    });
  });
  if (!cand.length) return null;
  var shuffle = function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(R() * (i + 1));
      var _ref207 = [a[j], a[i]];
      a[i] = _ref207[0];
      a[j] = _ref207[1];
    }
    return a;
  };
  var order = shuffle(cand),
    kinds = shuffle(['decade', 'sign', 'offset', 'operand', 'coef']);
  var _iterator6 = _createForOfIteratorHelper(order),
    _step6;
  try {
    for (_iterator6.s(); !(_step6 = _iterator6.n()).done;) {
      var cd = _step6.value;
      var ln = lines[cd.i],
        pieces = ln.split(';'),
        ck = cd.c[cd.c.length - 1],
        parts = pieces[ck.piece].split('=');
      var _iterator7 = _createForOfIteratorHelper(kinds),
        _step7;
      try {
        for (_iterator7.s(); !(_step7 = _iterator7.n()).done;) {
          var kind = _step7.value;
          var bad = null;
          if (kind === 'decade' || kind === 'sign' || kind === 'offset') {
            var old = ck.res.v;
            var nv = void 0;
            if (kind === 'decade') nv = old * (R() < .5 ? 10 : 0.1);else if (kind === 'sign') {
              if (Math.abs(old) < .1) continue;
              nv = -old;
            } else if (/\bdB/.test(parts[ck.part + 1])) {
              var dl = (R() < .5 ? 1 : -1) * (R() < .5 ? 3.01 : 6.02);
              if (old >= 0 && old + dl < 0) dl = -dl;
              if (old < 0 && old + dl > 0) dl = -dl;
              nv = old + dl;
            } else nv = old * (R() < .5 ? 1.25 : 0.8);
            if (ck.res.dec === 0 && !ck.res.sci && !Number.isInteger(nv)) continue;
            if (!isFinite(nv) || Math.abs(nv - old) < Math.max(Math.abs(old) >= 5 ? .4 : 0, Math.abs(old) * .08)) continue;
            var rest = parts[ck.part + 1],
              lead = /^\s*/.exec(rest)[0],
              after = rest.slice(lead.length + ck.res.txt.length),
              np = parts.slice();
            np[ck.part + 1] = lead + MP.like(ck.res.txt, nv) + after;
            pieces[ck.piece] = np.join('=');
            bad = pieces.join(';');
          } else if (kind === 'operand') {
            var nums = _toConsumableArray(ck.expr.matchAll(/(?<![\w.])(\d+(?:\.\d+)?)(?![\w.])(?!\s*log)/g)).filter(function (m) {
              return !['0', '1', '2', '10', '100'].includes(m[1]);
            });
            if (!nums.length) continue;
            var m = nums[Math.floor(R() * nums.length)],
              txt = MP.like(m[1], Number(m[1]) * (R() < .5 ? 1.2 : 0.8));
            if (txt === m[1]) continue;
            var ne = ck.expr.slice(0, m.index) + txt + ck.expr.slice(m.index + m[1].length),
              v = MP.ev(ne);
            if (v === null || Math.abs(v - ck.e) < Math.max(Math.abs(ck.e) >= 10 ? .4 : 0, Math.abs(ck.e) * .04)) continue;
            var _np = parts.slice();
            _np[ck.part] = ck.pre + ne + ck.post;
            pieces[ck.piece] = _np.join('=');
            bad = pieces.join(';');
          } else {
            var _m = /\b(10|20) log10\(/.exec(ck.expr);
            if (!_m) continue;
            var _ne = ck.expr.slice(0, _m.index) + (_m[1] === '10' ? '20' : '10') + ck.expr.slice(_m.index + 2),
              _v3 = MP.ev(_ne);
            if (_v3 === null || Math.abs(_v3 - ck.e) < Math.max(.4, Math.abs(ck.e) * .04)) continue;
            var _np2 = parts.slice();
            _np2[ck.part] = ck.pre + _ne + ck.post;
            pieces[ck.piece] = _np2.join('=');
            bad = pieces.join(';');
          }
          if (bad === null || bad === ln) continue;
          if (MP.checks(bad).every(function (x) {
            return x.ok;
          })) continue;
          var out = lines.slice();
          out[cd.i] = bad;
          return {
            lines: out,
            bad: cd.i,
            good: ln,
            wrong: bad,
            kind: kind,
            why: 'This line has ' + MP.KIND[kind] + '.'
          };
        }
      } catch (err) {
        _iterator7.e(err);
      } finally {
        _iterator7.f();
      }
    }
  } catch (err) {
    _iterator6.e(err);
  } finally {
    _iterator6.f();
  }
  return null;
};
export var MP_FORMATS = [['tf', 'True or false'], ['mk', 'Find the mistake'], ['dg', 'Design problem']];
export var mpShuffle = function mpShuffle(a, seed) {
  var R = DEP.rng(seed >>> 0),
    b = a.slice();
  for (var i = b.length - 1; i > 0; i--) {
    var j = Math.floor(R() * (i + 1));
    var _ref208 = [b[j], b[i]];
    b[i] = _ref208[0];
    b[j] = _ref208[1];
  }
  return b;
};
export var mpSecName = function mpSecName(pk) {
  return pk && pk.key === 'comms-spec-v1' ? 'Section 10 · ' : 'Section 9 · ';
};
export var mpStmtKey = function mpStmtKey(pk, sim, s) {
  return 'S:' + pk + ':' + sim + ':' + rvHash(s);
};
export var mpSeed = function mpSeed() {
  return 1 + Math.floor(Math.random() * 9000);
};
export var mpAnother = function mpAnother(s) {
  var n = mpSeed();
  return n === s ? n + 1 : n;
};
export function MorePractice(_ref209) {
  var simId = _ref209.simId;
  var _useState221 = useState('tf'),
    _useState222 = _slicedToArray(_useState221, 2),
    fmt = _useState222[0],
    setFmt = _useState222[1];
  return React.createElement("div", {
    className: "grid gap-3 max-w-3xl grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "d text-[12.5px] leading-relaxed"
  }, "Three more ways to practise this topic. Your first answer to each question counts toward the Weak-spots review in Section 11. All numbers are simulated teaching values."), React.createElement(Seg, {
    label: "Format",
    value: fmt,
    options: MP_FORMATS,
    onChange: setFmt
  }), fmt === 'tf' && React.createElement(MpTrueFalse, {
    simId: simId
  }), fmt === 'mk' && React.createElement(MpMistake, {
    simId: simId
  }), fmt === 'dg' && React.createElement(MpDesign, {
    simId: simId
  }));
}
export function MpTrueFalse(_ref210) {
  var simId = _ref210.simId;
  var PK = usePack().key,
    list = MP.tf[simId] || [];
  var _useState223 = useState(mpSeed),
    _useState224 = _slicedToArray(_useState223, 2),
    seed = _useState224[0],
    setSeed = _useState224[1],
    _useState225 = useState(0),
    _useState226 = _slicedToArray(_useState225, 2),
    i = _useState226[0],
    setI = _useState226[1],
    _useState227 = useState({}),
    _useState228 = _slicedToArray(_useState227, 2),
    res = _useState228[0],
    setRes = _useState228[1],
    _useState229 = useState(null),
    _useState230 = _slicedToArray(_useState229, 2),
    pick = _useState230[0],
    setPick = _useState230[1];
  var order = useMemo(function () {
    return mpShuffle(list.map(function (_, k) {
      return k;
    }), seed);
  }, [seed, simId]);
  useEffect(function () {
    setI(0);
    setRes({});
    setPick(null);
  }, [seed, simId]);
  if (!list.length) return React.createElement("div", {
    className: "inset p-3 d text-[13px]"
  }, "There are no statements for this simulator yet.");
  var fin = i >= order.length,
    q = list[order[Math.min(i, order.length - 1)]];
  var answer = function answer(v) {
    if (pick !== null || fin) return;
    var ok = v === q.t;
    setPick(v);
    setRes(function (r) {
      return _objectSpread(_objectSpread({}, r), {}, _defineProperty({}, i, ok));
    });
    rvLog(mpStmtKey(PK, simId, q.s), ok, {
      src: 'S',
      pack: PK,
      sim: simId,
      id: rvHash(q.s),
      name: rvClip(q.s, 110)
    });
  };
  if (fin) {
    var right = Object.values(res).filter(Boolean).length;
    return React.createElement("div", {
      className: "panel p-3 grid grid-cols-[minmax(0,1fr)] gap-2",
      role: "status"
    }, React.createElement("div", {
      className: "text-[14px]"
    }, React.createElement("span", {
      className: right / order.length >= 0.8 ? 'g' : 'a'
    }, right, " of ", order.length, " right on the first answer.")), React.createElement("ul", {
      className: "m-0 pl-0 list-none grid grid-cols-[minmax(0,1fr)] gap-1 text-[12.5px]"
    }, order.map(function (k, n) {
      return React.createElement("li", {
        key: k,
        className: "flex gap-2"
      }, React.createElement("span", {
        className: res[n] ? 'g' : 'r',
        "aria-label": res[n] ? 'right' : 'missed'
      }, res[n] ? '✓' : '✗'), React.createElement("span", {
        className: "d min-w-0"
      }, list[k].s, " ", React.createElement("span", {
        className: "mono"
      }, "(", list[k].t ? 'true' : 'false', ")")));
    })), React.createElement("button", {
      className: "btn on cy justify-self-start",
      onClick: function onClick() {
        return setSeed(mpAnother);
      }
    }, "Go again in a new order"));
  }
  return React.createElement("div", {
    className: "panel p-3 grid grid-cols-[minmax(0,1fr)] gap-2"
  }, React.createElement("div", {
    className: "flex flex-wrap items-baseline gap-2"
  }, React.createElement("span", {
    className: "lab a"
  }, "True or false?"), React.createElement("span", {
    className: "mono d text-[11.5px] ml-auto"
  }, "statement ", i + 1, " of ", order.length)), React.createElement("p", {
    className: "m-0 text-[14px] leading-snug"
  }, q.s), React.createElement("div", {
    className: "flex flex-wrap gap-2",
    role: "group",
    "aria-label": "Your answer"
  }, [[true, 'True'], [false, 'False']].map(function (_ref211) {
    var _ref212 = _slicedToArray(_ref211, 2),
      v = _ref212[0],
      l = _ref212[1];
    var dn = pick !== null,
      good = v === q.t,
      bad = dn && pick === v && !good;
    return React.createElement("button", {
      key: l,
      disabled: dn,
      className: "btn",
      onClick: function onClick() {
        return answer(v);
      },
      style: {
        borderColor: dn && good ? 'var(--green)' : bad ? 'var(--red)' : 'var(--line)',
        opacity: dn && !good && !bad ? .6 : 1
      }
    }, l);
  })), pick !== null && React.createElement("div", {
    className: "grid gap-2",
    role: "status"
  }, React.createElement("div", {
    className: "text-[13px] leading-relaxed"
  }, React.createElement("span", {
    className: pick === q.t ? 'g' : 'r'
  }, pick === q.t ? 'Correct. ' : 'Not quite. '), "The statement is ", React.createElement("b", null, q.t ? 'true' : 'false'), ". ", q.e), React.createElement("button", {
    className: "btn on cy justify-self-start",
    onClick: function onClick() {
      setPick(null);
      setI(function (x) {
        return x + 1;
      });
    }
  }, i + 1 >= order.length ? 'See the result' : 'Next statement')));
}
export function MpMistake(_ref213) {
  var simId = _ref213.simId,
    gen = _ref213.gen,
    onSettle = _ref213.onSettle,
    idp = _ref213.idp;
  var pk = usePack(),
    PK = pk.key,
    g = gen || pk.gens[simId],
    ID = (idp || 'mk') + '-' + simId;
  var _useState231 = useState(mpSeed),
    _useState232 = _slicedToArray(_useState231, 2),
    seed = _useState232[0],
    setSeed = _useState232[1],
    _useState233 = useState(null),
    _useState234 = _slicedToArray(_useState233, 2),
    pick = _useState234[0],
    setPick = _useState234[1],
    _useState235 = useState(null),
    _useState236 = _slicedToArray(_useState235, 2),
    res = _useState236[0],
    setRes = _useState236[1],
    settled = useRef(false);
  var item = useMemo(function () {
    for (var k = 0; k < 150; k++) {
      var _ch = g(seed + k * 13),
        _m2 = MP.mistake(_ch, seed + k);
      if (_m2) return {
        ch: _ch,
        m: _m2
      };
    }
    return null;
  }, [seed, simId, g]);
  useEffect(function () {
    setPick(null);
    setRes(null);
    settled.current = false;
  }, [seed, simId]);
  if (!item) return React.createElement("div", {
    className: "inset p-3 d text-[13px]"
  }, "No worked solution with arithmetic to check could be built for this simulator. Try the other formats.");
  var ch = item.ch,
    m = item.m;
  var settle = function settle(ok) {
    if (settled.current) return;
    settled.current = true;
    setRes(ok);
    rvLog('K:' + PK + ':' + simId + ':' + ch.id, ok, {
      src: 'K',
      pack: PK,
      sim: simId,
      id: ch.id,
      name: ch.title
    });
    if (onSettle) onSettle(ok);
  };
  var revealed = res !== null;
  return React.createElement("div", {
    className: "grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("h4", {
    className: "m-0 text-[14px] font-semibold g"
  }, ch.title)), React.createElement("p", {
    className: "m-0 leading-relaxed text-[14px]"
  }, ch.story), React.createElement("dl", {
    className: "m-0 grid gap-x-3 gap-y-1 text-[13px] inset px-3 py-2",
    style: {
      gridTemplateColumns: 'fit-content(55%) minmax(0,1fr)'
    }
  }, ch.given.map(function (x, k) {
    return React.createElement(React.Fragment, {
      key: k
    }, React.createElement("dt", {
      className: "d"
    }, x[0]), React.createElement("dd", {
      className: "m-0 mono"
    }, x[1]));
  })), ch.table && React.createElement("div", {
    className: "overflow-x-auto"
  }, React.createElement("table", {
    className: "mono text-[12.5px] w-full",
    style: {
      borderCollapse: 'collapse',
      minWidth: 'min-content'
    }
  }, React.createElement("thead", null, React.createElement("tr", null, ch.table.cols.map(function (c, k) {
    return React.createElement("th", {
      key: k,
      className: "lab text-left px-2 py-1",
      style: {
        borderBottom: '1px solid var(--line)'
      }
    }, c);
  }))), React.createElement("tbody", null, ch.table.rows.map(function (r, k) {
    return React.createElement("tr", {
      key: k
    }, r.map(function (c, j) {
      return React.createElement("td", {
        key: j,
        className: "px-2 py-0.5",
        style: {
          borderBottom: '1px solid #1b2128'
        }
      }, c);
    }));
  })))), React.createElement("fieldset", {
    className: "m-0 p-0 border-0 min-w-0 grid gap-2 grid-cols-[minmax(0,1fr)]"
  }, React.createElement("legend", {
    className: "text-[13px] mb-1 p-0"
  }, "Someone has worked this out, but exactly one line contains a mistake. Recompute each line from the given values and pick the line that is wrong."), m.lines.map(function (ln, k) {
    var isBad = revealed && k === m.bad,
      isPick = pick === k,
      wrongPick = revealed && isPick && k !== m.bad;
    return React.createElement("label", {
      key: k,
      htmlFor: ID + '-l' + k,
      className: "flex items-start gap-2 inset px-2 py-1.5 cursor-pointer",
      style: {
        borderColor: isBad ? 'var(--red)' : wrongPick ? 'var(--amber)' : isPick ? 'var(--cyan)' : 'var(--line)'
      }
    }, React.createElement("input", {
      id: ID + '-l' + k,
      type: "radio",
      name: ID,
      checked: isPick,
      disabled: revealed,
      onChange: function onChange() {
        return setPick(k);
      },
      style: {
        marginTop: 3
      }
    }), React.createElement("span", {
      className: "mono text-[12.5px] min-w-0",
      style: {
        wordBreak: 'break-word'
      }
    }, React.createElement("span", {
      className: "d"
    }, "Line ", k + 1, ". "), ln, isBad && React.createElement("span", {
      className: "r"
    }, " \u2190 the mistake")));
  })), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn on cy",
    disabled: revealed || pick === null,
    onClick: function onClick() {
      return settle(pick === m.bad);
    }
  }, "Check my choice"), React.createElement("button", {
    className: "btn",
    disabled: revealed,
    onClick: function onClick() {
      return settle(false);
    }
  }, "Show me the mistake"), !gen && React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return setSeed(mpAnother);
    }
  }, "Another worked solution")), revealed && React.createElement("div", {
    className: "inset px-3 py-2 grid gap-1 text-[13px] leading-relaxed",
    role: "status"
  }, React.createElement("div", null, React.createElement("span", {
    className: res ? 'g' : 'a'
  }, res ? 'Correct. ' : 'Not this time. '), "The mistake is in line ", m.bad + 1, ". ", m.why), React.createElement("div", {
    className: "lab mt-1"
  }, "The line should read"), React.createElement("div", {
    className: "mono text-[12.5px] g",
    style: {
      wordBreak: 'break-word'
    }
  }, m.good)));
}
export function MpDesign(_ref214) {
  var simId = _ref214.simId,
    onSaved = _ref214.onSaved,
    pre = _ref214.pre;
  var PK = usePack().key,
    d = MP.designOf(simId),
    _useState237 = useState(dSeed),
    _useState238 = _slicedToArray(_useState237, 2),
    seed = _useState238[0],
    setSeed = _useState238[1],
    _useState239 = useState(0),
    _useState240 = _slicedToArray(_useState239, 2),
    bump = _useState240[1];
  var run = useMemo(function () {
    return d ? MP.makeDesign(d.id, seed) : null;
  }, [d && d.id, seed]);
  if (!d) return React.createElement("div", {
    className: "inset p-3 d text-[13px]"
  }, "There is no design problem for this simulator yet.");
  var save = function save(pct) {
    var all = _objectSpread({}, dGet('mpd', {})),
      o = all[d.id] || {
        best: 0,
        runs: 0
      };
    all[d.id] = {
      best: Math.max(o.best, pct),
      runs: o.runs + 1
    };
    dSet('mpd', all);
    bump(function (x) {
      return x + 1;
    });
    rvLog('U:' + PK + ':' + simId, pct >= 80, {
      src: 'U',
      pack: PK,
      sim: simId,
      id: d.id,
      name: d.title
    });
    if (onSaved) onSaved(pct);
  };
  var best = dGet('mpd', {})[d.id];
  return React.createElement("div", {
    className: "grid grid-cols-[minmax(0,1fr)] gap-3"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, React.createElement("h4", {
    className: "m-0 text-[14px] font-semibold g"
  }, d.title), best && React.createElement(Pill, {
    color: best.best >= 80 ? 'var(--green)' : 'var(--amber)'
  }, "BEST ", best.best, "%"), React.createElement("button", {
    className: "btn ml-auto",
    onClick: function onClick() {
      return setSeed(function (s) {
        var n = dSeed();
        return n === s ? n + 1 : n;
      });
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "Shuffle",
    size: 13
  }), "New numbers"))), React.createElement("p", {
    className: "m-0 text-[13px] leading-relaxed"
  }, React.createElement(Rx, {
    t: d.intro
  })), React.createElement(DesignRun, {
    key: seed,
    d: run,
    pre: (pre || 'mp') + '-' + d.id,
    onFinish: save
  }));
}
