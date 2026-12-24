# Known limitations

Grouped by where they matter. Each is also stated where it applies, in the Model information panel or the module's assumptions box, where one exists.

## Engineering models

* **Ideal free space is not coverage.** The Link Lab path loss is Friis free-space loss between isotropic antennas: no terrain, ground, curvature, atmosphere, fading, polarisation loss. The default AM broadcast example (1.010 MHz, 800 km, −86.6 dBm) is correct arithmetic for that model and says nothing about what an AM receiver would hear. Log-distance and two-ray models exist in `src/engine/propagation.js` but have no screen yet.
* **Receiver noise** assumes linear stages, white thermal noise, matched interfaces and a single-sideband mixer figure. The sky/ground/atmosphere noise temperature of an antenna is an input (the source temperature), not computed. No compression, intermodulation or phase noise.
* **Capacity** is the AWGN limit with ideal coding. It is not throughput and not guaranteed by a link budget.
* **BER**: exact for coherent BPSK/QPSK, coherent and non-coherent binary FSK and DPSK in AWGN with perfect synchronisation. 8-PSK, 16-QAM and 64-QAM (Bench) and 8-PSK and 16-QAM (Digital Lab) keep only the nearest-neighbour term, which is the symbol error rate over k. Measured against the exact symbol error rate over k: 8-PSK within 0.3 % from 0 dB Eb/N0; 16-QAM 16 % too high at 0 dB, 6 % at 4 dB, 1 % at 8 dB; 64-QAM 35 % too high at 0 dB, 21 % at 4 dB, 8.5 % at 8 dB, 1.5 % at 12 dB. The earlier statement that these are accurate above Es/N0 = 10 dB does not hold for 64-QAM. They are compared with SER/k, not with a bit-level simulation. The Es/N0 = link SNR shortcut is exact only when B = R_s (decision 5, disclosed).
* **Rain** uses the ITU-R P.838-3 coefficients 1–1000 GHz; the ITU-R P.530 path-reduction and percentage scaling are stated to about 40 GHz and 60 km. Rain rate is an input.
* **Carson's rule** is a rule of thumb. **Image rejection** assumes one tuned circuit. The Bench's IF filter is an idealised third-order Butterworth shape, not a measured filter.
* **Q function speed**: the engine's `erfc` runs a fixed 300-term continued fraction for x ≥ 2, about 1.5 µs per call (5 to 10 times the old copies). The heaviest screen use, one ISI error-rate point (1,024 calls), went from 0.22 ms to 1.2 ms; nothing measurable on the page. Fewer terms would do for large x; not changed because the accuracy (2.7×10⁻¹⁶ against 50-digit mpmath) is validated as it is.
* **Spectrum analyser (module 3)** is not calibrated against a stated window, ENBW, RBW or dBm reference (not audited). The engine's `dsp.js` has the calibrated version but is not wired in.
* **Smith Chart Lab**: Γ, VSWR, return and mismatch loss, rotation along a line, λ/4 transformer and the first voltage maximum come from the engine (tested against scikit-rf). The single-stub solver, the load-from-minimum construction and the quarter-wave positions are checked against an independent scan of the line (`tests/smith-chart.test.js`, 36 loads); the drawing of the chart (circles, arcs, labels) is not checked numerically. The VSWR slider starts at 1.05, so VSWR below 1 never reaches the engine from the screen.
* **Calculator unit selectors** (module 7): 143 of 229 inputs have one. Inputs in dB, dBm, dBi, ratios, bits, octets, compound units (Ω/m, dB/km) and lengths in wavelengths have none. Outputs are not converted. A field left in its own unit is not validated (a negative kelvin or a negative length is accepted, as in v34); a value entered in °C is converted as an absolute temperature and refused below absolute zero. The six temperature inputs are all absolute temperatures; a temperature difference would need a separate unit. The unit written beside each input is trusted to be the unit its formula uses; the Answer Checker's second route is what supports that, not the selector tests. The choice of unit is not stored.

## Constants

* Practice problems and the glossary use course constants (c = 3×10⁸ m/s, 92.45/32.44, −174 dBm/Hz, 377 Ω) on purpose; simulators use CODATA values. Differences up to 0.03 dB.
* CODATA 2022 digits of μ₀, ε₀, Z₀ were recalled and cross-checked by deriving them from α⁻¹ = 137.035999177 and the exact SI constants; they were **not downloaded** from NIST (the sandbox allows only some hosts). The derived Z₀ is 376.730313411 Ω against the recalled 376.730313412 Ω (one unit in the last digit; μ₀ and ε₀ agree to the digits recalled). Verify before quoting more than nine digits.

## Verification

* The in-app regression suite covers the engine and the Link Lab link budget, 54 cases. It does not cover the other simulators.
* Not implemented: instructor review sign-off (module 13 has none).
* The internal-consistency cases (I01 to I06) compare two routes inside the engine; a mistake that both routes share would pass them. The statistical cases (S01 to S05) judge seeded random experiments by a stated rule (a z-score within 4, or a number of missed intervals within the binomial limit); each passes or fails on fixed seeds, so a run is reproducible, but a test of a random procedure can only bound the chance of missing a fault.
* The Monte Carlo engine simulates only antipodal signalling in Gaussian noise (BPSK, and QPSK per bit). No filtering, timing, phase noise, fading, coding or other constellations; the MIMO capacity estimate and the Rayleigh draws of the simulators are not run through it and carry no confidence interval.
* The Wilson interval shown in the Digital Lab undercovers when few errors are expected (89 misses in 1 000 runs at 0.5 expected errors per run, against 13 for the exact interval). Both are shown; read the exact one when the error count is small.
* The upper confidence limit for a few errors in more than about 10⁹ bits is accurate to about 1e-6 (1 − x in a double); everything else in the interval code is accurate to 1e-9 or better.
* The Answer Checker's two routes were written by the same author; a formula wrong in both would pass.
* The data-preservation tests use data written by 35.1.0 under a script plus synthetic fills, not a real person's history; sync with the server, other browsers and two tabs writing at once are not tested (`docs/DATA_MIGRATION.md`).
* **Unreadable stored data is overwritten with no copy kept.** A damaged value in a progress store is replaced the next time that store is saved; the review schedule is replaced at start-up. Measured on 35.1.0 and on this build alike.

## Platform

* Device sync and accounts need the Claude artifact host; elsewhere the app is local-only. Chromium is the only browser exercised by the tests. No real phone, no screen reader testing. The deployed site (`commslab.vercel.app`) could not be reached from the sandbox that wrote this: nothing here is a statement about what is live.
