# The held-out evaluation (evidence class REFERENCE_NUMERICAL / APP_NUMERICAL), run once

**Run directory:** `20261227T072729Z-10168515-heldout-full/` (files and SHA-256 in its `SHA256SUMS`; not edited after the run).

**Command and result (as run, at revision `1016851520d0199879ce29857ad7b82691186c63`, clean tree, Node v22.23.5):**

    node validation/scripts/run_ber_validation.mjs --set heldout --tier full --require-clean --out <scratch>
    BER validation heldout/full: 390 rows  PASS 386  FAIL 0  N/A 4;  negative controls 9/11 caught;  4706 ms
    exit code 1

**What the exit code 1 means.** All 386 applicable comparisons passed and none failed. The 4 not-applicable rows are dispersion checks in cells with fewer than 100 expected errors per block, which the plan defines as not testable. The exit code is 1 because the runner reported two negative controls as **MISSED**:

| Control | Missed | Why (from the data, decided afterwards) |
|---|---|---|
| NC2b: sin φ instead of cos φ in the model | 6 of 23 cells | the six cells are at φ = 45°, where sin φ = cos φ: the wrong code gives the right number, so no comparator can tell them apart (an equivalent mutant). The development set has no 45° cell, so this never appeared there |
| NC5: exact bound at confidence + 0.02 | 1 of 4 cases | that case is at confidence 0.9999, and the control cannot raise the confidence above 0.9999, so its wrong code equals the right code (an equivalent mutant) |

Two other controls, NC3 and NC4, had **no applicable case** in the held-out set (0 of 0), and the runner of that revision stored them as caught. They were not exercised. Read them as such.

**What was changed afterwards, and what was not.** After seeing this result the runner's control definitions (not the production code, not the frozen criteria T1–T12) were changed in commit `6cce51d`: a cell or case in which the wrong code equals the right code is excluded from a control's count by a rule based on the angle or the confidence alone and listed in the control's detail; a control with no applicable case is reported as not exercised instead of caught. This is recorded in `docs/validation/VALIDATION_PLAN.md` section 8. Because the held-out result informed that change, **the held-out set was not run again, and no claim is made that the changed runner exits 0 on it**. The changed runner was exercised only on the development set (development full, 11 of 11 controls caught, 0 FAIL, exit 0).

**What the held-out evaluation does support.** The production code, the criteria and the references were fixed before this run and were not changed by it. In five held-out cells (including a 45° and a 22.5° phase offset, a −75° offset in the closed-form rows, and a repeat of the 10 dB cell with another seed) and the held-out bound, N_detect, N_min and bit-level fixtures, every applicable comparison passed with no failure.
