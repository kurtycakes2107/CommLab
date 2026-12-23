# Known limitations

Grouped by where they matter. Each is also stated where it applies, in the Model information panel or the module's assumptions box, where one exists.

## Engineering models

* **Ideal free space is not coverage.** The Link Lab path loss is Friis free-space loss between isotropic antennas: no terrain, ground, curvature, atmosphere, fading, polarisation loss. The default AM broadcast example (1.010 MHz, 800 km, −86.6 dBm) is correct arithmetic for that model and says nothing about what an AM receiver would hear. Log-distance and two-ray models exist in `src/engine/propagation.js` but have no screen yet.
* **Receiver noise** assumes linear stages, white thermal noise, matched interfaces and a single-sideband mixer figure. The sky/ground/atmosphere noise temperature of an antenna is an input (the source temperature), not computed. No compression, intermodulation or phase noise.
* **Capacity** is the AWGN limit with ideal coding. It is not throughput and not guaranteed by a link budget.
* **BER**: exact for coherent BPSK/QPSK in AWGN with perfect synchronisation. 8-PSK and M-QAM in the Bench are high-SNR nearest-neighbour approximations (accurate above about Es/N0 = 10 dB). The Es/N0 = link SNR shortcut is exact only when B = R_s (decision 5, disclosed).
* **Rain** uses the ITU-R P.838-3 coefficients 1–1000 GHz; the ITU-R P.530 path-reduction and percentage scaling are stated to about 40 GHz and 60 km. Rain rate is an input.
* **Carson's rule** is a rule of thumb. **Image rejection** assumes one tuned circuit.
* **Spectrum analyser (module 3)** is not calibrated against a stated window, ENBW, RBW or dBm reference (not audited). The engine's `dsp.js` has the calibrated version but is not wired in.
* **Smith Chart Lab**: complex arithmetic of its own; matching solutions beyond Γ, VSWR and line transforms are not independently verified.

## Constants

* Practice problems and the glossary use course constants (c = 3×10⁸ m/s, 92.45/32.44, −174 dBm/Hz, 377 Ω) on purpose; simulators use CODATA values. Differences up to 0.03 dB.
* CODATA 2022 digits of μ₀, ε₀, Z₀ were recalled and cross-checked by deriving them from α⁻¹ = 137.035999177 and the exact SI constants; they were **not downloaded** from NIST (the sandbox allows only some hosts). The derived Z₀ is 376.730313411 Ω against the recalled 376.730313412 Ω (one unit in the last digit; μ₀ and ε₀ agree to the digits recalled). Verify before quoting more than nine digits.

## Verification

* The in-app regression suite covers the engine and the Link Lab link budget, 38 cases. It does not cover the other simulators.
* Not implemented: internal-consistency checks of the engine, statistical simulation tests (no Monte Carlo engine), instructor review sign-off (module 13 has none).
* The Answer Checker's two routes were written by the same author; a formula wrong in both would pass.
* The data-preservation tests use data written by 35.1.0 under a script plus synthetic fills, not a real person's history; sync with the server, other browsers and two tabs writing at once are not tested (`docs/DATA_MIGRATION.md`).
* **Unreadable stored data is overwritten with no copy kept.** A damaged value in a progress store is replaced the next time that store is saved; the review schedule is replaced at start-up. Measured on 35.1.0 and on this build alike.

## Platform

* Device sync and accounts need the Claude artifact host; elsewhere the app is local-only. Chromium is the only browser exercised by the tests. No real phone, no screen reader testing. The deployed site (`commslab.vercel.app`) could not be reached from the sandbox that wrote this: nothing here is a statement about what is live.
