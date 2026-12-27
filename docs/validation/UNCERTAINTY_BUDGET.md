# Uncertainty budget for the BER acquisition (R04.3)

Method of `predictBer` in `src/engine/ber-protocol.js`. Nothing here is an instrument specification: **no instrument exists in this project**, so the numbers in the dry-run manifest are labelled illustrative and must be replaced by figures from real certificates.

## Inputs and outputs

The model's inputs are the true Eb/N0 (dB) and the true phase offset φ (degrees). The set-points are known only to within the uncertainty of the measurements behind them. Each **component** has: `quantity` (`ebn0_db` or `phase_deg`), `type` (A: from repeated observations; B: from a certificate, specification or judgement), `distribution` (`normal`, `uniform`, `triangular`), `value` (the standard deviation for normal; the half-width for uniform and triangular), `sensitivity` (1 when it adds directly to the quantity, otherwise the factor that converts it), and `basis` (where the number comes from; required, never blank).

* Standard uncertainty of one component: u = |sensitivity| · value / d with d = 1 (normal), √3 (uniform half-width), √6 (triangular half-width).
* Per quantity the components are combined in quadrature, **assuming independence**; each component's share of the variance is reported. A correlated pair must be merged by the operator into one component.
* Propagation to the error probability: the true Eb/N0 and φ are taken as nominal plus the sum of the component deviations, each drawn from its **own** distribution (a uniform stays uniform), 20,000 seeded draws; p is evaluated for each draw. The report gives the nominal p, the first-order estimate (finite-difference derivatives times the combined uncertainties), the Monte Carlo mean and standard deviation, and the α/2 and 1 − α/2 quantiles. The decisions use the Monte Carlo quantiles; the linear column is a cross-check (they agree to 3 % for small uncertainties, tested; at the larger uncertainties of the example they differ by 1.5 %).
* The upper end of the acceptance zone uses the same draws with Eb/N0 reduced by the allowed implementation loss L.

## What the budget does not contain

Timing error, filter mismatch, ISI, quantisation, non-Gaussian noise, nonlinearity, and any dependence between decisions are not in the model and therefore not in the budget. They make a real receiver worse than the ideal formula; that is what the implementation-loss allowance and the FAIL / INCONCLUSIVE rules are for. The finite number of decisions is handled separately, by the exact binomial interval M, not by the budget.

## Example (illustrative values of the dry-run manifest, 8 dB, 0°)

Eb/N0: set-point uniform ±0.2 dB (u = 0.115 dB) and noise bandwidth normal 0.1 dB give u(Eb/N0) = 0.153 dB; φ normal 1°. At 8 dB the logarithmic slope of p is −1.55 per dB, so the relative uncertainty of p is 24 % (Monte Carlo 24.1 %, first-order 23.7 %; the 1° phase uncertainty adds nothing at φ = 0 because cos φ is flat there), nominal p = 1.909e−4, and the acceptance zone at α = 0.01 with a 0.3 dB allowance is [1.06e−4, 5.00e−4]. These numbers come from the code (`predictBer`), not from a measurement.
